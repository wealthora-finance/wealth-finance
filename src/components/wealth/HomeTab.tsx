import React, { useEffect, useState } from 'react';
import { Bell, Wallet, TrendingUp, Users, Gift } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { peso } from '@/lib/wealth';

interface Stats {
  activeBots: number;
  totalIncome: number;
  teamCount: number;
}

const CheckIn = ({ onDone }: { onDone: () => Promise<void> }) => {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const checkIn = async () => {
    if (!supabase) return;
    setBusy(true);
    const { data, error } = await supabase.rpc('daily_checkin');
    setBusy(false);
    if (error) {
      if (error.message.includes('Already checked in')) setDone(true);
      toast.error(error.message.includes('Already') ? 'You already checked in today' : 'Check-in failed, please try again');
      return;
    }
    setDone(true);
    toast.success(`You received ${peso(Number(data))}`);
    await onDone();
  };

  return (
    <section className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
      <div>
        <p className="font-semibold text-foreground">Daily check-in</p>
        <p className="text-xs text-muted-foreground">Get a bonus of ₱2 to ₱10 every day</p>
      </div>
      <Button onClick={checkIn} disabled={busy || done} className="min-h-[44px] rounded-full bg-brand-rust px-5 font-semibold text-brand-green hover:opacity-90">
        {done ? 'Done today' : busy ? 'Please wait…' : 'Check in'}
      </Button>
    </section>
  );
};

const HomeTab = ({ onGo }: { onGo: (tab: 'bots' | 'team' | 'me') => void }) => {
  const { profile, refresh } = useAuth();
  const [stats, setStats] = useState<Stats>({ activeBots: 0, totalIncome: 0, teamCount: 0 });
  const [earnedToday, setEarnedToday] = useState(0);

  const load = async () => {
    if (!supabase || !profile) return;
    const [inv, income, team, today] = await Promise.all([
      supabase.from('investments').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('transactions').select('amount').eq('type', 'bot_income'),
      supabase.rpc('my_team'),
      supabase
        .from('transactions')
        .select('amount')
        .eq('type', 'bot_income')
        .gte('created_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
    ]);
    setStats({
      activeBots: inv.count ?? 0,
      totalIncome: ((income.data as { amount: number }[]) ?? []).reduce((s, r) => s + Number(r.amount), 0),
      teamCount: ((team.data as unknown[]) ?? []).length,
    });
    setEarnedToday(((today.data as { amount: number }[]) ?? []).reduce((s, r) => s + Number(r.amount), 0));
  };

  useEffect(() => {
    if (!supabase || !profile) return;
    // Credit any bot output that became due since the last visit, then refresh.
    supabase.rpc('claim_income').then(async () => {
      await refresh();
      await load();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const firstName = profile?.full_name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Hello, {firstName}</p>
          <h2 className="text-2xl font-bold text-foreground">Your wealth today</h2>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-foreground shadow-sm">
          <Bell className="h-5 w-5" />
        </div>
      </div>

      <section className="rounded-3xl bg-brand-green p-6 text-brand-surface shadow-lg">
        <p className="text-xs uppercase tracking-wide opacity-80">Wallet balance</p>
        <p className="mt-1 text-4xl font-bold">{peso(profile?.balance)}</p>
        <p className="mt-2 text-sm opacity-90">Earned today {peso(earnedToday)}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => onGo('me')} className="min-h-[48px] rounded-full bg-brand-mint font-semibold text-brand-green">
            Deposit
          </button>
          <button type="button" onClick={() => onGo('bots')} className="min-h-[48px] rounded-full bg-brand-rust font-semibold text-brand-green">
            Buy a bot
          </button>
        </div>
      </section>

      <CheckIn onDone={refresh} />

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <TrendingUp className="mb-2 h-5 w-5 text-brand-rust" />
          <p className="text-xs text-muted-foreground">Active bots</p>
          <p className="text-2xl font-bold text-foreground">{stats.activeBots}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <Wallet className="mb-2 h-5 w-5 text-brand-green" />
          <p className="text-xs text-muted-foreground">Total bot income</p>
          <p className="text-2xl font-bold text-foreground">{peso(stats.totalIncome)}</p>
        </div>
        <button type="button" onClick={() => onGo('team')} className="rounded-2xl border border-border bg-card p-4 text-left">
          <Users className="mb-2 h-5 w-5 text-brand-green" />
          <p className="text-xs text-muted-foreground">My team</p>
          <p className="text-2xl font-bold text-foreground">{stats.teamCount}</p>
        </button>
        <button type="button" onClick={() => onGo('team')} className="rounded-2xl border border-border bg-card p-4 text-left">
          <Gift className="mb-2 h-5 w-5 text-brand-rust" />
          <p className="text-xs text-muted-foreground">Invite friends</p>
          <p className="text-sm font-semibold text-foreground">Earn up to 30%</p>
        </button>
      </section>
    </div>
  );
};

export default HomeTab;
