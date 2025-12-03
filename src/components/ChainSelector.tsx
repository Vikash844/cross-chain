import { useWeb3 } from '../hooks/useWeb3';
import { CHAINS, SUPPORTED_CHAIN_IDS } from '../services/chainConfig';
import { FiGlobe } from 'react-icons/fi';

export function ChainSelector() {
  const { wallet, switchChain } = useWeb3();

  if (!wallet.isConnected) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="chain-select" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        <FiGlobe className="w-4 h-4 inline mr-1" />
        Network
      </label>
      <select
        id="chain-select"
        value={wallet.currentChain}
        onChange={(e) => switchChain(parseInt(e.target.value) as keyof typeof CHAINS)}
        className="px-3 py-2 border border-border bg-background text-foreground rounded-lg font-medium cursor-pointer transition-all duration-200 hover:border-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none pr-8"
      >
        {SUPPORTED_CHAIN_IDS.map((chainId) => {
          const chain = CHAINS[chainId];
          return (
            <option key={chainId} value={chainId}>
              {chain.name}
            </option>
          );
        })}
      </select>
    </div>
  );
}
