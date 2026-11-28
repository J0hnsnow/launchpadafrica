import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { GlowCard, GradientButton, PageHeader, SectionTitle } from '@/components/ui-brand';
import { EventArtwork } from '@/modules/hackathon/components/EventArtwork';
import {
  ArrowLeft,
  Trophy,
  Calendar,
  MapPin,
  Users,
  Rocket,
  ExternalLink,
  Award,
  Settings,
  BarChart3,
  Bookmark,
  ChevronRight,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHackathonStore } from '@/modules/hackathon';
import { useAppStore } from '@/store/app-store';
import { useAuthStore } from '@/store/auth-store';
import { format, formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

type TabId = 'details' | 'team' | 'prizes' | 'projects';

export default function HackathonDetail() {
  const { id } = useParams<{ id: string }>();
  const { getHackathonById: getHackathonFromModule, loadHackathonById, loadHackathons, getHackathons } = useHackathonStore();
  const { getHackathonById: getHackathonFromApp, projects } = useAppStore();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabId>('details');

  useEffect(() => {
    loadHackathons();
  }, [loadHackathons]);
  useEffect(() => {
    if (id) loadHackathonById(id);
  }, [id, loadHackathonById]);

  const hackathonFromModule = getHackathonFromModule(id || '');
  const hackathonFromApp = getHackathonFromApp(id || '');
  const hackathon = hackathonFromModule ?? hackathonFromApp;
  const allHackathons = getHackathons();
  const carouselList = allHackathons.length
    ? allHackathons.slice(0, 5)
    : hackathon
      ? [hackathon]
      : [];

  if (!hackathon) {
    return <Navigate to="/hackathons" replace />;
  }

  const isHost = user?.id === (hackathon as { hostId?: string }).hostId;
  const managed = hackathon as {
    hostId?: string;
    judges?: { id: string; name: string; avatar?: string }[];
    participantList?: { id: string; projectName?: string; projectId?: string }[];
  };
  const winnerProjects = hackathon.winners
    .map((w) => projects.find((p) => p.id === w.projectId))
    .filter(Boolean);
  const endDate = new Date(hackathon.endDate);
  const isPast = endDate < new Date();
  const eventLabel = isPast
    ? `Ended ${formatDistanceToNow(endDate, { addSuffix: true })}`
    : `${format(new Date(hackathon.startDate), 'MMM d')} – ${format(endDate, 'MMM d, yyyy')}`;
  const tags = [
    hackathon.status === 'active' ? 'Live' : hackathon.status === 'upcoming' || hackathon.status === 'draft' ? 'Upcoming' : hackathon.status === 'judging' ? 'Voting' : 'Ended',
    hackathon.location,
    ...(hackathon.techStack || []),
    (hackathon as { eventType?: string }).eventType === 'online' ? 'Online' : (hackathon as { eventType?: string }).eventType === 'hybrid' ? 'Hybrid' : null,
  ].filter(Boolean) as string[];

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: 'details', label: 'Details' },
    { id: 'team', label: 'Team', count: (managed.judges?.length ?? 0) + (managed.hostId ? 1 : 0) },
    { id: 'prizes', label: 'Prizes', count: hackathon.winners.length || hackathon.sponsors.length },
    { id: 'projects', label: 'Projects', count: managed.participantList?.length ?? hackathon.participants },
  ];

  return (
    <div className="brand-page brand-backdrop brand-stack">
      <nav aria-label="Hackathon navigation" className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link to="/hackathons"><ArrowLeft size={16} />Back</Link>
        </Button>
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto p-1">
          {carouselList.map((h) => (
            <Link
              key={h.id}
              to={`/hackathon/${h.id}`}
              className={cn('shrink-0 rounded-full border-2', h.id === hackathon.id ? 'border-primary' : 'border-border')}
              aria-current={h.id === hackathon.id ? 'page' : undefined}
              aria-label={h.name}
              title={h.name}
            >
              <EventArtwork image={(h as { image?: string }).image} className="h-10 w-10 rounded-full text-xs font-bold">
                {h.name.slice(0, 2).toUpperCase()}
              </EventArtwork>
            </Link>
          ))}
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to={`/hackathon/${hackathon.id}/scoreboard`}>Open<ExternalLink size={16} /></Link>
        </Button>
      </nav>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <GlowCard className="space-y-6">
          <div>
            <EventArtwork image={(hackathon as { image?: string }).image} className="mb-4 h-16 w-16 rounded-xl border text-xl font-semibold">
              {hackathon.name.slice(0, 2).toUpperCase()}
            </EventArtwork>
            <p className="brand-label mb-2">{eventLabel}</p>
            <PageHeader title={hackathon.name} description={hackathon.description} />
            <div className="my-5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border px-3 py-1 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" className="gap-2" asChild>
                <span>
                  <Bookmark className="w-4 h-4" />
                  Bookmark
                </span>
              </Button>
              {(hackathon.status === 'active' || hackathon.status === 'upcoming' || hackathon.status === 'judging') && (
                <GradientButton asChild size="sm">
                  <Link to={`/hackathon/${hackathon.id}/submit`}>Submit project</Link>
                </GradientButton>
              )}
              <Button asChild size="sm" variant="outline" className="gap-2">
                <Link to={`/hackathon/${hackathon.id}/scoreboard`}>
                  <BarChart3 className="w-4 h-4" />
                  Scoreboard
                </Link>
              </Button>
              {isHost && (
                <Button asChild size="sm" variant="outline" className="gap-2">
                  <Link to={`/hackathon/${hackathon.id}/manage`}>
                    <Settings className="w-4 h-4" />
                    Manage
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Host / Organizer */}
          <div className="pt-4 border-t border-border">
            <h2 className="brand-label mb-2">
              Organizer
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('team')}
              className="brand-choice flex w-full items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium">
                {hackathon.name.slice(0, 1).toUpperCase()}
              </div>
              <span className="text-sm font-medium">Team info</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
            </button>
          </div>

          {/* External links placeholder – if hackathon had url/discord etc. */}
          <div className="flex items-center gap-3 text-sm text-muted-foreground pt-2">
            <span className="flex items-center gap-1.5">
              <Globe className="w-4 h-4" />
              <span>{hackathon.location}</span>
            </span>
          </div>
        </GlowCard>

        <GlowCard className="min-w-0">
          <div className="mb-5 flex flex-wrap gap-2 border-b pb-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={activeTab === tab.id}
                className="brand-choice inline-flex items-center gap-1.5"
              >
                {tab.label}
                {tab.count != null && tab.count > 0 && (
                  <span className="text-muted-foreground">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
          <div className="min-h-64">
            {activeTab === 'details' && (
              <div className="space-y-6">
                <SectionTitle>
                  <Trophy className="w-5 h-5 text-primary" />
                  Overview
                </SectionTitle>
                <div className="grid gap-3 min-[640px]:grid-cols-3">
                  <div className="brand-inset text-center">
                    <Calendar className="w-6 h-6 mx-auto text-primary mb-2" />
                    <div className="font-medium text-sm">
                      {format(new Date(hackathon.startDate), 'MMM d')} – {format(new Date(hackathon.endDate), 'd, yyyy')}
                    </div>
                    <div className="text-xs text-muted-foreground">Event Dates</div>
                  </div>
                  <div className="brand-inset text-center">
                    <MapPin className="w-6 h-6 mx-auto text-primary mb-2" />
                    <div className="font-medium text-sm">{hackathon.location}</div>
                    <div className="text-xs text-muted-foreground">Location</div>
                  </div>
                  <div className="brand-inset text-center">
                    <Users className="w-6 h-6 mx-auto text-primary mb-2" />
                    <div className="font-medium text-sm">{hackathon.participants ?? 'TBA'}</div>
                    <div className="text-xs text-muted-foreground">Participants</div>
                  </div>
                </div>
                {hackathon.sponsors.length > 0 && (
                  <>
                    <SectionTitle as="h3">Sponsors</SectionTitle>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {hackathon.sponsors.map((sponsor, i) => (
                        <div
                          key={i}
                          className={cn(
                            'p-3 rounded-xl border',
                            sponsor.tier === 'platinum' && 'border-primary bg-primary/5',
                            sponsor.tier === 'gold' && 'border-accent/50 bg-accent/5',
                            (sponsor.tier === 'silver' || sponsor.tier === 'bronze') && 'border-border'
                          )}
                        >
                          <div className="font-medium text-sm">{sponsor.name}</div>
                          <div className="text-xs text-muted-foreground capitalize">{sponsor.tier}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'team' && (
              <div className="space-y-4">
                <SectionTitle>
                  <Users className="w-5 h-5 text-primary" />
                  Team & Judges
                </SectionTitle>
                <p className="text-sm text-muted-foreground">
                  Organizer and judges for this hackathon.
                </p>
                {managed.hostId && (
                  <div className="brand-inset flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium">
                      H
                    </div>
                    <div>
                      <div className="font-medium">Host</div>
                      <div className="text-xs text-muted-foreground">Organizer</div>
                    </div>
                  </div>
                )}
                {(managed.judges?.length ?? 0) > 0 &&
                  managed.judges!.map((j) => (
                    <div key={j.id} className="brand-inset flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent font-medium">
                        {j.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="font-medium">{j.name}</div>
                    </div>
                  ))}
                {!managed.hostId && !managed.judges?.length && (
                  <p className="text-sm text-muted-foreground">No team info available.</p>
                )}
              </div>
            )}

            {activeTab === 'prizes' && (
              <div className="space-y-4">
                <SectionTitle>
                  <Award className="w-5 h-5 text-primary" />
                  Prizes & Winners
                </SectionTitle>
                {hackathon.winners.length > 0 ? (
                  <div className="space-y-3">
                    {hackathon.winners.map((winner, index) => {
                      const project = projects.find((p) => p.id === winner.projectId);
                      return (
                        <div
                          key={index}
                          className="brand-inset flex flex-wrap items-center gap-3"
                        >
                          <div
                            className={cn(
                              'w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold',
                              winner.rank === 1 && 'bg-primary/15 text-primary',
                              winner.rank === 2 && 'bg-secondary text-secondary-foreground',
                              winner.rank >= 3 && 'bg-accent/15 text-accent'
                            )}
                          >
                            #{winner.rank}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold">{winner.projectName}</div>
                            <div className="text-sm text-muted-foreground">{winner.prize}</div>
                          </div>
                          {project && (
                            <Button asChild variant="ghost" size="sm" className="gap-2">
                              <Link to={`/project/${project.id}`}>
                                {winner.advancedToLaunchPad && (
                                  <span className="text-xs text-primary">On Launch Pad</span>
                                )}
                                <ExternalLink className="w-4 h-4" />
                              </Link>
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No winners announced yet.
                    {(hackathon as { totalPrize?: string }).totalPrize && (
                      <span className="block mt-2">
                        Total prize pool: {(hackathon as { totalPrize?: string }).totalPrize}
                      </span>
                    )}
                  </p>
                )}
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-4">
                <SectionTitle>
                  <Rocket className="w-5 h-5 text-primary" />
                  Projects
                </SectionTitle>
                {managed.participantList && managed.participantList.length > 0 ? (
                  <div className="space-y-3">
                    {managed.participantList.map((p) => (
                      <div
                        key={p.id}
                        className="brand-inset flex flex-wrap items-center gap-3"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium">
                          {(p.projectName || 'P').slice(0, 1).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{p.projectName || 'Project'}</div>
                        </div>
                        {p.projectId && (
                          <Button asChild variant="ghost" size="sm" className="gap-2">
                            <Link to={`/project/${p.projectId}`}>
                              View <ExternalLink className="w-4 h-4" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {hackathon.participants
                      ? `${hackathon.participants} participants. Project list may load from the server.`
                      : 'No projects submitted yet.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </GlowCard>
      </div>
    </div>
  );
}
