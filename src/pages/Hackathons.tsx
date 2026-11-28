import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, GlowCard, GradientButton, PageHeader, SectionTitle, SkeletonCard } from '@/components/ui-brand';
import { EventArtwork } from '@/modules/hackathon/components/EventArtwork';
import {
  Trophy,
  ArrowRight,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHackathonStore } from '@/modules/hackathon';
import { useAuthStore } from '@/store/auth-store';
import { format, differenceInDays, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

type HackathonDisplay = {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  sponsors: { name: string; tier: string }[];
  winners: { projectName: string; rank: number; projectId?: string }[];
  participants: number;
  status: string;
  image?: string;
  totalPrize?: string;
  techStack?: string[];
  level?: string;
  eventType?: 'online' | 'hybrid';
  recommended?: boolean;
};

function statusLabel(status: string): string {
  switch (status) {
    case 'completed':
      return 'Ended';
    case 'active':
      return 'Live';
    case 'upcoming':
    case 'draft':
      return 'Upcoming';
    case 'judging':
      return 'Voting';
    default:
      return status;
  }
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-muted text-muted-foreground';
    case 'active':
      return 'bg-success/15 text-success';
    case 'upcoming':
    case 'draft':
      return 'bg-primary/15 text-primary';
    case 'judging':
      return 'bg-accent/15 text-accent';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

function getCountdownOrWinner(h: HackathonDisplay): { label: string; sub?: string } {
  if (h.status === 'completed' && h.winners.length > 0) {
    return { label: 'Winner', sub: 'Announced' };
  }
  if (h.status === 'judging') {
    const end = parseISO(h.endDate);
    const days = differenceInDays(end, new Date());
    return { label: 'Voting Close', sub: days > 0 ? `${days} days left` : 'Closing soon' };
  }
  if (h.status === 'active') {
    const end = parseISO(h.endDate);
    const days = differenceInDays(end, new Date());
    return { label: 'Registration Close', sub: days > 0 ? `${days} days left` : 'Closing soon' };
  }
  if (h.status === 'upcoming' || h.status === 'draft') {
    const start = parseISO(h.startDate);
    const days = differenceInDays(start, new Date());
    return { label: 'Un Open Close', sub: days > 0 ? `${days} days left` : 'Starting soon' };
  }
  return { label: '', sub: '' };
}

export default function Hackathons() {
  const { getHackathons, loadHackathons, isLoading, error } = useHackathonStore();
  const { isAuthenticated } = useAuthStore();
  const raw = getHackathons();
  const hackathons = raw as HackathonDisplay[];

  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterEventType, setFilterEventType] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'prize' | 'participants'>('date');
  const [highlightIndex, setHighlightIndex] = useState(0);

  useEffect(() => {
    loadHackathons();
  }, [loadHackathons]);

  const filtered = useMemo(() => {
    let list = [...hackathons];
    if (filterStatus) {
      list = list.filter((h) => h.status === filterStatus);
    }
    if (filterEventType) {
      list = list.filter((h) => h.eventType === filterEventType);
    }
    if (sortBy === 'date') {
      list.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
    } else if (sortBy === 'prize') {
      list.sort((a, b) => {
        const pa = parseInt((a.totalPrize || '0').replace(/\D/g, ''), 10) || 0;
        const pb = parseInt((b.totalPrize || '0').replace(/\D/g, ''), 10) || 0;
        return pb - pa;
      });
    } else {
      list.sort((a, b) => (b.participants || 0) - (a.participants || 0));
    }
    return list;
  }, [hackathons, filterStatus, filterEventType, sortBy]);

  const pastHackathons = useMemo(
    () => filtered.filter((h) => h.status === 'completed'),
    [filtered]
  );
  const liveAndUpcoming = useMemo(
    () => filtered.filter((h) => h.status !== 'completed'),
    [filtered]
  );
  const highlightList = useMemo(
    () => filtered.filter((h) => h.status === 'active' || h.status === 'upcoming'),
    [filtered]
  );
  const currentHighlight = highlightList[highlightIndex % Math.max(1, highlightList.length)];

  const hasFilters = filterStatus !== null || filterEventType !== null;
  const clearFilters = () => {
    setFilterStatus(null);
    setFilterEventType(null);
  };

  return (
    <div className="brand-page brand-backdrop brand-stack">
      {error && <p role="alert" className="brand-error">{error}</p>}
      {isLoading && hackathons.length === 0 ? (
        <SkeletonCard label="Loading hackathons..." />
      ) : (
        <>
          <PageHeader
            title="Explore Hackathons"
            description="Welcome to your hackathon dashboard! Manage projects, invite teammates, and track your hackathon journey with ease—all in one place."
          />

          <GlowCard as="section" className="brand-toolbar">
            <div className="flex items-start gap-4">
              <span className="brand-icon"><Trophy size={22} /></span>
              <div>
                <SectionTitle>Host a Hackathon</SectionTitle>
                <p className="brand-copy">Create your own hackathon, set prizes, invite judges, and run a full event—all in one place.</p>
              </div>
            </div>
            {isAuthenticated ? (
              <GradientButton asChild>
                <Link to="/hackathon/create"><Plus size={16} />Create hackathon</Link>
              </GradientButton>
            ) : (
              <Button asChild variant="outline"><Link to="/login">Sign in to host</Link></Button>
            )}
          </GlowCard>

          <GlowCard className="space-y-4">
            <SectionTitle>Project Highlight</SectionTitle>
            <div className="flex flex-wrap items-center gap-2">
              <span className="brand-label">All Hackathon</span>
              <span className="text-xs text-muted-foreground">Total Prize</span>
              <span className="text-xs text-muted-foreground">Ecosystem</span>
              <button
                type="button"
                onClick={() => setFilterStatus(filterStatus === 'active' ? null : 'active')}
                aria-pressed={filterStatus === 'active'}
                className="brand-choice"
              >
                Live
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus(filterStatus === 'upcoming' ? null : 'upcoming')}
                aria-pressed={filterStatus === 'upcoming'}
                className="brand-choice"
              >
                Upcoming
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus(filterStatus === 'completed' ? null : 'completed')}
                aria-pressed={filterStatus === 'completed'}
                className="brand-choice"
              >
                Ended
              </button>
              <span className="text-xs text-muted-foreground ml-2">Tech Stack</span>
              <span className="text-xs text-muted-foreground">Status</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'prize' | 'participants')}
                aria-label="Sort hackathons"
                className="brand-choice"
              >
                <option value="date">Sort By Date</option>
                <option value="prize">Sort By Prize</option>
                <option value="participants">Sort By Participants</option>
              </select>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-2 px-2 py-1 rounded-md text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Clear all
              </button>
              )}
            </div>
          </GlowCard>

          {/* Past Hackathon */}
          {pastHackathons.length > 0 && (
            <section>
              <div className="brand-toolbar mb-4">
                <SectionTitle>Past Hackathon</SectionTitle>
                <Link
                  to="/hackathons?view=past"
                  className="brand-link text-sm"
                >
                  View more
                </Link>
              </div>
              <div className="brand-grid">
                {pastHackathons.slice(0, 6).map((hackathon) => (
                  <HackathonCard key={hackathon.id} hackathon={hackathon} />
                ))}
              </div>
            </section>
          )}

          {/* All Hackathon (Live + Upcoming) */}
          <section>
            <SectionTitle className="mb-4">All Hackathon</SectionTitle>
            <div className="brand-grid">
              {liveAndUpcoming.map((hackathon) => (
                <HackathonCard key={hackathon.id} hackathon={hackathon} />
              ))}
              {filtered.length === 0 && (
                <GlowCard className="col-span-full">
                  <EmptyState icon={Trophy} title="No hackathons match your filters." />
                </GlowCard>
              )}
            </div>
          </section>

          {/* Hackathons Highlight – carousel */}
          {highlightList.length > 0 && (
            <section>
              <SectionTitle className="mb-4">
                <Sparkles className="w-5 h-5 text-primary" />
                Hackathons Highlight
              </SectionTitle>
              <div className="brand-glass brand-glow overflow-hidden">
                <div
                  className="flex transition-transform duration-300 ease-out"
                  style={{
                    width: `${highlightList.length * 100}%`,
                    transform: `translateX(-${(highlightIndex / highlightList.length) * 100}%)`,
                  }}
                >
                  {highlightList.map((h) => (
                    <div
                      key={h.id}
                      className="flex flex-col md:flex-row shrink-0"
                      style={{ width: `${100 / highlightList.length}%` }}
                    >
                      <div className="relative md:w-2/5">
                        <EventArtwork image={h.image} className="h-40 md:h-full md:min-h-52">
                          <Trophy size={42} />
                        </EventArtwork>
                        <div className="absolute top-3 left-3 rounded-full bg-background">
                          <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', statusBadgeClass(h.status))}>
                            {statusLabel(h.status)}
                          </span>
                        </div>
                      </div>
                      <div className="min-w-0 md:flex-1 p-5 md:p-7 flex flex-col justify-center">
                        <SectionTitle as="h3" className="mb-2">{h.name}</SectionTitle>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {h.description}
                        </p>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-4">
                          {h.totalPrize && (
                            <span>Total Prize {h.totalPrize}</span>
                          )}
                          <span className="uppercase">{h.eventType || 'Online'}</span>
                          <span>{h.participants}+ participants</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <GradientButton asChild>
                            <Link to={`/hackathon/${h.id}`}>
                              {h.status === 'active' || h.status === 'upcoming' ? 'Start Register' : 'View'}
                            </Link>
                          </GradientButton>
                          <Link
                            to={`/hackathon/${h.id}`}
                            className="brand-link text-sm"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {highlightList.length > 1 && (
                  <div className="flex items-center justify-center gap-3 border-t p-3">
                    <button
                      type="button"
                      onClick={() => setHighlightIndex((i) => (i - 1 + highlightList.length) % highlightList.length)}
                      className="brand-choice flex items-center justify-center"
                      aria-label="Previous"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHighlightIndex((i) => (i + 1) % highlightList.length)}
                      className="brand-choice flex items-center justify-center"
                      aria-label="Next"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {highlightList.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setHighlightIndex(i)}
                          className="grid h-7 w-7 place-items-center rounded-full"
                          aria-label={`Slide ${i + 1}`}
                          aria-pressed={i === highlightIndex}
                        >
                          <span className={cn('h-2 w-2 rounded-full', i === highlightIndex ? 'bg-primary' : 'bg-muted-foreground')} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

interface HackathonCardProps {
  hackathon: HackathonDisplay;
}

function HackathonCard({ hackathon }: HackathonCardProps) {
  const countdown = getCountdownOrWinner(hackathon);
  return (
    <Link to={`/hackathon/${hackathon.id}`} className="brand-card-link group">
      <div className="brand-glass brand-glow overflow-hidden h-full flex flex-col">
        <div className="relative">
          <EventArtwork image={hackathon.image} className="h-32">
            <Trophy size={32} />
          </EventArtwork>
          <div className="absolute top-2 left-2 flex flex-wrap gap-1 rounded-lg bg-background p-0.5">
            <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', statusBadgeClass(hackathon.status))}>
              {statusLabel(hackathon.status)}
            </span>
            {hackathon.recommended && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary">
                RECOMMEND
              </span>
            )}
          </div>
        </div>
        <div className="p-4 flex flex-col flex-1">
          <SectionTitle as="h3" className="mb-2">{hackathon.name}</SectionTitle>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{hackathon.description}</p>
          {countdown.label && (
            <div className="text-xs text-muted-foreground mb-2">
              {countdown.label}
              {countdown.sub && <span className="block text-foreground/80">{countdown.sub}</span>}
            </div>
          )}
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mb-3">
            <span>Tech Stack {hackathon.techStack?.join(', ') || 'All'}</span>
            <span>Level {hackathon.level || '-'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-auto">
            <span>Total Prize {hackathon.totalPrize || 'TBA'}</span>
            <span className="uppercase">{hackathon.eventType || 'Online'}</span>
            <span>{hackathon.participants}+ participants</span>
          </div>
          <div className="brand-link mt-4 flex items-center justify-between border-t pt-3 text-sm group-hover:underline">
            View Details
            <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </div>
      </div>
    </Link>
  );
}
