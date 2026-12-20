import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calculator,
  FileText,
  Home,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Scale,
  Trees,
  UserCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageId } from '../types';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKSPACE_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
  { id: 'calculator', label: 'Carbon Calculator', icon: Calculator },
  { id: 'emission-factors', label: 'Emission Factors', icon: Scale },
  { id: 'progress', label: 'Progress Tracker', icon: BarChart3 },
  { id: 'eco-tips', label: 'Eco Tips', icon: Lightbulb },
  { id: 'tree-log', label: 'Tree Log', icon: Trees },
  { id: 'reports', label: 'Reports', icon: FileText },
];

const SECONDARY_ITEMS: NavItem[] = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'profile', label: 'My Profile', icon: UserCircle2 },
  { id: 'home', label: 'Public Home', icon: Home },
];

interface WorkspaceShellProps {
  children: React.ReactNode;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({ children }) => {
  const { page, navigate, profile, user, isDemoMode, isEmailVerified, resendVerification, refreshVerificationStatus, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const handleNav = (id: PageId) => {
    navigate(id);
    setSidebarOpen(false);
  };

  const currentLabel = [...WORKSPACE_ITEMS, ...SECONDARY_ITEMS].find((i) => i.id === page)?.label || 'Workspace';

  const SidebarBody = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-6 flex items-center justify-between border-b border-[#1D5446]">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap cursor-pointer"
        >
          Green<span className="text-[#F0B45A]">Pulse</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/80 hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Dashboard navigation">
        <div className="space-y-1">
          {WORKSPACE_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1F7558] text-white shadow-sm'
                    : 'text-[#D6E5DE] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F0B45A]' : 'text-[#9EC0B2]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#1D5446] space-y-1">
          {SECONDARY_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'text-[#B5CEC3] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="p-4 border-t border-[#1D5446]">
        <div className="mb-3 px-1">
          <p className="text-sm font-semibold text-white truncate">
            {profile?.name || user?.displayName || 'GreenPulse Member'}
          </p>
          <p className="text-xs text-[#A8C4B8] truncate">
            {isDemoMode ? 'Guest Demo Mode · Local storage' : profile?.email || user?.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white border border-white/25 bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{isDemoMode ? 'Exit Demo Mode' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7F4] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#0D332A] sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0B2E25]/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[#0D332A] h-full shadow-xl">
            <SidebarBody />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#F5F7F4]/92 backdrop-blur-md border-b border-[#D6DFD8] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#132620] hover:bg-[#E0EFE8] cursor-pointer"
              aria-label="Open sidebar navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#4A5F56] hidden sm:inline">GreenPulse</span>
              <span className="text-[#8BA897] hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-[#0D332A] truncate">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isDemoMode ? (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="gp-btn-amber text-xs sm:text-sm py-2 px-3.5"
              >
                Sign In to Sync
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('calculator')}
                className="gp-btn-primary text-xs sm:text-sm py-2 px-3.5"
              >
                Log Monthly Data
              </button>
            )}
          </div>
        </header>

        {/* Demo Mode Notice */}
        {isDemoMode && (
          <div className="bg-[#FCF3E3] border-b border-[#ECD09D] px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B4308]">
            <span>
              Demo Mode active — sample records are stored locally in your browser. Sign in with Google or Email to persist your personal data in Firestore.
            </span>
          </div>
        )}

        {/* Email Verification Notice */}
        {!isDemoMode && user && !isEmailVerified && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-900">
            <span>
              Please verify your email address ({user.email}) before saving new records to Firestore.
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void resendVerification()}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer whitespace-nowrap"
              >
                Resend Email
              </button>
              <button
                type="button"
                onClick={() => void refreshVerificationStatus()}
                className="px-3 py-1.5 rounded-lg bg-amber-800 text-white text-xs font-semibold hover:bg-amber-900 cursor-pointer whitespace-nowrap"
              >
                I Verified — Refresh
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
