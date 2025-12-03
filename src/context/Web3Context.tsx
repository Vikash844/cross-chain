import React, { useReducer, useCallback, type ReactNode } from 'react';
import type { WalletState, ActivityState, ChainId, Transaction, Web3ContextType } from '../types';
import { SUPPORTED_CHAIN_IDS } from '../services/chainConfig';
import { activityService } from '../services/activityService';
import { Web3Context } from './Web3ContextDef';

// Initial states
const initialWalletState: WalletState = {
  address: null,
  isConnected: false,
  currentChain: 1,
  isConnecting: false,
  error: null,
};

const initialActivityState: ActivityState = {
  transactions: [],
  isLoading: false,
  error: null,
  lastFetch: 0,
  cacheExpiry: 0,
};

// Action types
type WalletAction =
  | { type: 'SET_CONNECTING'; payload: boolean }
  | { type: 'SET_ADDRESS'; payload: string }
  | { type: 'SET_CHAIN'; payload: ChainId }
  | { type: 'DISCONNECT' }
  | { type: 'SET_ERROR'; payload: string | null };

type ActivityAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'UPDATE_LAST_FETCH'; payload: number };

// Declare ethereum type
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (args: unknown) => void) => void;
      removeListener: (event: string, callback: (args: unknown) => void) => void;
    };
  }
}

// Reducers
function walletReducer(state: WalletState, action: WalletAction): WalletState {
  switch (action.type) {
    case 'SET_CONNECTING':
      return { ...state, isConnecting: action.payload };
    case 'SET_ADDRESS':
      return {
        ...state,
        address: action.payload,
        isConnected: !!action.payload,
        error: null,
      };
    case 'SET_CHAIN':
      return { ...state, currentChain: action.payload };
    case 'DISCONNECT':
      return { ...initialWalletState };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isConnecting: false };
    default:
      return state;
  }
}

function activityReducer(state: ActivityState, action: ActivityAction): ActivityState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload, error: null };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'UPDATE_LAST_FETCH':
      return { ...state, lastFetch: action.payload };
    default:
      return state;
  }
}

interface Web3ProviderProps {
  children: ReactNode;
}

export function Web3Provider({ children }: Web3ProviderProps) {
  const [wallet, dispatchWallet] = useReducer(walletReducer, initialWalletState);
  const [activity, dispatchActivity] = useReducer(activityReducer, initialActivityState);

  // Load persisted chain preference
  React.useEffect(() => {
    const savedChain = localStorage.getItem('selectedChain');
    if (savedChain) {
      const chainId = parseInt(savedChain) as ChainId;
      if (SUPPORTED_CHAIN_IDS.includes(chainId)) {
        dispatchWallet({ type: 'SET_CHAIN', payload: chainId });
      }
    }
  }, []);

  // Connect wallet
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      dispatchWallet({
        type: 'SET_ERROR',
        payload: 'MetaMask not detected. Please install MetaMask.',
      });
      return;
    }

    try {
      dispatchWallet({ type: 'SET_CONNECTING', payload: true });

      // Request account access
      const accounts = (await window.ethereum.request({
        method: 'eth_requestAccounts',
      })) as string[];

      if (accounts && accounts.length > 0) {
        dispatchWallet({ type: 'SET_ADDRESS', payload: accounts[0] });

        // Listen for account changes
        window.ethereum.on('accountsChanged', (args: unknown) => {
          const newAccounts = args as string[];
          if (newAccounts.length > 0) {
            dispatchWallet({ type: 'SET_ADDRESS', payload: newAccounts[0] });
          } else {
            dispatchWallet({ type: 'DISCONNECT' });
          }
        });

        // Listen for chain changes
        window.ethereum.on('chainChanged', () => {
          window.location.reload();
        });
      }
    } catch (error) {
      if (error instanceof Error) {
        dispatchWallet({ type: 'SET_ERROR', payload: error.message });
      } else {
        dispatchWallet({ type: 'SET_ERROR', payload: 'Failed to connect wallet' });
      }
    } finally {
      dispatchWallet({ type: 'SET_CONNECTING', payload: false });
    }
  }, []);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    dispatchWallet({ type: 'DISCONNECT' });
    dispatchActivity({ type: 'SET_TRANSACTIONS', payload: [] });
  }, []);

  // Switch chain
  const switchChain = useCallback(
    async (chainId: ChainId) => {
      if (!window.ethereum) {
        dispatchWallet({
          type: 'SET_ERROR',
          payload: 'MetaMask not available',
        });
        return;
      }

      try {
        const hexChainId = `0x${chainId.toString(16)}`;
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: hexChainId }],
        });

        dispatchWallet({ type: 'SET_CHAIN', payload: chainId });
        localStorage.setItem('selectedChain', chainId.toString());

        // Refresh activity for new chain
        if (wallet.address) {
          dispatchActivity({ type: 'SET_TRANSACTIONS', payload: [] });
        }
      } catch (error: unknown) {
        const err = error as { code?: number; message?: string };
        if (err.code === 4902) {
          dispatchWallet({
            type: 'SET_ERROR',
            payload: 'Chain not supported by MetaMask',
          });
        } else if (err.message && !err.message.includes('User rejected')) {
          dispatchWallet({
            type: 'SET_ERROR',
            payload: `Failed to switch chain: ${err.message}`,
          });
        }
      }
    },
    [wallet.address]
  );

  // Fetch activity
  const fetchActivity = useCallback(async () => {
    if (!wallet.address || !wallet.isConnected) {
      return;
    }

    try {
      dispatchActivity({ type: 'SET_LOADING', payload: true });

      // Fetch transactions from all supported chains in parallel
      const allTransactions = await Promise.all(
        SUPPORTED_CHAIN_IDS.map((chainId) =>
          wallet.address
            ? activityService
                .fetchTransactions(wallet.address, chainId)
                .catch((error) => {
                  console.error(`Failed to fetch transactions for chain ${chainId}:`, error);
                  return [];
                })
            : Promise.resolve([])
        )
      );

      // Combine and flatten results
      const combinedTransactions = allTransactions.flat();

      // Enrich with USD prices
      const enrichedTransactions = await activityService.enrichTransactionsWithPrices(
        combinedTransactions
      );

      // Filter by selected chain if needed, sort by timestamp
      const filtered = enrichedTransactions
        .filter((tx) => tx.chain === wallet.currentChain)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 10);

      dispatchActivity({ type: 'SET_TRANSACTIONS', payload: filtered });
      dispatchActivity({ type: 'UPDATE_LAST_FETCH', payload: Date.now() });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch activity';
      dispatchActivity({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatchActivity({ type: 'SET_LOADING', payload: false });
    }
  }, [wallet.address, wallet.isConnected, wallet.currentChain]);

  // Auto-fetch activity when wallet/chain changes
  React.useEffect(() => {
    if (wallet.isConnected) {
      const timer = setTimeout(() => {
        fetchActivity();
      }, 500); // Debounce to avoid rapid calls

      return () => clearTimeout(timer);
    }
  }, [wallet.address, wallet.currentChain, wallet.isConnected, fetchActivity]);

  const clearError = useCallback(() => {
    dispatchWallet({ type: 'SET_ERROR', payload: null });
    dispatchActivity({ type: 'SET_ERROR', payload: null });
  }, []);

  const value: Web3ContextType = {
    wallet,
    activity,
    connectWallet,
    disconnectWallet,
    switchChain,
    fetchActivity,
    clearError,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}
