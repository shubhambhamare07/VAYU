import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const currentPath = location.pathname;

  const menuItems = [
    {
      section: 'Overview',
      links: [
        { label: 'Mission Control', path: '/dashboard/mission-control', icon: 'dashboard' }
      ]
    },
    {
      section: 'Intelligence',
      links: [
        { label: 'Executive', path: '/dashboard/executive-summary', icon: 'insights' },
        { label: 'Heatmap', path: '/dashboard/heatmap', icon: 'map' }
      ]
    },
    {
      section: 'Operations',
      links: [
        { label: 'Facilities', path: '/dashboard/facilities', icon: 'factory' },
        { label: 'Digital Twin', path: '/dashboard/digital-twin', icon: 'view_in_ar' },
        { label: 'Telemetry', path: '/dashboard/telemetry', icon: 'sensors' },
        { label: 'Simulation', path: '/dashboard/simulation', icon: 'science' },
        { label: 'AI Copilot', path: '/dashboard/ai-copilot', icon: 'smart_toy' }
      ]
    },
    {
      section: 'Marketplace',
      links: [
        { label: 'Trading', path: '/dashboard/trading', icon: 'currency_exchange' },
        { label: 'Wallet', path: '/dashboard/wallet', icon: 'account_balance_wallet' },
        { label: 'Blockchain', path: '/dashboard/blockchain', icon: 'link' }
      ]
    },
    {
      section: 'Governance',
      links: [
        { label: 'Reports', path: '/dashboard/reports', icon: 'assignment' },
        { label: 'Government', path: '/dashboard/government', icon: 'account_balance' },
        { label: 'Verifier', path: '/dashboard/verifier', icon: 'verified_user' }
      ]
    },
    {
      section: 'Organization',
      links: [
        { label: 'Directory', path: '/dashboard/organization', icon: 'groups' },
        { label: 'Settings', path: '/dashboard/settings', icon: 'settings' },
        { label: 'Audit', path: '/dashboard/settings', icon: 'history' }
      ]
    }
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const event = new CustomEvent('global-search', { detail: searchQuery });
    window.dispatchEvent(event);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-low border-r border-outline-variant z-50 flex flex-col overflow-y-auto">
        <div className="p-lg flex items-center gap-sm mb-lg">
          <img
            alt="VAYU Logo"
            className="h-8 w-auto object-contain"
            src="https://lh3.googleusercontent.com/aida/AP1WRLsK8b29xErePLGb1-XN9CyHXjqsg2xsm1vQn8tMKdtXZkptc-8YoqdCfVF7AtEtjXA-dmQay3riNemzdlxE2LN7uRH99rhbZzpN1kv96k3q94ExaBtmcIeUplwaq-_9b8tFT6D408SOb_cXylWqI2KHyx6hggXDRQ_dJfDE3ox8Mv3AvYWDEN8yZDsqVrkzXFt6P0_nBu2XhzYwUwuh5DdNlfKyQaMifRH3fmrmqq7ULLcWl-gQttkwEU4-"
          />
          <span className="font-headline-sm text-headline-sm tracking-tight text-primary uppercase">Carbon OS</span>
        </div>
        <nav className="flex-1 px-md space-y-xs">
          {menuItems.map((section, idx) => (
            <React.Fragment key={idx}>
              <div className="pt-sm first:pt-0 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest px-sm mb-xs opacity-50">
                {section.section}
              </div>
              {section.links.map((link) => {
                const isActive = currentPath === link.path || (link.path === '/dashboard/facilities' && currentPath.startsWith('/dashboard/facilities'));
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-md px-md py-sm transition-colors group ${
                      isActive
                        ? 'bg-primary text-on-primary rounded-lg font-medium shadow-sm'
                        : 'text-body-md text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[20px] ${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}>
                      {link.icon}
                    </span>
                    {link.label}
                  </Link>
                );
              })}
            </React.Fragment>
          ))}
          {/* Logout Button */}
          <div className="pt-lg border-t border-outline-variant/30 mt-lg">
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="w-full flex items-center gap-md px-md py-sm text-body-md text-error hover:bg-error-container/20 rounded transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              Sign Out
            </button>
          </div>
        </nav>
      </aside>

      {/* Header & Main Area Container */}
      <div className="pl-72">
        {/* Top Navbar */}
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/80 backdrop-blur-xl border-b border-outline-variant z-40 flex items-center justify-between px-lg">
          <div className="flex-1 max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-md text-on-surface-variant opacity-60">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  const event = new CustomEvent('global-search', { detail: e.target.value });
                  window.dispatchEvent(event);
                }}
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-xl pr-md py-xs text-body-md focus:outline-none focus:border-primary transition-colors"
                placeholder="Global Search..."
              />
            </form>
          </div>
          <div className="flex items-center gap-md">
            <div className="flex items-center gap-xs px-sm py-[4px] bg-secondary-container text-on-secondary-container rounded-full border border-outline-variant">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-label-sm font-label-sm">SYSTEM ACTIVE</span>
            </div>
            <button onClick={() => navigate('/dashboard/notifications')} className="p-xs hover:bg-surface-container-high rounded-full transition-colors relative cursor-pointer">
              <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
            </button>
            <div className="h-8 w-[1px] bg-outline-variant mx-xs"></div>
            <div className="flex items-center gap-sm pl-xs">
              <div className="text-right hidden sm:block">
                <div className="text-label-md font-label-md text-primary leading-tight uppercase">
                  {user?.name || 'V. KHANNA'}
                </div>
                <div className="text-label-sm font-label-sm text-on-surface-variant">
                  {user?.role || 'Administrator'}
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary">
                <span className="material-symbols-outlined text-[18px]">person</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="relative pt-16 bg-background min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
