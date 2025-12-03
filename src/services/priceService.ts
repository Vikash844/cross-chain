import axios from 'axios';
import type { PriceData } from '../types';

// Simple in-memory cache for price data
const priceCache: Map<string, { data: PriceData; timestamp: number }> = new Map();
const PRICE_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const priceService = {
  // Fetch prices from CoinGecko (free, no API key needed)
  async getTokenPrices(tokenIds: string[]): Promise<PriceData> {
    if (tokenIds.length === 0) return {};

    // Check cache first
    const cacheKey = tokenIds.sort().join(',');
    const cached = priceCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < PRICE_CACHE_DURATION) {
      return cached.data;
    }

    try {
      const response = await axios.get('https://api.coingecko.com/api/v3/simple/price', {
        params: {
          ids: tokenIds.join(','),
          vs_currencies: 'usd',
          timeout: 10000,
        },
      });

      priceCache.set(cacheKey, {
        data: response.data,
        timestamp: Date.now(),
      });

      return response.data;
    } catch (error) {
      console.error('Failed to fetch prices:', error);
      // Return empty object on error, component will handle gracefully
      return {};
    }
  },

  // Map token symbols to CoinGecko IDs
  getTokenId(symbol: string, chain: number): string {
    const tokenMap: Record<string, Record<number, string>> = {
      ETH: {
        1: 'ethereum',
        42161: 'ethereum',
      },
      MATIC: {
        137: 'matic-network',
      },
      USDC: {
        1: 'usd-coin',
        137: 'usd-coin',
        42161: 'usd-coin',
      },
      USDT: {
        1: 'tether',
        137: 'tether',
        42161: 'tether',
      },
      DAI: {
        1: 'dai',
        137: 'dai',
        42161: 'dai',
      },
    };

    return tokenMap[symbol]?.[chain] || symbol.toLowerCase();
  },

  // Calculate USD value
  calculateUsdValue(amount: string, decimals: number, priceUsd: number): number {
    try {
      const value = parseFloat(amount) / Math.pow(10, decimals);
      return value * priceUsd;
    } catch {
      return 0;
    }
  },
};
