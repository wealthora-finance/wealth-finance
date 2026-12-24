import React, { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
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

const TeamTab = () => {
  const { profile } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [level, setLevel] = useState(1);
  const profileId = profile?.id;

  useEffect(() => {
    if (!supabase || !profileId) return;
    supabase.rpc('my_team').then(({ data }) => setMembers((data as Member[]) ?? []));
  }, [profileId]);

  const shown = members.filter((m) => m.lvl === level);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">My team</h2>
        <p className="text-sm text-muted-foreground">Referral rewards are paused.</p>
      </div>

      <section className="rounded-2xl bg-brand-green p-5 text-brand-surface">
        <p className="text-xs uppercase tracking-wide opacity-80">Total members</p>
        <p className="text-4xl font-bold">{members.length}</p>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <p className="font-semibold text-foreground">Invitations are paused</p>
        <p className="text-sm text-muted-foreground">
          New accounts and referral rewards are unavailable while production readiness is completed.
        </p>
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
