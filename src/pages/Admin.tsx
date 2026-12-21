import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Check, X, TrendingUp, Users, Wallet, Clock, LogOut, Search, ArrowDownToLine, ArrowUpFromLine, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'M';

const StatCard = ({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'green' | 'rust';
}) => (
  <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm">
    <div
      className={cn(
        'mb-4 flex h-10 w-10 items-center justify-center rounded-xl',
        tone === 'green' ? 'bg-brand-green text-brand-surface' : 'bg-brand-mint text-brand-green'
      )}
    >
      <Icon className="h-5 w-5" />
    </div>
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
  </div>
);

const Admin = () => {
  const { session, profile, ready } = useAuth();
  const [pending, setPending] = useState<PendingTx[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [stats, setStats] = useState({ invested: 0, bots: 0 });
  const [busy, setBusy] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const isAdmin = profile?.role === 'admin';

  const load = async () => {
    if (!supabase) return;
    const [tx, cust, inv] = await Promise.all([
      supabase
        .from('transactions')
        .select('id, user_id, type, amount, method, reference, created_at')
        .eq('status', 'pending')
        .order('created_at', { ascending: true }),
      supabase
        .from('profiles')
        .select('id, full_name, phone, balance, created_at')
        .eq('role', 'customer')
        .order('created_at', { ascending: false }),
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
    toast.success(approve ? 'Request approved' : 'Request rejected');
    load();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => c.full_name.toLowerCase().includes(q) || c.phone.includes(q));
  }, [customers, query]);

  const totalBalance = customers.reduce((s, c) => s + Number(c.balance), 0);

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
      <header className="sticky top-0 z-20 border-b border-border bg-brand-green text-brand-surface shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-rust text-brand-green">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold leading-tight">Wealth Finance</p>
              <p className="text-xs opacity-75">Admin console</p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="min-h-[40px] gap-2 rounded-full"
            onClick={() => supabase.auth.signOut().then(() => (window.location.href = '/auth'))}
          >
            <LogOut className="h-4 w-4" /> Log out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Customers" value={String(customers.length)} icon={Users} tone="green" />
          <StatCard label="Total invested" value={peso(stats.invested)} icon={Wallet} tone="rust" />
          <StatCard label="Customer balances" value={peso(totalBalance)} icon={TrendingUp} tone="green" />
          <StatCard label="Pending requests" value={String(pending.length)} icon={Clock} tone="rust" />
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Pending requests</h2>
            <span className="rounded-full bg-brand-mint px-3 py-1 text-xs font-semibold text-brand-green">
              {pending.length} waiting
            </span>
          </div>

          {pending.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-10 text-center">
              <Inbox className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No deposits or withdrawals to review.</p>
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {pending.map((t) => {
              const isDeposit = t.type === 'deposit';
              return (
                <div key={t.id} className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-xl',
                          isDeposit ? 'bg-brand-mint text-brand-green' : 'bg-brand-rust/20 text-brand-rust'
                        )}
                      >
                        {isDeposit ? <ArrowDownToLine className="h-5 w-5" /> : <ArrowUpFromLine className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-semibold">{TX_LABEL[t.type]}</p>
                        <p className="text-xs text-muted-foreground">{fmtDateTime(t.created_at)}</p>
                      </div>
                    </div>
                    <p className="text-lg font-bold">{peso(t.amount)}</p>
                  </div>
                  <p className="mt-3 truncate text-xs text-muted-foreground">
                    {t.method || 'No method'} · {t.reference || 'No reference'}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={busy === t.id}
                      onClick={() => review(t.id, true)}
                      className="flex min-h-[44px] items-center justify-center gap-1 rounded-full bg-brand-green text-sm font-semibold text-brand-surface transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={busy === t.id}
                      onClick={() => review(t.id, false)}
                      className="flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-60"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Customers</h2>
              <p className="text-xs text-muted-foreground">{filtered.length} shown</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or phone"
                className="min-h-[44px] rounded-full border-border bg-background pl-9"
              />
            </div>
          </div>

          {filtered.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No customers found.</p>}

          <ul className="divide-y divide-border md:hidden">
            {filtered.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-green text-sm font-bold text-brand-surface">
                  {initials(c.full_name || 'Member')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.full_name || 'Member'}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.phone || 'No phone'}</p>
                </div>
                <p className="text-sm font-bold">{peso(c.balance)}</p>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="py-3 font-semibold">Customer</th>
                  <th className="py-3 font-semibold">Phone</th>
                  <th className="py-3 font-semibold">Balance</th>
                  <th className="py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-brand-surface">
                          {initials(c.full_name || 'Member')}
                        </div>
                        <span className="font-medium">{c.full_name || 'Member'}</span>
                      </div>
                    </td>
                    <td className="py-3 text-muted-foreground">{c.phone || '-'}</td>
                    <td className="py-3 font-semibold">{peso(c.balance)}</td>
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
