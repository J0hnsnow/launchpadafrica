import { Wallet, Copy } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import { EmptyState, GlowCard, PageHeader, SectionTitle, SkeletonCard } from '@/components/ui-brand';

const API_BASE = '';

export default function ProjectWallets() {
  const { data: wallets = [], isLoading } = useQuery({
    queryKey: ['project-wallets'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/investor/project-wallets`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  const copyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
  };

  return (
    <div className="brand-page brand-stack">
      <PageHeader
        title="Project Wallets"
        description="Wallets where project funds are deposited. Investors and donors send crypto here."
      />
      {isLoading ? (
        <SkeletonCard label="Loading wallets…" />
      ) : wallets.length === 0 ? (
        <GlowCard>
          <EmptyState icon={Wallet} title="No project wallets yet." description="Wallets are created when projects are set up for funding." />
        </GlowCard>
      ) : (
        <div className="brand-pairs">
          {wallets.map((w: { id: number; entity_type: string; entity_id: string; wallet_address: string; network: string }) => (
            <GlowCard key={w.id} as="article" className="flex flex-col gap-4">
              <div className="brand-toolbar">
                <SectionTitle>{w.entity_type} #{w.entity_id}</SectionTitle>
                <span className="brand-label">{w.network}</span>
              </div>
              <div className="brand-inset mt-auto flex items-center gap-2">
                <code className="min-w-0 flex-1 break-all text-sm leading-relaxed">{w.wallet_address}</code>
                <button
                  type="button"
                  onClick={() => copyAddress(w.wallet_address)}
                  className="brand-choice brand-focus grid h-11 w-11 shrink-0 place-content-center"
                  title="Copy"
                  aria-label={`Copy wallet address for ${w.entity_type} #${w.entity_id}`}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </GlowCard>
          ))}
        </div>
      )}
    </div>
  );
}
