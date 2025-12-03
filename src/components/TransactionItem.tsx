import type { Transaction } from '../types';
import { CHAINS } from '../services/chainConfig';
import { FiExternalLink } from 'react-icons/fi';

interface TransactionItemProps {
  transaction: Transaction;
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const chain = CHAINS[transaction.chain];

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  };

  const formatValue = (value: string, decimals: number, symbol: string) => {
    const amount = parseFloat(value) / Math.pow(10, decimals);
    return `${amount.toFixed(4)} ${symbol}`;
  };

  const isReceiving = transaction.type === 'received';

  return (
    <div className="px-6 md:px-8 py-4 hover:bg-muted/50 transition-colors duration-200">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className={`text-2xl w-12 h-12 flex shrink-0 items-center justify-center rounded-full ${isReceiving ? 'bg-primary/10' : 'bg-accent/10'}`}>
            {isReceiving ? '📥' : '📤'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h4 className="m-0 font-bold text-base text-foreground">
                {isReceiving ? 'Received' : 'Sent'}
              </h4>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                transaction.status === 'pending' 
                  ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                  : transaction.status === 'confirmed'
                  ? 'bg-primary/15 text-primary'
                  : 'bg-destructive/15 text-destructive'
              }`}>
                {transaction.status === 'pending' ? '⏳ Pending' : transaction.status === 'confirmed' ? '✓ Confirmed' : '✕ Failed'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">
                  {isReceiving ? 'From:' : 'To:'}
                </span>
                <code className="font-mono text-primary bg-muted px-2 py-1 rounded text-xs">
                  {isReceiving ? formatAddress(transaction.from) : formatAddress(transaction.to)}
                </code>
              </div>
              <span className="hidden sm:inline text-border">•</span>
              <span className="text-muted-foreground">
                <span className="font-semibold text-foreground">{chain.name}</span> • {formatTimestamp(transaction.timestamp)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="text-right">
            <p className={`m-0 font-bold text-lg ${isReceiving ? 'text-primary' : 'text-accent'}`}>
              {isReceiving ? '+' : '-'}
              {formatValue(transaction.value, transaction.tokenDecimals, transaction.tokenSymbol)}
            </p>
            {transaction.usdValue !== undefined && (
              <p className="m-0 text-sm text-muted-foreground">
                ${transaction.usdValue.toFixed(2)}
              </p>
            )}
          </div>

          <a
            href={`${chain.blockExplorerUrl}/tx/${transaction.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground no-underline font-bold transition-all duration-200 hover:scale-105"
            title="View on block explorer"
          >
            <FiExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
