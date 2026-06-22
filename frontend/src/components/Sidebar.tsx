import React from 'react';
import { Compass, Search, GitCompare, LayoutDashboard, LogOut, ChevronRight, Menu, X, Coins } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useCompare } from '../context/CompareContext';
import { Category } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  categories: Category[];
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  categories,
  selectedCategory,
  setSelectedCategory,
  mobileOpen,
  setMobileOpen
}) => {
  const { isAuthenticated, logout } = useAdminAuth();
  const { compareList, setIsOpen: setCompareOpen } = useCompare();

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    setMobileOpen(false);
    if (tab !== 'discover') {
      setSelectedCategory(null);
    }
  };

  const handleCategoryClick = (catSlug: string) => {
    setSelectedCategory(selectedCategory === catSlug ? null : catSlug);
    setActiveTab('discover');
    setMobileOpen(false);
  };

  const navItems = [
    { id: 'discover', label: 'Discover Hub', icon: Compass },
    { id: 'search', label: 'Advanced Search', icon: Search }
  ];

  return (
    <>
      {/* Mobile Header Navigation strip */}
      <header className="md:hidden sticky top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 border-b border-white/5 bg-space-900/90 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-neon-teal to-neon-purple flex items-center justify-center text-slate-950 font-black text-base shadow shadow-cyan-500/20">
            ⚡
          </div>
          <span className="font-header font-black text-sm tracking-wider text-white">YONO HUB</span>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg border border-white/10 bg-slate-900 text-slate-300 active:scale-95 transition-all"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Sidebar Panel container */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-white/5 bg-space-900/95 md:bg-space-900/40 backdrop-blur-xl md:backdrop-blur-none p-5 flex flex-col justify-between transform transition-transform duration-300 md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col">
          {/* Logo brand */}
          <div className="hidden md:flex items-center gap-2.5 mb-8 px-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-neon-teal to-neon-purple flex items-center justify-center text-slate-950 font-black text-lg shadow-lg shadow-cyan-500/20">
              ⚡
            </div>
            <div>
              <span className="font-header font-black text-base tracking-wider text-white block leading-none">YONO HUB</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1 block">SaaS Discovery</span>
            </div>
          </div>

          {/* Navigation links */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase px-2 mb-1">PLATFORM</span>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-neon-teal/15 to-neon-blue/5 border-l-2 border-neon-teal text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} className={isActive ? 'text-neon-teal' : ''} />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight size={12} className={`opacity-0 ${isActive ? 'opacity-100 text-neon-teal' : ''}`} />
                </button>
              );
            })}

            {/* Compare shortcut */}
            <button
              onClick={() => {
                setCompareOpen(true);
                setMobileOpen(false);
              }}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-slate-200 hover:bg-white/5 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <GitCompare size={16} />
                <span>Compare Deck</span>
              </div>
              {compareList.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-neon-teal text-slate-950 font-black leading-none">
                  {compareList.length}
                </span>
              )}
            </button>
          </div>

          {/* Categories list shortcuts */}
          <div className="flex flex-col gap-1.5 mt-8">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase px-2 mb-1">CATEGORIES</span>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  onClick={() => handleCategoryClick(cat.slug)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-neon-purple/10 border-l-2 border-neon-purple text-purple-300'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Coins size={12} className={isSelected ? 'text-neon-purple' : ''} />
                    <span>{cat.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Admin controls tab */}
        <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
          <button
            onClick={() => handleTabClick('admin')}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-gradient-to-r from-neon-purple/15 to-neon-blue/5 border-l-2 border-neon-purple text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <LayoutDashboard size={16} className={activeTab === 'admin' ? 'text-neon-purple' : ''} />
            <span>Admin Console</span>
          </button>

          {isAuthenticated && (
            <button
              onClick={logout}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
            >
              <LogOut size={13} />
              <span>Log out Admin</span>
            </button>
          )}
        </div>
      </aside>

      {/* Background Dim Backdrop on mobile layout */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs md:hidden"
        />
      )}
    </>
  );
};
