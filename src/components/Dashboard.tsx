import { useState, useEffect } from 'react';
import { WalletConnect } from './WalletConnect';
import { ChainSelector } from './ChainSelector';
import { ActivityList } from './ActivityList';
import { useWeb3 } from '../hooks/useWeb3';
import {
  FiMenu,
  FiX,
  FiRefreshCw,
  FiActivity,
  FiHome,
  FiSettings,
  FiInfo,
  FiSun,
  FiMoon,
} from 'react-icons/fi';

interface NavItem {
  name: string;
  icon: React.ReactNode;
  href: string;
}

export function Dashboard() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('darkMode');
      return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const { fetchActivity, activity } = useWeb3();
  const isConnected = !!activity;

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e: MediaQueryListEvent) => {
      setDarkMode(e.matches);
      localStorage.setItem('darkMode', JSON.stringify(e.matches));
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('darkMode', JSON.stringify(next));
      return next;
    });
  };

  const handleRefresh = () => {
    fetchActivity();
  };

  const navItems: NavItem[] = [
    { name: 'Dashboard', icon: <FiHome className="w-5 h-5" />, href: '#' },
    { name: 'Activity', icon: <FiActivity className="w-5 h-5" />, href: '#' },
    { name: 'Settings', icon: <FiSettings className="w-5 h-5" />, href: '#' },
    { name: 'About', icon: <FiInfo className="w-5 h-5" />, href: '#' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200 flex flex-col">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-in fade-in"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 shadow-lg`}
        aria-label="Sidebar"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-4 border-b border-border bg-linear-to-r from-primary/5 to-accent/5">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-linear-to-br from-primary to-accent flex items-center justify-center shadow-md">
                <span className="text-primary-foreground font-bold text-lg">W3</span>
              </div>
              <div>
                <span className="text-sm font-bold block">Web3</span>
                <span className="text-xs text-muted-foreground">Dashboard</span>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-md hover:bg-accent lg:hidden transition-colors"
              aria-label="Close sidebar"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center px-3 py-3 text-sm font-medium rounded-lg hover:bg-primary/10 dark:hover:bg-primary/20 text-foreground hover:text-primary transition-all duration-200 group"
              >
                <span className="mr-3 group-hover:scale-110 transition-transform">{item.icon}</span>
                {item.name}
              </a>
            ))}
          </nav>

          <div className="p-4 border-t border-border from-muted/50 to-muted/25">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/80 dark:bg-muted/40 hover:bg-muted transition-colors">
              <span className="text-sm font-semibold">Theme</span>
              <button
                onClick={toggleDarkMode}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 ${darkMode ? 'bg-primary' : 'bg-input'
                  }`}
                aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
              >
                <span
                  className={`${darkMode ? 'translate-x-6' : 'translate-x-1'
                    } inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200`}
                />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-border bg-background/80 backdrop-blur-md px-4 sm:gap-x-6 sm:px-6 lg:px-8 shadow-sm">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-muted-foreground hover:text-foreground lg:hidden transition-colors rounded-lg hover:bg-accent"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <FiMenu className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="flex flex-1 justify-between items-center gap-4">
            <h1 className="text-lg font-bold hidden sm:block">Dashboard</h1>
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={handleRefresh}
                className="p-2 rounded-lg hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Refresh data"
                disabled={activity?.isLoading}
              >
                <FiRefreshCw
                  className={`w-5 h-5 ${activity?.isLoading ? 'animate-spin' : ''}`}
                />
              </button>
              <div className="hidden md:block w-px h-6 bg-border"></div>
              <div className="hidden md:block">
                <ChainSelector />
              </div>
              <WalletConnect compact />
            </div>
          </div>
        </header>

        <main className="">
          <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-primary/20 to-accent/20 flex items-center justify-center text-2xl shadow-md">
                  ⛓️
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold">Web3 Dashboard</h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    {isConnected ? '✓ Connected to wallet' : 'Connect your wallet to get started'}
                  </p>
                </div>
              </div>
              <button
                onClick={toggleDarkMode}
                className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-accent transition-colors focus:ring-2 focus:ring-primary/50 focus:outline-none"
                title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
                aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
              >
                {darkMode ? (
                  <FiSun className="w-5 h-5" />
                ) : (
                  <FiMoon className="w-5 h-5" />
                )}
              </button>
            </div>

            <div className="space-y-10">
              {!isConnected ? (
                <div className="bg-linear-to-br from-card to-card/80 border border-border rounded-xl p-8 text-center shadow-sm hover:shadow-md transition-shadow mt-10 mb-10">
                  <div className="text-5xl mb-4 inline-block animate-bounce">🔐</div>
                  <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Connect your Web3 wallet to view your transaction history and activity across multiple blockchains.
                  </p>
                  <div className="flex justify-center">
                    <WalletConnect />
                  </div>
                </div>
              ) : (
                <div className="grid gap-10 mt-10">
                  {/* Activity Section */}
                  <div className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                    <div className="bg-linear-to-r from-primary/5 to-accent/5 px-6 py-4 border-b border-border flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <FiActivity className="w-5 h-5 text-primary" />
                        Recent Activity
                      </h3>
                      <button
                        onClick={handleRefresh}
                        disabled={activity?.isLoading}
                        className="text-sm font-medium text-primary hover:text-primary/80 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 transition-colors"
                      >
                        <FiRefreshCw
                          className={`w-4 h-4 ${activity?.isLoading ? 'animate-spin' : ''}`}
                        />
                        Refresh
                      </button>
                    </div>
                    <ActivityList />
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div >
    </div>
  );
}
