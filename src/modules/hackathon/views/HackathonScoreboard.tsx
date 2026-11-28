import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useHackathonStore } from '../services/hackathon-store';
import { Scoreboard } from '../components/Scoreboard';
import { AwardsPanel } from '../components/AwardsPanel';
import { ArrowLeft, Trophy } from 'lucide-react';
import { EmptyState, GlowCard, PageHeader, SkeletonCard } from '@/components/ui-brand';

/** Public scoreboard view for a hackathon (no manage actions). */
export function HackathonScoreboard() {
  const { id } = useParams<{ id: string }>();
  const { getHackathonById, loadHackathonById, getScoreboard, getAwards, isLoading } = useHackathonStore();

  useEffect(() => {
    if (id) loadHackathonById(id);
  }, [id, loadHackathonById]);

  const hackathon = id ? getHackathonById(id) : undefined;
  if (!id) {
    return (
      <div className="brand-page brand-backdrop brand-stack">
        <GlowCard>
          <EmptyState icon={Trophy} title="Invalid hackathon.">
            <Button asChild variant="outline"><Link to="/hackathons">Back to Hackathons</Link></Button>
          </EmptyState>
        </GlowCard>
      </div>
    );
  }
  if (isLoading && !hackathon) {
    return (
      <div className="brand-page brand-backdrop brand-stack">
        <SkeletonCard label="Loading scoreboard..." />
      </div>
    );
  }
  if (!hackathon) {
    return (
      <div className="brand-page brand-backdrop brand-stack">
        <GlowCard>
          <EmptyState icon={Trophy} title="Hackathon not found.">
            <Button asChild variant="outline"><Link to="/hackathons">Back to Hackathons</Link></Button>
          </EmptyState>
        </GlowCard>
      </div>
    );
  }

  const scoreboard = getScoreboard(hackathon.id);
  const awards = getAwards(hackathon.id);

  return (
    <div className="brand-page brand-backdrop brand-stack">
      <div>
        <Button asChild variant="ghost" size="sm" className="gap-2">
          <Link to={`/hackathon/${hackathon.id}`}>
            <ArrowLeft className="w-4 h-4" />
            Back to hackathon
          </Link>
        </Button>
      </div>
      <PageHeader title={<>{hackathon.name} – Scoreboard</>} description="Live rankings and awards." />
      <div className="brand-columns">
        <div>
          <Scoreboard
            hackathonId={hackathon.id}
            hackathonName={hackathon.name}
            scores={scoreboard}
          />
        </div>
        <div>
          <AwardsPanel hackathonId={hackathon.id} awards={awards} />
        </div>
      </div>
    </div>
  );
}
