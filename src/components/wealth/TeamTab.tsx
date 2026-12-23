import React, { useEffect, useState } from 'react';
import { Copy, Users } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { peso, fmtDate } from '@/lib/wealth';

interface Member {
  lvl: number;
  member_id: string;
  display_name: string;
  joined_at: string;
  invested: number;
}

const RATES = [
  { lvl: 1, label: 'Direct invites', rate: '30%' },
  { lvl: 2, label: 'Their invites', rate: '2%' },
  { lvl: 3, label: 'Third level', rate: '1%' },
];

const TeamTab = () => {
  const { profile } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    if (!supabase || !profile) return;
    supabase.rpc('my_team').then(({ data }) => setMembers((data as Member[]) ?? []));
  }, [profile?.id]);

  const search = new URLSearchParams({
    mode: 'register',
    ref: profile?.referral_code ?? '',
  });
  const link = `${window.location.origin}${import.meta.env.BASE_URL}auth?${search.toString()}`;

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    toast.success('Invite link copied');
  };

  const shown = members.filter((m) => m.lvl === level);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">My team</h2>
        <p className="text-sm text-muted-foreground">Earn commissions when your team buys bots.</p>
      </div>

      <section className="rounded-2xl bg-brand-green p-5 text-brand-surface">
        <p className="text-xs uppercase tracking-wide opacity-80">Total members</p>
        <p className="text-4xl font-bold">{members.length}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {RATES.map((r) => (
            <div key={r.lvl} className="rounded-xl bg-brand-surface/10 p-3 text-center">
              <p className="text-xs opacity-80">L{r.lvl} · {r.label}</p>
              <p className="text-lg font-bold text-brand-rust">{r.rate}</p>
              <p className="text-xs opacity-80">{members.filter((m) => m.lvl === r.lvl).length} members</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <p className="font-semibold text-foreground">Invite friends</p>
        <p className="break-all rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">{link}</p>
        <button
          type="button"
          onClick={copy}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-brand-green text-sm font-semibold text-brand-surface hover:opacity-90"
        >
          <Copy className="h-4 w-4" /> Copy invite link
        </button>
        <p className="text-center text-xs text-muted-foreground">Your code: {profile?.referral_code}</p>
      </section>

      <section className="space-y-3">
        <div className="grid grid-cols-3 gap-2 rounded-full bg-muted p-1">
          {[1, 2, 3].map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLevel(l)}
              className={`min-h-[44px] rounded-full text-sm font-semibold ${
                level === l ? 'bg-brand-green text-brand-surface' : 'text-muted-foreground'
              }`}
            >
              L{l}
            </button>
          ))}
        </div>
        {shown.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            <Users className="h-8 w-8" />
            No members on this level yet.
          </div>
        )}
        {shown.map((m) => (
          <div key={m.member_id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div>
              <p className="font-semibold text-foreground">{m.display_name}</p>
              <p className="text-xs text-muted-foreground">Joined {fmtDate(m.joined_at)}</p>
            </div>
            <p className="text-right text-sm font-semibold text-foreground">{peso(m.invested)}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default TeamTab;
