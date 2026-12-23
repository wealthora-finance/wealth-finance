import React, { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Home, Bot, Users, UserCircle, TrendingUp, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import HomeTab from '@/components/wealth/HomeTab';
import BotsTab from '@/components/wealth/BotsTab';
import TeamTab from '@/components/wealth/TeamTab';
import MeTab from '@/components/wealth/MeTab';
import SupportChat from '@/components/wealth/SupportChat';
import { cn } from '@/lib/utils';

type Tab = 'home' | 'bots' | 'team' | 'me';

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'bots', label: 'Bots', icon: Bot },
  { key: 'team', label: 'Team', icon: Users },
  { key: 'me', label: 'Me', icon: UserCircle },
];

const Index = () => {
  const { session, profile, ready, refresh } = useAuth();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>('home');

  if (!supabase) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground">
        Connect Supabase to enable this
      </div>
    );
  }
  if (!ready) return <div className="min-h-screen bg-background" />;
  if (!session) {
    const ref = searchParams.get('ref') ?? '';
    const search = new URLSearchParams({ mode: 'register' });
    if (ref) search.set('ref', ref);
    return <Navigate to={`/auth?${search.toString()}`} replace />;
  }
  if (profile?.role === 'admin') return <Navigate to="/admin" replace />;

  const onChanged = () => refresh();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-green text-brand-rust">
            <TrendingUp className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">Wealth Finance</span>
        </div>
        <span className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-brand-green shadow-sm">
          {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(profile?.balance ?? 0)}
        </span>
      </header>

      <main className="mx-auto max-w-md px-4 pb-32 pt-5">
        {tab === 'home' && <HomeTab onGo={setTab} />}
        {tab === 'bots' && <BotsTab onChanged={onChanged} />}
        {tab === 'team' && <TeamTab />}
        {tab === 'me' && <MeTab onChanged={onChanged} />}
      </main>

      <nav className="fixed inset-x-0 bottom-4 z-30 mx-auto flex max-w-md justify-around rounded-full border border-border bg-card px-2 py-2 shadow-xl">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                'flex min-h-[48px] min-w-[64px] flex-col items-center justify-center rounded-full px-3 text-xs font-semibold transition-colors',
                active ? 'bg-brand-green text-brand-surface' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {t.label}
            </button>
          );
        })}
      </nav>

      <SupportChat />

      {/* Quick link for the admin panel (shown to admins only via redirect above) */}
      <Link to="/admin" className="hidden" aria-hidden="true" tabIndex={-1}>
        <ShieldCheck />
      </Link>
    </div>
  );
};

export default Index;
