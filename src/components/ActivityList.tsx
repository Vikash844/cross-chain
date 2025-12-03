import { useWeb3 } from '../hooks/useWeb3';
import { CHAINS } from '../services/chainConfig';
import { TransactionItem } from './TransactionItem';
import { FiUser, FiRotateCcw, FiAlertCircle, FiInbox } from 'react-icons/fi';

export function ActivityList() {
  const { wallet, activity } = useWeb3();

  if (!wallet.isConnected) {
    return (
      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 md:px-8 py-16 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary">
            <FiUser className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-semibold text-foreground mb-2">No Wallet Connected</h3>
          <p className="text-muted-foreground">Connect your wallet to view transaction activity</p>
        </div>
      </div>
    );
  }

  if (activity.isLoading) {
    return (
      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 md:px-8 py-16 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center w-20 h-20 rounded-full bg-accent/10 text-accent animate-spin">
            <FiRotateCcw className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-semibold text-foreground mb-2">Loading Transactions</h3>
          <p className="text-muted-foreground">Fetching your activity across blockchains...</p>
        </div>
      </div>
    );
  }

  if (activity.error) {
    return (
      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 md:px-8 py-16 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10 text-destructive">
            <FiAlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-semibold text-destructive mb-2">Error Loading Activity</h3>
          <p className="text-muted-foreground mb-4">{activity.error}</p>
          <p className="text-sm text-muted-foreground">Try switching networks or reconnecting your wallet</p>
        </div>
      </div>
    );
  }

  if (activity.transactions.length === 0) {
    return (
      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 md:px-8 py-16 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center w-20 h-20 rounded-full bg-muted/10 text-muted-foreground">
            <FiInbox className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-semibold text-foreground mb-2">No Transactions Found</h3>
          <p className="text-muted-foreground">No activity on {CHAINS[wallet.currentChain].name}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="bg-linear-to-r from-primary/5 to-accent/5 px-6 md:px-8 py-5 border-b border-border flex justify-between items-center">
        <h3 className="text-lg font-bold text-foreground m-0 flex items-center gap-2">
          Recent Transactions
        </h3>
        <span className="bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-xs font-bold">
          {activity.transactions.length}
        </span>
      </div>

      <div className="divide-y divide-border">
        {activity.transactions.map((tx) => (
          <TransactionItem key={tx.hash} transaction={tx} />
        ))}
      </div>
    </div>
  );
}
