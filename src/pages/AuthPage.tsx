import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { isValidEmail } from '../lib/validation';
import { SafeImage } from '../components/SafeImage';

type AuthMode = 'login' | 'register' | 'reset';

export const AuthPage: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, registerWithEmail, sendResetEmail, enterDemoMode } = useApp();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleGoogle = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      await signInWithGoogle();
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setBusy(true);
      const res = await sendResetEmail(email);
      setBusy(false);
      if (res.ok) {
        setSuccessMsg('Password reset instructions have been sent to your email address.');
      } else {
        setErrorMsg(res.error || 'Could not send password reset email.');
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      setBusy(true);
      const res = await registerWithEmail(name, email, password);
      setBusy(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Registration failed.');
      }
      return;
    }

    setBusy(true);
    const res = await signInWithEmail(email, password);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Sign-in failed.');
    }
  };

  return (
    <div className="gp-container py-10 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto">
        {/* Left Visual Column */}
        <div className="hidden lg:block lg:col-span-5">
          <div className="relative h-full rounded-2xl overflow-hidden border border-[#D6DFD8]">
            <SafeImage
              src="/src/assets/images/about_climate_action_1797789513985.jpg"
              alt="Clean wind turbines along rolling green hills"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D332A]/90 via-[#0D332A]/35 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <div className="font-display text-2xl font-bold mb-2">GreenPulse Account</div>
              <p className="text-sm text-white/85 leading-relaxed">
                Keep your monthly carbon calculations, custom emission factors, eco-action streaks, sustainability goals, and tree plantation logs securely synced per user in Cloud Firestore.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7 gp-card p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D332A] mb-1.5">
              {mode === 'login' && 'Sign in to GreenPulse'}
              {mode === 'register' && 'Create your GreenPulse account'}
              {mode === 'reset' && 'Reset your password'}
            </h1>
            <p className="text-sm text-[#4A5F56]">
              {mode === 'login' && 'Access your personalized carbon footprint dashboard and saved history.'}
              {mode === 'register' && 'Start tracking monthly emissions, goals, and tree plantations.'}
              {mode === 'reset' && 'Enter your account email and we will send a reset link.'}
            </p>
          </div>

          {/* Mode Tabs */}
          {mode !== 'reset' && (
            <div className="flex p-1 bg-[#EBF0EC] rounded-xl mb-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  mode === 'login' ? 'bg-white text-[#0D332A] shadow-sm' : 'text-[#4A5F56] hover:text-[#132620]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-white text-[#0D332A] shadow-sm' : 'text-[#4A5F56] hover:text-[#132620]'
                }`}
              >
                Register
              </button>
            </div>
          )}

          {!isFirebaseConfigured && (
            <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Firebase Authentication is not configured in this environment. Use Guest Demo Mode below to explore all features locally.
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#E0EFE8] border border-[#9EC5AC] text-sm text-[#0D332A] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#124438]" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Google Sign-In */}
          {mode !== 'reset' && isFirebaseConfigured && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogle()}
                className="w-full py-2.5 px-4 rounded-xl border border-[#C5D3C9] bg-white hover:bg-[#EFF3F0] text-sm font-semibold text-[#132620] flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </button>

              <div className="my-5 flex items-center gap-3 text-xs text-[#6B8273]">
                <div className="flex-1 h-px bg-[#D6DFD8]" />
                <span>or with email</span>
                <div className="flex-1 h-px bg-[#D6DFD8]" />
              </div>
            </>
          )}

          {/* Email / Password Form */}
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-medium text-[#132620] mb-1.5">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Nair"
                  className="gp-input"
                  maxLength={100}
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-[#132620] mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="gp-input"
                maxLength={160}
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-sm font-medium text-[#132620]">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-xs font-medium text-[#124438] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="gp-input"
                />
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-confirm" className="block text-sm font-medium text-[#132620] mb-1.5">
                  Confirm Password
                </label>
                <input
                  id="auth-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="gp-input"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !isFirebaseConfigured}
              className="gp-btn-primary w-full py-3"
            >
              {mode === 'reset' && <Mail className="w-4 h-4" />}
              <span>
                {busy
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Create Account'
                  : 'Send Reset Link'}
              </span>
              {mode !== 'reset' && !busy && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="mt-4 text-sm font-medium text-[#124438] hover:underline self-start cursor-pointer"
            >
              ← Back to Sign In
            </button>
          )}

          {/* Guest / Demo Mode */}
          <div className="mt-6 pt-6 border-t border-[#D6DFD8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#132620]">Prefer to look around first?</p>
              <p className="text-xs text-[#4A5F56]">
                Guest Demo Mode loads clearly labeled sample data stored locally.
              </p>
            </div>
            <button type="button" onClick={enterDemoMode} className="gp-btn-secondary text-sm">
              Enter Demo Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
