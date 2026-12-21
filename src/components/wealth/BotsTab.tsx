import React, { useEffect, useState } from 'react';
import { Bot, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { peso, fmtDate } from '@/lib/wealth';
import { cn } from '@/lib/utils';

interface Plan {
  code: string;
  name: string;
  level: number;
  tier: 'starter' | 'advanced' | 'premium';
  price: number;
  daily_income: number;
  duration_days: number;
}

interface Investment {
  id: string;
  plan_code: string;
  price: number;
  daily_income: number;
  started_on: string;
  end_on: string;
  status: string;
}

const TIERS: { key: Plan['tier']; label: string }[] = [
  { key: 'starter', label: 'Starter bots' },
  { key: 'advanced', label: 'Advanced bots' },
  { key: 'premium', label: 'Premium bots' },
];

const BotsTab = ({ onChanged }: { onChanged: () => void }) => {
  const { profile } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [mine, setMine] = useState<Investment[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    if (!supabase) return;
    const [p, i] = await Promise.all([
      supabase.from('bot_plans').select('code, name, level, tier, price, daily_income, duration_days').order('level'),
      supabase
        .from('investments')
        .select('id, plan_code, price, daily_income, started_on, end_on, status')
        .order('created_at', { ascending: false }),
    ]);
    setPlans((p.data as Plan[]) ?? []);
    setMine((i.data as Investment[]) ?? []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const buy = async (plan: Plan) => {
    if (!supabase) return;
    setBusy(plan.code);
    const { error } = await supabase.rpc('buy_bot', { p_plan: plan.code });
    setBusy(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${plan.name} bot activated`);
    await load();
    onChanged();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Bot store</h2>
        <p className="text-sm text-muted-foreground">Buy a bot and earn a daily income for 60 days.</p>
      </div>

      {TIERS.map((tier) => (
        <section key={tier.key} className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{tier.label}</h3>
          {plans
            .filter((p) => p.tier === tier.key)
            .map((plan) => (
              <div key={plan.code} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-green text-brand-rust">
                  <Bot className="h-7 w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">
                    {plan.name} <span className="text-xs text-muted-foreground">· L{plan.level}</span>
                  </p>
                  <p className="text-sm font-medium text-brand-rust">+{peso(plan.daily_income)} / day</p>
                  <p className="text-xs text-muted-foreground">
                    {plan.duration_days} days · Total {peso(plan.daily_income * plan.duration_days)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => buy(plan)}
                  disabled={busy !== null}
                  className="flex min-h-[44px] min-w-[96px] items-center justify-center rounded-full bg-brand-green px-4 text-sm font-semibold text-brand-surface transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {busy === plan.code ? <Loader2 className="h-4 w-4 animate-spin" /> : peso(plan.price)}
                </button>
              </div>
            ))}
        </section>
      ))}

      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">My bots</h3>
        {mine.length === 0 && <p className="text-sm text-muted-foreground">No bots yet. Buy your first bot above.</p>}
        {mine.map((inv) => {
          const plan = plans.find((p) => p.code === inv.plan_code);
          return (
            <div key={inv.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
              <div>
                <p className="font-semibold text-foreground">{plan?.name ?? inv.plan_code}</p>
                <p className="text-xs text-muted-foreground">
                  Started {fmtDate(inv.started_on)} · Ends {fmtDate(inv.end_on)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">{peso(inv.price)}</p>
                <p
                  className={cn(
                    'text-xs font-medium',
                    inv.status === 'active' ? 'text-brand-rust' : 'text-muted-foreground'
                  )}
                >
                  {inv.status === 'active' ? 'Working' : 'Finished'}
                </p>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default BotsTab;
