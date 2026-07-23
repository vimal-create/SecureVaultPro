import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Unlock, 
  History as HistoryIcon, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon,
  Lock
} from 'lucide-react';

export const Layout = ({ activeTab, setActiveTab, children }) => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'encrypt', label: 'Encrypt File', icon: Lock },
    { id: 'decrypt', label: 'Decrypt File', icon: Unlock },
    { id: 'history', label: 'History Logs', icon: HistoryIcon },
    { id: 'profile', label: 'User Profile', icon: UserIcon },
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
  };

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${
      isDark ? 'bg-bg-dark grid-bg-dark text-slate-100' : 'bg-bg-light grid-bg-light text-slate-800'
    }`}>
      {/* Mobile Top Navbar */}
      <header className={`md:hidden flex items-center justify-between p-4 border-b backdrop-blur-md sticky top-0 z-40 ${
        isDark ? 'bg-[#0a0e17]/80 border-white/5' : 'bg-white/80 border-black/5'
      }`}>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-gradient-to-tr from-brand-secondary to-brand-primary text-slate-900 shadow-md">
            <Lock size={18} />
          </div>
          <span className="font-extrabold text-sm tracking-wider uppercase bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
            SecureVault Pro
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-lg border transition-all ${
              isDark ? 'bg-white/5 border-white/10 hover:bg-white/10 text-brand-primary' : 'bg-black/5 border-black/10 hover:bg-black/10 text-brand-secondary'
            }`}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 rounded-lg border transition-all ${
              isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-black/5 border-black/10 hover:bg-black/10'
            }`}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 md:sticky md:flex flex-col border-r transition-all duration-300 transform 
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:translate-x-0 
        ${isDark ? 'glass-panel-dark border-white/5 bg-[#0a0e17]/95' : 'glass-panel-light border-black/5 bg-white/95'}
      `}>
        {/* Mobile Sidebar Close Button */}
        <div className="flex md:hidden justify-end p-4">
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className={`p-1.5 rounded-lg border ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-black/10 hover:bg-black/5'}`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Brand Header */}
        <div className="p-6 hidden md:flex items-center gap-3 border-b border-white/5">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-brand-secondary to-brand-primary text-slate-900 shadow-lg shadow-brand-primary/10">
            <Lock size={22} className="stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-md tracking-wider uppercase bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
              SecureVault
            </span>
            <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">
              PRO SYSTEM
            </span>
          </div>
        </div>

        {/* User Badge */}
        {user && (
          <div className={`mx-4 my-6 p-4 rounded-xl border flex items-center gap-3 backdrop-blur-md ${
            isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'
          }`}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center font-bold text-slate-900 shadow-md">
              {user.username.substring(0, 2).toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-semibold truncate">{user.username}</span>
              <span className="text-[10px] text-gray-500 font-medium">CYBER AGENT</span>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                  isActive 
                    ? 'bg-gradient-to-r from-brand-secondary to-brand-primary text-slate-900 shadow-md shadow-brand-primary/10' 
                    : isDark 
                      ? 'text-gray-400 hover:text-slate-100 hover:bg-white/5' 
                      : 'text-gray-600 hover:text-slate-900 hover:bg-black/5'
                }`}
              >
                <Icon size={18} className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer Area with Theme Toggle & Logout */}
        <div className="p-4 border-t border-white/5 space-y-2">
          {/* Theme Toggle (Desktop) */}
          <button
            onClick={toggleTheme}
            className={`w-full hidden md:flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
              isDark 
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-brand-primary' 
                : 'bg-black/5 border-black/10 hover:bg-black/10 text-brand-secondary'
            }`}
          >
            <span className="flex items-center gap-2">
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </span>
            <div className={`w-8 h-4 rounded-full p-0.5 transition-colors duration-200 ${isDark ? 'bg-brand-primary/20' : 'bg-brand-secondary/20'}`}>
              <div className={`w-3 h-3 rounded-full bg-slate-900 transition-transform duration-200 ${isDark ? 'translate-x-4 bg-brand-primary' : 'translate-x-0 bg-brand-secondary'}`} />
            </div>
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-red-500 hover:bg-red-500/10`}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        <div className="p-6 md:p-10 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
