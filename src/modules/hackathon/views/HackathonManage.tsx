import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { EmptyState, GlowCard, GradientButton, PageHeader, SectionTitle, SkeletonCard, StatTile } from '@/components/ui-brand';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Users,
  UserCheck,
  Trophy,
  LayoutDashboard,
  Mail,
  Award,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import { useHackathonStore } from '../services/hackathon-store';
import { useAuthStore } from '@/store/auth-store';
import { InviteParticipants } from '../components/InviteParticipants';
import { Scoreboard } from '../components/Scoreboard';
import { AwardsPanel } from '../components/AwardsPanel';
import { JudgeScoreForm } from '../components/JudgeScoreForm';
import { format } from 'date-fns';

export function HackathonManage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const {
    getHackathonById,
    loadHackathonById,
    getInvitations,
    getParticipants,
    getJudges,
    getAwards,
    getCriteria,
    getScoreboard,
    getScoresByHackathon,
    invite,
    addJudge,
    submitScore,
    finalizeWinners,
    isLoading,
    error,
  } = useHackathonStore();

  useEffect(() => {
    if (id) loadHackathonById(id);
  }, [id, loadHackathonById]);

  const hackathon = id ? getHackathonById(id) : undefined;
  const [inviteLoading, setInviteLoading] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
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
        <SkeletonCard label="Loading hackathon..." />
      </div>
    );
  }
  if (!hackathon) {
    return (
      <div className="brand-page brand-backdrop brand-stack">
        {error && <p role="alert" className="brand-error">{error}</p>}
        <GlowCard>
          <EmptyState icon={Trophy} title="Hackathon not found.">
            <Button asChild variant="outline"><Link to="/hackathons">Back to Hackathons</Link></Button>
          </EmptyState>
        </GlowCard>
      </div>
    );
  }

  const invitations = getInvitations(hackathon.id);
  const participants = getParticipants(hackathon.id);
  const judges = getJudges(hackathon.id);
  const awards = getAwards(hackathon.id);
  const criteria = getCriteria(hackathon.id);
  const scoreboardData = getScoreboard(hackathon.id);
  const allScores = getScoresByHackathon(hackathon.id);
  const isHost = user?.id === hackathon.hostId;
  const currentJudge = judges.find((j) => j.userId === user?.id);
  const judgeScores = currentJudge
    ? allScores
        .filter((s) => s.judgeId === currentJudge.id)
        .map((s) => ({ projectId: s.projectId, criterionId: s.criterionId, score: s.score }))
    : [];

  const handleFinalizeWinners = async () => {
    if (!id) return;
    setFinalizing(true);
    try {
      await finalizeWinners(id);
      if (id) loadHackathonById(id);
    } finally {
      setFinalizing(false);
    }
  };
  const handleInvite = async (email: string, role: 'participant' | 'judge') => {
    setInviteLoading(true);
    try {
      await invite({
        hackathonId: hackathon.id,
        email,
        role,
        invitedBy: user?.id ?? '',
      });
    } finally {
      setInviteLoading(false);
    }
  };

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

      <div>
        <div className="brand-toolbar">
          <PageHeader title={hackathon.name} description={hackathon.description} />
          <Badge variant={hackathon.status === 'active' ? 'default' : 'secondary'}>{hackathon.status}</Badge>
        </div>
        <p className="brand-label mt-4">
          {format(new Date(hackathon.startDate), 'MMM d')} – {format(new Date(hackathon.endDate), 'MMM d, yyyy')} · {hackathon.location}
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList aria-label="Hackathon management" className="brand-tabs brand-tabs-flow">
          <TabsTrigger value="overview" className="gap-2">
            <LayoutDashboard className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="participants" className="gap-2">
            <Users className="w-4 h-4" />
            Participants ({participants.length})
          </TabsTrigger>
          <TabsTrigger value="invite" className="gap-2">
            <Mail className="w-4 h-4" />
            Invite
          </TabsTrigger>
          <TabsTrigger value="judges" className="gap-2">
            <UserCheck className="w-4 h-4" />
            Judges ({judges.length})
          </TabsTrigger>
          <TabsTrigger value="awards" className="gap-2">
            <Award className="w-4 h-4" />
            Awards
          </TabsTrigger>
          <TabsTrigger value="scoreboard" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Scoreboard
          </TabsTrigger>
          {currentJudge && (
            <TabsTrigger value="judge" className="gap-2">
              Submit scores
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="overview">
          <div className="brand-columns">
            <section>
              <SectionTitle className="mb-4">Quick stats</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                <StatTile icon={Users} label="Participants" value={participants.length} />
                <StatTile icon={UserCheck} label="Judges" value={judges.length} />
                <StatTile icon={Award} label="Awards" value={awards.length} />
                <StatTile icon={Mail} label="Invitations" value={invitations.length} />
              </div>
            </section>
            <AwardsPanel hackathonId={hackathon.id} awards={awards} isHost={isHost} />
          </div>
        </TabsContent>

        <TabsContent value="participants">
          <GlowCard as="section">
            <header className="mb-5 space-y-2">
              <SectionTitle>Participants</SectionTitle>
              <p className="text-sm text-muted-foreground">Teams and projects registered for this hackathon.</p>
            </header>
            <div>
              {participants.length === 0 ? (
                <p className="text-muted-foreground text-sm">No participants yet. Use the Invite tab to send invites.</p>
              ) : (
                <ul className="space-y-2">
                  {participants.map((p) => (
                    <li
                      key={p.id}
                      className="brand-toolbar brand-inset text-sm"
                    >
                      <span className="font-medium">{p.projectName ?? p.teamName ?? 'Team'}</span>
                      <Badge variant={p.status === 'submitted' ? 'default' : 'secondary'}>{p.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </GlowCard>
        </TabsContent>

        <TabsContent value="invite">
          <InviteParticipants
            hackathonId={hackathon.id}
            hackathonName={hackathon.name}
            invitations={invitations}
            onInvite={handleInvite}
            isHost={isHost}
          />
        </TabsContent>

        <TabsContent value="judges">
          <GlowCard as="section">
            <header className="mb-5 space-y-2">
              <SectionTitle>Judges</SectionTitle>
              <p className="text-sm text-muted-foreground">People who can score projects. Invite them from the Invite tab with role &quot;Judge&quot;.</p>
            </header>
            <div>
              {judges.length === 0 ? (
                <p className="text-muted-foreground text-sm">No judges yet.</p>
              ) : (
                <ul className="space-y-2">
                  {judges.map((j) => (
                    <li key={j.id} className="brand-toolbar brand-inset text-sm">
                      <span>{j.name}</span>
                      <span className="text-muted-foreground text-xs">{j.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </GlowCard>
        </TabsContent>

        <TabsContent value="awards">
          <AwardsPanel hackathonId={hackathon.id} awards={awards} isHost={isHost} />
        </TabsContent>

        <TabsContent value="scoreboard">
          {isHost && (hackathon.status === 'judging' || hackathon.status === 'active') && scoreboardData.length > 0 && (
            <GlowCard as="section" className="mb-6">
              <header className="mb-5 space-y-2">
                <SectionTitle>
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  Automated judging complete
                </SectionTitle>
                <p className="text-sm text-muted-foreground">
                  Finalize winners from the current scoreboard. Top projects will be assigned to awards by rank. This will mark the hackathon as completed.
                </p>
              </header>
              <div>
                <GradientButton
                  onClick={handleFinalizeWinners}
                  disabled={finalizing || scoreboardData.length === 0}
                  className="gap-2"
                >
                  {finalizing ? 'Finalizing…' : 'Finalize winners'}
                </GradientButton>
              </div>
            </GlowCard>
          )}
          <Scoreboard
            hackathonId={hackathon.id}
            hackathonName={hackathon.name}
            scores={scoreboardData}
          />
        </TabsContent>

        {currentJudge && (
          <TabsContent value="judge">
            <JudgeScoreForm
              hackathonId={hackathon.id}
              judgeId={currentJudge.id}
              criteria={criteria}
              participants={participants}
              onSubmitScore={async (input) => submitScore(input)}
              existingScores={judgeScores}
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
