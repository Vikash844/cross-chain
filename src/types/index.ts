export type ChainId = 1 | 137 | 42161; 

export interface Chain {
  id: ChainId;
  name: string;
  rpcUrl: string;
  blockExplorerUrl: string;
  nativeSymbol: string;
  decimals: number;
}

// Wallet types
export interface WalletState {
  address: string | null;
  isConnected: boolean;
  currentChain: ChainId;
  isConnecting: boolean;
  error: string | null;
}

// Transaction types
export type TransactionType = 'sent' | 'received' | 'contract_interaction';
export type TransactionStatus = 'pending' | 'confirmed' | 'failed';

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string; // in wei for native, smallest unit for tokens
  timestamp: number;
  blockNumber: number;
  type: TransactionType;
  status: TransactionStatus;
  chain: ChainId;
  tokenSymbol: string;
  tokenDecimals: number;
  usdValue?: number;
}

export interface ActivityState {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  lastFetch: number;
  cacheExpiry: number;
}

// Context types
export interface Web3ContextType {
  wallet: WalletState;
  activity: ActivityState;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchChain: (chainId: ChainId) => Promise<void>;
  fetchActivity: () => Promise<void>;
  clearError: () => void;
}

// Price data
export interface PriceData {
  [key: string]: {
    usd: number;
  };
}
