import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ArrowUpFromLine } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { peso, fmtDateTime, TX_LABEL } from '@/lib/wealth';
import { cn } from '@/lib/utils';

interface Tx {
  id: string;
  type: string;
  amount: number;
  status: string;
  created_at: string;
  note: string;
}

const inputClass =
  'min-h-[48px] w-full rounded-xl border-0 bg-muted px-4 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

const MeTab = ({ onChanged }: { onChanged: () => void }) => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [txs, setTxs] = useState<Tx[]>([]);
  const [mode, setMode] = useState<'none' | 'withdraw'>('none');
  const [amount, setAmount] = useState('');
  const [account, setAccount] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    if (!supabase || !profile) return;
    const { data } = await supabase
      .from('transactions')
      .select('id, type, amount, status, created_at, note')
      .order('created_at', { ascending: false })
      .limit(30);
    setTxs((data as Tx[]) ?? []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, profile?.balance]);

  const submit = async () => {
    if (!supabase) return;
    const value = Number(amount);
    setBusy(true);
    const { error } = await supabase.rpc('request_withdrawal', {
      p_amount: value,
      p_method: 'GCash',
      p_account: account,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Withdrawal request sent for review');
    setMode('none');
    setAmount('');
    setAccount('');
    await load();
    onChanged();
  };

  const logout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    navigate('/auth');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">My account</h2>
        <p className="text-sm text-muted-foreground">{profile?.full_name}</p>
      </div>

      <section className="rounded-2xl bg-brand-green p-5 text-brand-surface">
        <p className="text-xs uppercase tracking-wide opacity-80">Wallet balance</p>
        <p className="text-4xl font-bold">{peso(profile?.balance)}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex min-h-[48px] items-center justify-center rounded-full bg-brand-surface/15 text-sm font-semibold text-brand-surface">
            Deposits paused
          </div>
          <button
            type="button"
            onClick={() => setMode(mode === 'withdraw' ? 'none' : 'withdraw')}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-brand-surface/40 text-sm font-semibold text-brand-surface"
          >
            <ArrowUpFromLine className="h-4 w-4" /> Withdraw
          </button>
        </div>
      </section>

      {mode === 'withdraw' && (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <input className={inputClass} type="number" min={100} placeholder="Amount (min ₱100)" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <input className={inputClass} placeholder="Your GCash / bank account number" value={account} onChange={(e) => setAccount(e.target.value)} />
          <button type="button" disabled={busy} onClick={submit} className="min-h-[48px] w-full rounded-full bg-brand-green font-semibold text-brand-surface disabled:opacity-60">
            Request withdrawal
          </button>
        </section>
      )}

      <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        Deposits are paused. Withdrawal requests remain available for existing customers.
      </p>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Transactions</h3>
        {txs.length === 0 && <p className="text-sm text-muted-foreground">No transactions yet.</p>}
        {txs.map((t) => {
          const positive = t.type === 'deposit' || t.type === 'bot_income' || t.type === 'commission';
          return (
            <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
              <div>
                <p className="font-semibold text-foreground">{TX_LABEL[t.type] ?? t.type}</p>
                <p className="text-xs text-muted-foreground">{fmtDateTime(t.created_at)}</p>
                <p
                  className={cn(
                    'text-xs font-medium',
                    t.status === 'pending' && 'text-brand-rust',
                    t.status === 'rejected' && 'text-destructive',
                    t.status === 'completed' && 'text-muted-foreground'
                  )}
                >
                  {t.status}
                </p>
              </div>
              <p className={cn('font-semibold', positive ? 'text-brand-green' : 'text-foreground')}>
                {positive ? '+' : '-'}
                {peso(t.amount)}
              </p>
            </div>
          );
        })}
      </section>

      <a
        href="https://t.me/+7U2yMTMPlrY3YmNl"
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-brand-green text-sm font-semibold text-brand-surface"
      >
        Join our official Telegram channel
      </a>

      <button type="button" onClick={logout} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold text-foreground">
        <LogOut className="h-4 w-4" /> Log out
      </button>
    </div>
  );
};

export default MeTab;
