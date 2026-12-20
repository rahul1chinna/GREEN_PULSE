import React from 'react';
import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicHeader } from './components/PublicHeader';
import { PublicFooter } from './components/PublicFooter';
import { WorkspaceShell } from './components/WorkspaceShell';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { AuthPage } from './pages/AuthPage';
import { CarbonCalculatorPage } from './pages/CarbonCalculatorPage';
import { EmissionFactorCalculatorPage } from './pages/EmissionFactorCalculatorPage';
import { EcoTipsPage } from './pages/EcoTipsPage';
import { ProgressTrackerPage } from './pages/ProgressTrackerPage';
import { TreeLogPage } from './pages/TreeLogPage';
import { ReportsPage } from './pages/ReportsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';

const ToastBanner: React.FC = () => {
  const { toast, clearToast } = useApp();
  if (!toast) return null;

  const tone =
    toast.type === 'error'
      ? 'bg-red-950 text-white border-red-800'
      : toast.type === 'info'
      ? 'bg-[#124438] text-white border-[#1F7558]'
      : 'bg-[#0D332A] text-white border-[#124438]';

  const Icon = toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div className={`rounded-xl border px-4 py-3 shadow-lg flex items-start gap-3 text-sm ${tone}`} role="status">
        <Icon className="w-4 h-4 mt-0.5 shrink-0" />
        <span className="leading-snug flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={clearToast}
          className="text-white/70 hover:text-white cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const RouterView: React.FC = () => {
  const { page, user, isDemoMode, authReady } = useApp();
  const isAuthenticated = Boolean(user || isDemoMode);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F7F4] flex items-center justify-center">
        <div className="font-display text-xl font-bold text-[#0D332A] tracking-tight">GreenPulse</div>
      </div>
    );
  }

  // Protected routes redirect gracefully to AuthPage if not signed in and not in Demo Mode
  const isProtected = page === 'dashboard' || page === 'profile';
  const effectivePage = isProtected && !isAuthenticated ? 'auth' : page;

  // Use sidebar workspace layout for authenticated/demo users inside workspace sections
  const isWorkspaceRoute =
    effectivePage === 'dashboard' ||
    effectivePage === 'progress' ||
    effectivePage === 'reports' ||
    effectivePage === 'profile' ||
    (isAuthenticated &&
      (effectivePage === 'calculator' ||
        effectivePage === 'emission-factors' ||
        effectivePage === 'eco-tips' ||
        effectivePage === 'tree-log'));

  const renderPage = () => {
    switch (effectivePage) {
      case 'home':
        return <HomePage />;
      case 'learn':
        return <LearnPage />;
      case 'auth':
        return <AuthPage />;
      case 'calculator':
        return <CarbonCalculatorPage />;
      case 'emission-factors':
        return <EmissionFactorCalculatorPage />;
      case 'eco-tips':
        return <EcoTipsPage />;
      case 'progress':
        return <ProgressTrackerPage />;
      case 'tree-log':
        return <TreeLogPage />;
      case 'reports':
        return <ReportsPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage />;
    }
  };

  if (isWorkspaceRoute) {
    return (
      <>
        <WorkspaceShell>{renderPage()}</WorkspaceShell>
        <ToastBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F4]">
      <PublicHeader />
      <main className={effectivePage === 'home' || effectivePage === 'auth' ? 'flex-1' : 'flex-1 gp-container py-10 w-full'}>
        {renderPage()}
      </main>
      <PublicFooter />
      <ToastBanner />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <RouterView />
      </AppProvider>
    </ErrorBoundary>
  );
}
