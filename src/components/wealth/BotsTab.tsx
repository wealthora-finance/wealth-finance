import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { peso, fmtDate } from '@/lib/wealth';
import { cn } from '@/lib/utils';

interface Plan {
  code: string;
  name: string;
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

const BotsTab = () => {
  const { profile } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [mine, setMine] = useState<Investment[]>([]);

  const load = async () => {
    if (!supabase) return;
    const [p, i] = await Promise.all([
      supabase.from('bot_plans').select('code, name').order('code'),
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
  }, [profile?.id]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Bot history</h2>
        <p className="text-sm text-muted-foreground">New bot purchases are paused.</p>
      </div>

      <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        The bot purchase feature is unavailable until the product and payment flows complete
        production review. Historical bot records remain below.
      </p>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">My bots</h3>
        {mine.length === 0 && <p className="text-sm text-muted-foreground">No bot records.</p>}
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
                  {inv.status === 'active' ? 'Active' : 'Finished'}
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
