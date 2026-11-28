import { GlowCard, SectionTitle } from '@/components/ui-brand';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, Star } from 'lucide-react';
import type { ProjectScoreSummary } from '../types';

interface ScoreboardProps {
  hackathonId: string;
  hackathonName: string;
  scores: ProjectScoreSummary[];
  showRank?: boolean;
}

function getRankBadge(rank: number) {
  if (rank === 1) return { icon: Trophy, label: '1st', className: 'bg-primary/10 text-primary border-primary/30' };
  if (rank === 2) return { icon: Medal, label: '2nd', className: 'bg-secondary text-secondary-foreground border-border' };
  if (rank === 3) return { icon: Award, label: '3rd', className: 'bg-accent/10 text-accent border-accent/30' };
  if (rank <= 10) return { icon: Star, label: `#${rank}`, className: 'bg-primary/10 text-primary border-primary/30' };
  return null;
}

export function Scoreboard({
  hackathonId,
  hackathonName,
  scores,
  showRank = true,
}: ScoreboardProps) {
  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-primary" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-muted-foreground" />;
    if (rank === 3) return <Award className="w-5 h-5 text-accent" />;
    return (
      <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
        {rank}
      </span>
    );
  };

  return (
    <GlowCard as="section">
      <header className="mb-5 space-y-2">
        <SectionTitle>
          <Trophy className="w-5 h-5 text-primary" />
          Scoreboard
        </SectionTitle>
        <p className="text-sm text-muted-foreground">
          Rankings based on judge scores. Updates as judges submit scores.
        </p>
      </header>
      <div>
        {scores.length === 0 ? (
          <p className="brand-inset text-muted-foreground text-center">No scores yet. Judges can submit scores during the judging phase.</p>
        ) : (
          <Table className="brand-table" aria-label={`${hackathonName} scoreboard`}>
            <TableHeader>
              <TableRow>
                {showRank && <TableHead className="w-12">Rank</TableHead>}
                <TableHead>Project</TableHead>
                <TableHead className="text-right">Avg score</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Votes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scores.map((row, index) => {
                const rank = row.rank ?? index + 1;
                const badge = getRankBadge(rank);
                const BadgeIcon = badge?.icon;
                return (
                  <TableRow key={row.projectId} className={rank <= 3 ? 'bg-muted/30' : ''}>
                    {showRank && (
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <span className={badge ? 'hidden 2xl:inline-flex' : 'inline-flex'}>{getRankIcon(rank)}</span>
                          {badge && (
                            <Badge variant="outline" className={`${badge.className} whitespace-nowrap px-1.5`}>
                              {BadgeIcon && <BadgeIcon className="w-3 h-3 mr-1" />}
                              {badge.label}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    )}
                    <TableCell className="font-medium">{row.projectName}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.averageScore}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.totalScore}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.scoreCount}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </GlowCard>
  );
}
