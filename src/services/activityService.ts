import { ethers } from 'ethers';
import type { Transaction, ChainId, TransactionStatus, TransactionType } from '../types';
import { CHAINS, TRANSACTION_FETCH_LIMIT } from './chainConfig';
import { priceService } from './priceService';

// In-memory cache for transaction data
const transactionCache: Map<
  string,
  { data: Transaction[]; timestamp: number }
> = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Rate limiter implementation
class RateLimiter {
  private tokens = 50;
  private lastRefill = Date.now();
  private readonly refillRate = 10; // tokens per second
  private readonly maxTokens = 50;

  async acquire(amount = 1): Promise<void> {
    const now = Date.now();
    const timePassed = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.maxTokens, this.tokens + timePassed * this.refillRate);
    this.lastRefill = now;

    if (this.tokens < amount) {
      const waitTime = (amount - this.tokens) / this.refillRate;
      await new Promise((resolve) => setTimeout(resolve, waitTime * 1000));
      this.tokens = 0;
    } else {
      this.tokens -= amount;
    }
  }
}

const rateLimiter = new RateLimiter();

export const activityService = {
  async fetchTransactions(
    address: string,
    chainId: ChainId
  ): Promise<Transaction[]> {
    if (!ethers.isAddress(address)) {
      throw new Error('Invalid wallet address');
    }

    const chain = CHAINS[chainId];
    if (!chain) {
      throw new Error(`Unsupported chain: ${chainId}`);
    }

    // Check cache
    const cacheKey = `${address}-${chainId}`;
    const cached = transactionCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    try {
      await rateLimiter.acquire();

      const provider = new ethers.JsonRpcProvider(chain.rpcUrl);

      // Get current block number
      const blockNumber = await provider.getBlockNumber();

      // Fetch transaction receipts for recent blocks
      // Note: This is a simplified implementation. Production would use indexed services like Alchemy
      const transactions: Transaction[] = [];

      // Simulate fetching last 10 blocks for transactions
      const startBlock = Math.max(0, blockNumber - 1000);

      try {
        // Try to get logs (transfers) to find transactions
        const filter = {
          address: address,
          fromBlock: startBlock,
          toBlock: blockNumber,
        };

        // Get ETH transfers (using basic filtering)
        // For production, use Alchemy's enhanced API or The Graph
        const logs = await provider.getLogs(filter);

        for (const log of logs.slice(0, TRANSACTION_FETCH_LIMIT)) {
          try {
            const tx = await provider.getTransaction(log.transactionHash);
            const receipt = await provider.getTransactionReceipt(log.transactionHash);

            if (tx && receipt) {
              const block = await provider.getBlock(receipt.blockNumber);
              const status: TransactionStatus = receipt.status === 1 ? 'confirmed' : 'failed';
              const type: TransactionType =
                tx.from.toLowerCase() === address.toLowerCase() ? 'sent' : 'received';

              transactions.push({
                hash: tx.hash,
                from: tx.from,
                to: tx.to || '',
                value: tx.value.toString(),
                timestamp: block?.timestamp || 0,
                blockNumber: receipt.blockNumber,
                type,
                status,
                chain: chainId,
                tokenSymbol: chain.nativeSymbol,
                tokenDecimals: chain.decimals,
              });
            }
          } catch (err) {
            console.error(`Failed to fetch transaction ${log.transactionHash}:`, err);
          }
        }
      } catch (err) {
        console.error(`Failed to fetch logs for address ${address}:`, err);
        // Continue with empty transactions if log fetching fails
      }

      // Sort by timestamp descending
      transactions.sort((a, b) => b.timestamp - a.timestamp);

      // Cache the result
      transactionCache.set(cacheKey, {
        data: transactions,
        timestamp: Date.now(),
      });

      return transactions;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch transactions: ${error.message}`);
      }
      throw new Error('Failed to fetch transactions');
    }
  },

  async enrichTransactionsWithPrices(transactions: Transaction[]): Promise<Transaction[]> {
    if (transactions.length === 0) return transactions;

    // Get unique token symbols and chains
    const tokenMap = new Map<string, number>();
    transactions.forEach((tx) => {
      tokenMap.set(tx.tokenSymbol, tx.chain);
    });

    // Fetch prices for all unique tokens
    const tokenIds = Array.from(tokenMap.entries()).map(([symbol, chain]) =>
      priceService.getTokenId(symbol, chain)
    );

    const prices = await priceService.getTokenPrices(tokenIds);

    // Enrich transactions with USD values
    return transactions.map((tx) => {
      const tokenId = priceService.getTokenId(tx.tokenSymbol, tx.chain);
      const priceData = prices[tokenId];

      if (priceData?.usd) {
        const usdValue = priceService.calculateUsdValue(tx.value, tx.tokenDecimals, priceData.usd);
        return { ...tx, usdValue };
      }

      return tx;
    });
  },

  clearCache(): void {
    transactionCache.clear();
  },
};
