import { Wallet, Coins } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';

import { EmptyState, GlowCard, PageHeader, SkeletonCard } from '@/components/ui-brand';

const API_BASE = '';

export default function MyInvestments() {
  const { user, isAuthenticated } = useAuthStore();
  const { data: investments = [], isLoading } = useQuery({
    queryKey: ['my-investments', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const res = await fetch(`${API_BASE}/api/investor/my-investments?userId=${user.id}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!isAuthenticated && !!user?.id,
  });

  if (!isAuthenticated) {
    return (
      <div className="brand-page max-w-2xl">
        <GlowCard>
          <EmptyState icon={Wallet} title="Log in to see investments" description="Your investments and donations will appear here." />
        </GlowCard>
      </div>
    );
  }

  return (
    <div className="brand-page brand-stack">
      <PageHeader title="My Investments" description="Track your investments and donations to projects." />
      {isLoading ? (
        <SkeletonCard label="Loading investments…" />
      ) : investments.length === 0 ? (
        <GlowCard>
          <EmptyState icon={Coins} title="No investments yet." description="Explore projects and fund them from the Investor menu." />
        </GlowCard>
      ) : (
        <GlowCard>
          <table aria-label="My investments" className="brand-table table-fixed text-left text-sm">
            <thead>
              <tr className="border-b">
                <th scope="col" className="w-2/5">Amount</th>
                <th scope="col">Date</th>
                <th scope="col" className="text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {investments.map((inv: { id: number; amount: string; currency: string; status: string; created_at: string; project_wallet_id?: number }) => (
                <tr key={inv.id}>
                  <td className="font-semibold">{inv.amount} <span className="brand-muted font-mono text-xs">{inv.currency}</span></td>
                  <td className="brand-muted">{new Date(inv.created_at).toLocaleDateString()}</td>
                  <td className="text-right">
                    <span className={`inline-block max-w-full rounded-full px-2 py-1 text-xs font-medium ${
                      inv.status === 'confirmed' ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlowCard>
      )}
    </div>
  );
}
