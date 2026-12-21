import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Check, X, TrendingUp, Users, Wallet, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { peso, fmtDateTime, TX_LABEL } from '@/lib/wealth';
import { cn } from '@/lib/utils';

interface PendingTx {
  id: string;
  user_id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  method: string;
  reference: string;
  created_at: string;
}

interface CustomerRow {
  id: string;
  full_name: string;
  phone: string;
  balance: number;
  created_at: string;
}

const Admin = () => {
  const { session, profile, ready } = useAuth();
  const [pending, setPending] = useState<PendingTx[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [stats, setStats] = useState({ invested: 0, bots: 0 });
  const [busy, setBusy] = useState<string | null>(null);

  const isAdmin = profile?.role === 'admin';

  const load = async () => {
    if (!supabase) return;
    const [tx, cust, inv] = await Promise.all([
      supabase
        .from('transactions')
        .select('id, user_id, type, amount, method, reference, created_at')
        .eq('status', 'pending')
        .order('created_at', { ascending: true }),
      supabase.from('profiles').select('id, full_name, phone, balance, created_at').eq('role', 'customer').order('created_at', { ascending: false }),
      supabase.from('investments').select('price').eq('status', 'active'),
    ]);
    setPending((tx.data as PendingTx[]) ?? []);
    setCustomers((cust.data as CustomerRow[]) ?? []);
    const invRows = (inv.data as { price: number }[]) ?? [];
    setStats({ invested: invRows.reduce((s, r) => s + Number(r.price), 0), bots: invRows.length });
  };

  useEffect(() => {
    if (isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const review = async (id: string, approve: boolean) => {
    if (!supabase) return;
    setBusy(id);
    const { error } = await supabase.rpc('admin_review_transaction', { p_tx: id, p_approve: approve });
    setBusy(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(approve ? 'Approved' : 'Rejected');
    load();
  };

  if (!supabase) {
    return <div className="flex min-h-screen items-center justify-center p-6 text-muted-foreground">Connect Supabase to enable this</div>;
  }
  if (!ready) return <div className="min-h-screen bg-background" />;
  if (!session) return <Navigate to="/auth" replace />;
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background p-6 text-center">
        <p className="text-muted-foreground">This page is for Wealth Finance admins only.</p>
        <Link to="/" className="font-semibold text-brand-green underline">Back to app</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between bg-brand-green px-6 py-5 text-brand-surface">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-brand-rust" />
          <span className="text-xl font-bold">Wealth Finance Admin</span>
        </div>
        <Button variant="secondary" size="sm" onClick={() => supabase.auth.signOut().then(() => (window.location.href = '/auth'))}>
          Log out
        </Button>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5">
            <Users className="mb-2 h-5 w-5 text-brand-green" />
            <p className="text-xs text-muted-foreground">Customers</p>
            <p className="text-2xl font-bold">{customers.length}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <Wallet className="mb-2 h-5 w-5 text-brand-green" />
            <p className="text-xs text-muted-foreground">Total invested</p>
            <p className="text-2xl font-bold">{peso(stats.invested)}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <Clock className="mb-2 h-5 w-5 text-brand-rust" />
            <p className="text-xs text-muted-foreground">Pending requests</p>
            <p className="text-2xl font-bold">{pending.length}</p>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Pending deposits and withdrawals</h2>
          {pending.length === 0 && <p className="text-sm text-muted-foreground">Nothing to review.</p>}
          {pending.map((t) => (
            <div key={t.id} className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">
                  {TX_LABEL[t.type]} · {peso(t.amount)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {fmtDateTime(t.created_at)} · {t.method} · {t.reference || 'no reference'}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy === t.id}
                  onClick={() => review(t.id, true)}
                  className="flex min-h-[44px] items-center gap-1 rounded-full bg-brand-green px-4 text-sm font-semibold text-brand-surface disabled:opacity-60"
                >
                  <Check className="h-4 w-4" /> Approve
                </button>
                <button
                  type="button"
                  disabled={busy === t.id}
                  onClick={() => review(t.id, false)}
                  className="flex min-h-[44px] items-center gap-1 rounded-full border border-border px-4 text-sm font-semibold text-foreground disabled:opacity-60"
                >
                  <X className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Customers</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2">Name</th>
                  <th className="py-2">Phone</th>
                  <th className="py-2">Balance</th>
                  <th className="py-2">Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className={cn('border-t border-border')}>
                    <td className="py-3 font-medium">{c.full_name || 'Member'}</td>
                    <td className="py-3 text-muted-foreground">{c.phone || '-'}</td>
                    <td className="py-3">{peso(c.balance)}</td>
                    <td className="py-3 text-muted-foreground">{fmtDateTime(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Admin;
