import type { Chain, ChainId } from '../types';

// Chain configurations with free Alchemy RPC endpoints
export const CHAINS: Record<ChainId, Chain> = {
  1: {
    id: 1,
    name: 'Ethereum',
    rpcUrl: 'https://eth-mainnet.g.alchemy.com/v2/demo',
    blockExplorerUrl: 'https://etherscan.io',
    nativeSymbol: 'ETH',
    decimals: 18,
  },
  137: {
    id: 137,
    name: 'Polygon',
    rpcUrl: 'https://polygon-mainnet.g.alchemy.com/v2/demo',
    blockExplorerUrl: 'https://polygonscan.com',
    nativeSymbol: 'MATIC',
    decimals: 18,
  },
  42161: {
    id: 42161,
    name: 'Arbitrum One',
    rpcUrl: 'https://arb-mainnet.g.alchemy.com/v2/demo',
    blockExplorerUrl: 'https://arbiscan.io',
    nativeSymbol: 'ETH',
    decimals: 18,
  },
};

export const SUPPORTED_CHAIN_IDS: ChainId[] = [1, 137, 42161];

// Cache configuration
export const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// RPC rate limiting
export const RPC_RATE_LIMIT = {
  requestsPerSecond: 10,
  burstLimit: 50,
};

// Transaction fetch limits
export const TRANSACTION_FETCH_LIMIT = 10;
