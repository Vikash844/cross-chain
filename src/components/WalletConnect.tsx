import { useWeb3 } from '../hooks/useWeb3';
import { FiCheck, FiCopy, FiLogOut } from 'react-icons/fi';
import { useState, useRef, useEffect } from 'react';

interface WalletConnectProps {
  compact?: boolean;
}

export function WalletConnect({ compact = false }: WalletConnectProps) {
  const { wallet, connectWallet, disconnectWallet, clearError } = useWeb3();
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyToClipboard = () => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  useEffect(() => {
    if (!compact) return;
    const handleDocClick = (e: MouseEvent) => {
      if (!dropdownRef.current) return;
      if (dropdownRef.current.contains(e.target as Node)) return;
      setOpen(false);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleDocClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleDocClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [compact]);

  return (
    <div className="relative">
      {wallet.error && !compact && (
        <div 
          className="mb-4 bg-destructive/15 border border-destructive/30 px-4 py-4 rounded-lg flex justify-between items-center gap-4 animate-in fade-in"
        >
          <div className="flex gap-3">
            <div className="shrink-0 text-destructive mt-0.5">⚠️</div>
            <div>
              <p className="text-destructive font-semibold text-sm">{wallet.error}</p>
              <p className="text-destructive/70 text-xs mt-1">Please check your wallet connection</p>
            </div>
          </div>
          <button 
            onClick={clearError} 
            className="text-destructive hover:text-destructive/80 shrink-0 transition-colors p-1 hover:bg-destructive/10 rounded"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {compact ? (
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen((s) => !s)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label="Open wallet menu"
          >
            <span className="text-lg">👛</span>
            <span className="hidden sm:inline text-sm">{wallet.isConnected ? (wallet.address ? `${wallet.address.slice(0,6)}...${wallet.address.slice(-4)}` : 'Connected') : 'Connect'}</span>
          </button>

          {open && (
            <div
              className="fixed z-50 right-6 w-80 sm:w-96 "
              style={{ top: '4.5rem' }}
            >
              <div className="bg-card bg-gray-300 rounded-2xl shadow-md border border-border overflow-hidden hover:shadow-lg transition-shadow duration-300">
                <div className="bg-linear-to-r from-primary/5 to-accent/5 px-6 py-5 border-b border-border">
                  <h2 className="text-lg font-bold text-foreground m-0 flex items-center gap-2">
                    <span className="text-2xl">👛</span>
                    <span>Wallet Connection</span>
                  </h2>
                </div>

                <div className="px-6 py-6 space-y-6">
                  {wallet.isConnected ? (
                    <>
                      <div className="flex items-center gap-3 p-4 rounded-lg bg-accent/50 border border-accent/20">
                        <div className="shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                          <FiCheck className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Status</p>
                          <p className="font-semibold text-sm text-primary">Connected</p>
                        </div>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-4 border border-border hover:border-primary/30 transition-colors">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Wallet Address</p>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-mono text-sm text-primary font-bold truncate">
                              {formatAddress(wallet.address!)}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono mt-1 break-all">
                              {wallet.address}
                            </p>
                          </div>
                          <button
                            onClick={copyToClipboard}
                            className="shrink-0 p-2 hover:bg-background rounded-lg transition-colors"
                            title="Copy address"
                            aria-label="Copy wallet address"
                          >
                            {copied ? (
                              <FiCheck className="w-4 h-4 text-primary" />
                            ) : (
                              <FiCopy className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={() => { disconnectWallet(); setOpen(false); }}
                        className="w-full px-4 py-3 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <FiLogOut className="w-4 h-4" />
                        Disconnect Wallet
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                        <div className="shrink-0 w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                          ○
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Status</p>
                          <p className="font-semibold text-sm text-foreground">Disconnected</p>
                        </div>
                      </div>

                      <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 space-y-2">
                        <p className="text-sm text-primary font-semibold">💡 Get Started</p>
                        <p className="text-sm text-primary/80">
                          Connect your MetaMask wallet to view your transaction history across multiple blockchains.
                        </p>
                      </div>

                      <button
                        onClick={() => { connectWallet(); setOpen(false); }}
                        disabled={wallet.isConnecting}
                        className="w-full px-4 py-3 bg-linear-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground rounded-lg font-semibold transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
                      >
                        {wallet.isConnecting ? (
                          <>
                            <span className="inline-block animate-spin">⟳</span>
                            Connecting...
                          </>
                        ) : (
                          <>
                            🔗 Connect MetaMask
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-card rounded-2xl shadow-md border border-border overflow-hidden hover:shadow-lg transition-shadow duration-300">
          <div className="bg-linear-to-r from-primary/5 to-accent/5 px-6 py-5 border-b border-border">
            <h2 className="text-lg font-bold text-foreground m-0 flex items-center gap-2">
              <span className="text-2xl">👛</span>
              <span>Wallet Connection</span>
            </h2>
          </div>

          <div className="px-6 py-6 space-y-6">
            {wallet.isConnected ? (
              <>
                <div className="flex items-center gap-3 p-4 rounded-lg bg-accent/50 border border-accent/20">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <FiCheck className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Status</p>
                    <p className="font-semibold text-sm text-primary">Connected</p>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 border border-border hover:border-primary/30 transition-colors">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Wallet Address</p>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm text-primary font-bold truncate">
                        {formatAddress(wallet.address!)}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono mt-1 break-all">
                        {wallet.address}
                      </p>
                    </div>
                    <button
                      onClick={copyToClipboard}
                      className="shrink-0 p-2 hover:bg-background rounded-lg transition-colors"
                      title="Copy address"
                      aria-label="Copy wallet address"
                    >
                      {copied ? (
                        <FiCheck className="w-4 h-4 text-primary" />
                      ) : (
                        <FiCopy className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={disconnectWallet}
                  className="w-full px-4 py-3 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <FiLogOut className="w-4 h-4" />
                  Disconnect Wallet
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                    ○
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Status</p>
                    <p className="font-semibold text-sm text-foreground">Disconnected</p>
                  </div>
                </div>

                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 space-y-2">
                  <p className="text-sm text-primary font-semibold">💡 Get Started</p>
                  <p className="text-sm text-primary/80">
                    Connect your MetaMask wallet to view your transaction history across multiple blockchains.
                  </p>
                </div>

                <button
                  onClick={connectWallet}
                  disabled={wallet.isConnecting}
                  className="w-full px-4 py-3 bg-linear-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground rounded-lg font-semibold transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
                >
                  {wallet.isConnecting ? (
                    <>
                      <span className="inline-block animate-spin">⟳</span>
                      Connecting...
                    </>
                  ) : (
                    <>
                      🔗 Connect MetaMask
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
