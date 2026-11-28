import { GlowCard, SectionTitle } from '@/components/ui-brand';
import { Badge } from '@/components/ui/badge';
import { Trophy, Award } from 'lucide-react';
import type { HackathonAward } from '../types';

interface AwardsPanelProps {
  hackathonId: string;
  awards: HackathonAward[];
  isHost?: boolean;
  onAssignWinner?: (awardId: string, projectId: string, projectName: string) => void;
}

export function AwardsPanel({
  hackathonId,
  awards,
  isHost = false,
  onAssignWinner,
}: AwardsPanelProps) {
  if (awards.length === 0) {
    return (
      <GlowCard as="section">
        <header className="mb-5 space-y-2">
          <SectionTitle>
            <Award className="w-5 h-5 text-primary" />
            Awards
          </SectionTitle>
        </header>
        <div>
          <p className="text-muted-foreground text-sm">No awards configured for this hackathon.</p>
        </div>
      </GlowCard>
    );
  }

  return (
    <GlowCard as="section">
      <header className="mb-5 space-y-2">
        <SectionTitle>
          <Trophy className="w-5 h-5 text-primary" />
          Awards & Prizes
        </SectionTitle>
        <p className="text-sm text-muted-foreground">
          Winners can be assigned after judging. Prizes are displayed to participants.
        </p>
      </header>
      <div>
        <ul className="space-y-4">
          {awards
            .sort((a, b) => a.rank - b.rank)
            .map((award) => (
              <li
                key={award.id}
                className={`brand-inset flex items-center gap-3 ${
                  award.projectId
                    ? 'border-primary/30 bg-primary/5'
                    : 'border-border bg-muted/30'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 ${
                    award.rank === 1
                      ? 'bg-primary/15 text-primary'
                      : award.rank === 2
                        ? 'bg-secondary text-secondary-foreground'
                        : award.rank === 3
                          ? 'bg-accent/15 text-accent'
                          : 'bg-muted text-muted-foreground'
                  }`}
                >
                  #{award.rank}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold">{award.name}</div>
                  <div className="text-sm text-muted-foreground">{award.prize}</div>
                  {award.projectName && (
                    <Badge variant="secondary" className="mt-2">
                      Winner: {award.projectName}
                    </Badge>
                  )}
                </div>
              </li>
            ))}
        </ul>
      </div>
    </GlowCard>
  );
}
