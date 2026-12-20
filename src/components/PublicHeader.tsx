import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageId } from '../types';

const PUBLIC_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'emission-factors', label: 'Emission Factors' },
  { id: 'eco-tips', label: 'Eco Tips' },
];

export const PublicHeader: React.FC = () => {
  const { page, navigate, user, isDemoMode } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthenticated = Boolean(user || isDemoMode);

  const handleNav = (id: PageId) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5F7F4]/92 backdrop-blur-md border-b border-[#D6DFD8]">
      <div className="gp-container h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-tight text-[#0D332A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A6D82] rounded"
        >
          Green<span className="text-[#1F7558]">Pulse</span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {PUBLIC_LINKS.map((link) => {
            const active = page === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0D332A] border-[#C47B16]'
                    : 'text-[#4A5F56] border-transparent hover:text-[#1A6D82]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleNav(isAuthenticated ? 'dashboard' : 'auth')}
            className="gp-btn-primary text-sm py-2 px-4"
          >
            {isAuthenticated ? 'My Dashboard' : 'Sign In'}
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-[#132620] hover:bg-[#E0EFE8] transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#D6DFD8] px-5 py-4 space-y-1">
          {PUBLIC_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNav(link.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                page === link.id
                  ? 'bg-[#EBF0EC] text-[#0D332A]'
                  : 'text-[#4A5F56] hover:bg-[#F5F7F4] hover:text-[#132620]'
              }`}
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('tree-log')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              page === 'tree-log' ? 'bg-[#EBF0EC] text-[#0D332A]' : 'text-[#4A5F56] hover:bg-[#F5F7F4]'
            }`}
          >
            Tree Log
          </button>
          <button
            type="button"
            onClick={() => handleNav('progress')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              page === 'progress' ? 'bg-[#EBF0EC] text-[#0D332A]' : 'text-[#4A5F56] hover:bg-[#F5F7F4]'
            }`}
          >
            Progress Tracker
          </button>
          <button
            type="button"
            onClick={() => handleNav('reports')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              page === 'reports' ? 'bg-[#EBF0EC] text-[#0D332A]' : 'text-[#4A5F56] hover:bg-[#F5F7F4]'
            }`}
          >
            Reports
          </button>
          <div className="pt-2 border-t border-[#EBF0EC]">
            <button
              type="button"
              onClick={() => handleNav(isAuthenticated ? 'dashboard' : 'auth')}
              className="gp-btn-primary w-full"
            >
              {isAuthenticated ? 'My Dashboard' : 'Sign In / Register'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
