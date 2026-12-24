import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { REAL_MONEY_LAUNCH_ENABLED } from '@/lib/launch-status';

const countryCodes = [
  { dial: '+63', flag: '🇵🇭' },
  { dial: '+1', flag: '🇺🇸' },
  { dial: '+44', flag: '🇬🇧' },
  { dial: '+61', flag: '🇦🇺' },
  { dial: '+91', flag: '🇮🇳' },
  { dial: '+971', flag: '🇦🇪' },
];

const REMEMBER_KEY = 'growfund-remember-phone';

// Accounts are identified by phone number. The phone is mapped to an internal
// login address so sign-in works without an SMS provider.
const toLoginEmail = (dial: string, phone: string) =>
  `${dial.replace('+', '')}${phone}@accounts.growfund.app`;

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode: 'login' | 'register' =
    REAL_MONEY_LAUNCH_ENABLED && searchParams.get('mode') === 'register' ? 'register' : 'login';

  const savedPhone = typeof window !== 'undefined' ? localStorage.getItem(REMEMBER_KEY) : null;
  const [dial, setDial] = useState('+63');
  const [phone, setPhone] = useState(savedPhone ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(!!savedPhone);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: 'login' | 'register') =>
    setSearchParams(
      next === 'register' && REAL_MONEY_LAUNCH_ENABLED ? { mode: 'register' } : {}
    );

  const cleanPhone = phone.replace(/\D/g, '').replace(/^0+/, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (mode === 'register' && !REAL_MONEY_LAUNCH_ENABLED) {
      toast.error('New registrations are currently paused.');
      return;
    }
    if (cleanPhone.length < 6) {
      toast.error('Please enter a valid phone number');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    const email = toLoginEmail(dial, cleanPhone);
    setLoading(true);

    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              phone: `${dial}${cleanPhone}`,
              ref: searchParams.get('ref') ?? '',
            },
          },
        });
        if (error) throw error;
        if (!data.session) {
          toast.success('Account created. Please log in.');
          switchMode('login');
          return;
        }
        toast.success('Welcome to Wealth Finance!');
        navigate('/');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (remember) localStorage.setItem(REMEMBER_KEY, cleanPhone);
        else localStorage.removeItem(REMEMBER_KEY);
        toast.success('Logged in');
        navigate('/');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-green via-brand-green/80 to-brand-surface-muted">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-8">
        <header className="text-brand-surface">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-rust text-brand-surface">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold">Wealth Finance</span>
          </div>
          <p className="mt-4 text-sm opacity-90">Sign in to manage your existing account.</p>
          <h1 className="mt-8 text-3xl font-bold">{mode === 'register' ? 'Register' : 'Login'}</h1>
          {!REAL_MONEY_LAUNCH_ENABLED && (
            <p className="mt-3 rounded-xl bg-brand-surface/15 p-3 text-sm">
              New customer registration is paused while production readiness is completed.
            </p>
          )}
        </header>

        <div className="mt-8 overflow-hidden rounded-2xl bg-brand-surface shadow-xl">
          <div className="h-1.5 bg-brand-rust" />
          <div className="px-5 py-6">
            <div className={cn('grid gap-3', REAL_MONEY_LAUNCH_ENABLED ? 'grid-cols-2' : 'grid-cols-1')}>
              {(REAL_MONEY_LAUNCH_ENABLED ? ['login', 'register'] as const : ['login'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchMode(tab)}
                  className={cn(
                    'min-h-[48px] rounded-full text-base font-medium transition-colors',
                    mode === tab
                      ? 'bg-brand-green text-brand-surface'
                      : 'bg-brand-surface-muted text-brand-surface-muted-foreground hover:text-brand-surface-foreground'
                  )}
                >
                  {tab === 'login' ? 'Login' : 'Register'}
                </button>
              ))}
            </div>

            <div className="my-6 border-t border-dashed border-brand-surface-muted-foreground/30" />

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 rounded-xl bg-brand-surface-muted pr-2">
                <select
                  value={dial}
                  onChange={(e) => setDial(e.target.value)}
                  aria-label="Country code"
                  className="h-[52px] cursor-pointer appearance-none bg-transparent pl-4 pr-2 text-base font-medium text-brand-surface-foreground focus:outline-none"
                >
                  {countryCodes.map((c) => (
                    <option key={c.dial} value={c.dial}>
                      {c.flag} {c.dial}
                    </option>
                  ))}
                </select>
                <span className="h-6 w-px bg-brand-surface-muted-foreground/30" />
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="Please enter your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-[52px] flex-1 bg-transparent px-2 text-base text-brand-surface-foreground placeholder:text-brand-surface-muted-foreground focus:outline-none"
                />
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-surface-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  placeholder="Please enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[52px] rounded-xl border-0 bg-brand-surface-muted pl-12 pr-12 text-base text-brand-surface-foreground placeholder:text-brand-surface-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-brand-surface-muted-foreground hover:text-brand-surface-foreground"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              {mode === 'login' && (
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-brand-surface-muted-foreground">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-5 w-5 rounded accent-brand-green"
                  />
                  Remember account
                </label>
              )}

              <button
                type="submit"
                disabled={loading || !supabase}
                className="min-h-[52px] w-full rounded-full bg-brand-mint text-base font-semibold text-brand-green transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {loading ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Login'}
              </button>

              {!supabase && (
                <p className="text-center text-sm text-brand-surface-muted-foreground">Connect Supabase to enable this</p>
              )}
            </form>

            {REAL_MONEY_LAUNCH_ENABLED && (
              <p className="mt-6 text-center text-sm text-brand-surface-muted-foreground">
                {mode === 'login' ? (
                  <>
                    New user?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-brand-rust underline-offset-4 hover:underline"
                    >
                      Register
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-brand-rust underline-offset-4 hover:underline"
                    >
                      Login
                    </button>
                  </>
                )}
              </p>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-sm">
          <Link to="/" className="text-brand-surface-muted-foreground underline-offset-4 hover:underline">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Auth;
