import { Link } from 'react-router-dom';
import { TrendingUp, Coins, ExternalLink } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';

import { EmptyState, GlowCard, GradientButton, PageHeader, SectionTitle, SkeletonCard } from '@/components/ui-brand';

const API_BASE = '';

export default function InvestorExplore() {
  const { data: startups = [], isLoading } = useQuery({
    queryKey: ['startups-for-investor'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/startups`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  return (
    <div className="brand-page brand-stack">
      <PageHeader
        title="Explore Projects"
        description="Discover startups and projects to invest in or donate to. Web3 & crypto supported."
      />

      {isLoading ? (
        <SkeletonCard label="Loading projects…" />
      ) : (
        <div className="brand-grid empty:hidden">
          {startups.map((s: { id: number; name: string; description?: string; category?: string; stage?: string }) => (
            <GlowCard key={s.id} as="article" className="flex flex-col gap-4">
              {s.category && <span className="brand-label">{s.category}</span>}
              <SectionTitle>{s.name}</SectionTitle>
              <p className="brand-muted line-clamp-2 text-sm leading-relaxed">
                {s.description || 'No description'}
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-4">
                <GradientButton asChild size="sm">
                  <Link to={`/investor/fund?project=${s.id}&type=startup`}>
                    <Coins aria-hidden="true" /> Fund / Donate
                  </Link>
                </GradientButton>
                <Button asChild variant="outline" size="sm">
                  <Link to={`/startup/${s.id}`}>
                    <ExternalLink aria-hidden="true" /> View
                  </Link>
                </Button>
              </div>
            </GlowCard>
          ))}
        </div>
      )}

      {!isLoading && startups.length === 0 && (
        <GlowCard>
          <EmptyState
            icon={TrendingUp}
            title="No projects available to invest in yet."
            description="Check back later or explore the LaunchPad for builders."
          />
        </GlowCard>
      )}
    </div>
  );
}
