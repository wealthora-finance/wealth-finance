import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const plans = [
  { name: 'Starter', rate: '6% / year', min: '$500', term: '12 months' },
  { name: 'Growth', rate: '9% / year', min: '$5,000', term: '24 months' },
  { name: 'Premium', rate: '12% / year', min: '$20,000', term: '36 months' },
];

const myInvestments = [
  { plan: 'Growth', amount: '$8,000', start: 'Jan 10, 2026', value: '$8,720', status: 'Active' },
  { plan: 'Starter', amount: '$1,500', start: 'Mar 02, 2026', value: '$1,590', status: 'Active' },
  { plan: 'Premium', amount: '$25,000', start: 'Oct 15, 2025', value: '$27,000', status: 'Matured' },
];

const customers = [
  { name: 'Amelia Stone', email: 'amelia@mail.com', invested: '$8,000', joined: 'Jan 2026', kyc: 'Verified' },
  { name: 'Rahul Mehta', email: 'rahul@mail.com', invested: '$25,000', joined: 'Oct 2025', kyc: 'Verified' },
  { name: 'Lucas Ferreira', email: 'lucas@mail.com', invested: '$0', joined: 'Dec 2026', kyc: 'Pending' },
];

const Index = () => {
  const [view, setView] = useState<'customer' | 'admin'>('customer');

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-primary">GrowFund</h1>
            <p className="text-sm text-muted-foreground">Simple, secure investment plans</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-border bg-background p-1">
              <button
                onClick={() => setView('customer')}
                className={`min-h-[44px] rounded-md px-4 text-sm font-medium transition-colors ${
                  view === 'customer' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                }`}
              >
                Customer
              </button>
              <button
                onClick={() => setView('admin')}
                className={`min-h-[44px] rounded-md px-4 text-sm font-medium transition-colors ${
                  view === 'admin' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                }`}
              >
                Admin
              </button>
            </div>
            <Link
              to="/auth?mode=register"
              className="flex min-h-[44px] items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {view === 'customer' ? (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Total invested" value="$34,500" />
              <StatCard label="Current value" value="$37,310" />
              <StatCard label="Total return" value="+8.1%" />
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 text-lg font-semibold">My investments</h2>
              <div className="space-y-3">
                {myInvestments.map((inv) => (
                  <div
                    key={inv.plan + inv.start}
                    className="flex flex-col gap-2 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold">{inv.plan} plan</p>
                      <p className="text-sm text-muted-foreground">Started {inv.start}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <span>Invested: <strong>{inv.amount}</strong></span>
                      <span>Value: <strong>{inv.value}</strong></span>
                      <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">{inv.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-lg font-semibold">Investment plans</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {plans.map((p) => (
                  <div key={p.name} className="flex flex-col rounded-xl border border-border bg-card p-5">
                    <h3 className="text-lg font-semibold">{p.name}</h3>
                    <p className="mt-2 text-3xl font-bold text-primary">{p.rate}</p>
                    <p className="mt-3 text-sm text-muted-foreground">Minimum: {p.min}</p>
                    <p className="text-sm text-muted-foreground">Term: {p.term}</p>
                    <button className="mt-5 min-h-[44px] rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90">
                      Invest now
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Total customers" value="1,248" />
              <StatCard label="Funds under management" value="$2.4M" />
              <StatCard label="Pending approvals" value="14" />
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Customers</h2>
                <button className="min-h-[44px] rounded-lg border border-border px-4 text-sm font-medium hover:bg-secondary">
                  Export
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr className="border-b border-border">
                      <th className="py-2 pr-4 font-medium">Name</th>
                      <th className="py-2 pr-4 font-medium">Email</th>
                      <th className="py-2 pr-4 font-medium">Invested</th>
                      <th className="py-2 pr-4 font-medium">Joined</th>
                      <th className="py-2 font-medium">KYC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.email} className="border-b border-border last:border-0">
                        <td className="py-3 pr-4 font-medium">{c.name}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{c.email}</td>
                        <td className="py-3 pr-4">{c.invested}</td>
                        <td className="py-3 pr-4">{c.joined}</td>
                        <td className="py-3">
                          <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">{c.kyc}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="mb-2 text-lg font-semibold">Add new plan</h2>
                <p className="text-sm text-muted-foreground">Set rate, minimum amount and term for a new investment plan.</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="mb-2 text-lg font-semibold">Approve withdrawals</h2>
                <p className="text-sm text-muted-foreground">Review and approve customer withdrawal requests.</p>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

const StatCard = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-border bg-card p-5">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-1 text-2xl font-bold">{value}</p>
  </div>
);

export default Index;
