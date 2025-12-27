
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { WalletIcon, ChartIcon, UsersIcon, HistoryIcon, SettingsIcon } from './Icons';
import { UserProfile } from '../types';
import { ADMIN_EMAIL } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  user: UserProfile | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <>{children}</>;

  // STRICT RULE: Only specific email gets Admin nav
  const isAdmin = user.role === 'admin' && user.email === ADMIN_EMAIL;

  const navItems = isAdmin ? [
    { name: 'Dashboard', path: '/dashboard', icon: <WalletIcon /> },
    { name: 'Admin Hub', path: '/admin', icon: <SettingsIcon /> },
    { name: 'Reports', path: '/admin/reports', icon: <HistoryIcon /> },
  ] : [
    { name: 'Dashboard', path: '/dashboard', icon: <WalletIcon /> },
    { name: 'Invest', path: '/invest', icon: <ChartIcon /> },
    { name: 'Referrals', path: '/referrals', icon: <UsersIcon /> },
    { name: 'Wallet', path: '/wallet', icon: <HistoryIcon /> },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0 md:pl-64">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 fixed left-0 top-0 bottom-0 bg-white border-r border-slate-200 z-50">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-2xl font-bold text-blue-700">WealthEarn</h1>
          {isAdmin && <span className="text-[10px] font-black text-blue-500 tracking-tighter uppercase">Administrator</span>}
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                location.pathname === item.path ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.icon}
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={onLogout}
            className="flex items-center space-x-3 p-3 w-full text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-50">
        <h1 className="text-xl font-bold text-blue-700">WealthEarn</h1>
        <div className="flex items-center space-x-3">
          <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
            {user.wc_balance.toLocaleString()} WC
          </span>
          <button onClick={onLogout} className="text-slate-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* Mobile Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 z-50">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center p-2 rounded-lg ${
              location.pathname === item.path ? 'text-blue-700' : 'text-slate-400'
            }`}
          >
            {React.cloneElement(item.icon as React.ReactElement, { className: 'w-6 h-6' })}
            <span className="text-[10px] mt-1 font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
