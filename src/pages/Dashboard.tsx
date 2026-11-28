import { Link, Navigate } from 'react-router-dom';
import { EmptyState, GlowCard, GradientButton, PageHeader, SectionTitle, SkeletonCard, StatTile } from '@/components/ui-brand';
import {
  Rocket, TrendingUp, Trophy, Users, ArrowRight,
  Clock, CheckCircle2, AlertCircle, Wallet, Upload, User, Building
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth-store';
import { useAppStore } from '@/store/app-store';
import { useMyStartups } from '@/hooks/useStartupsFromApi';
import { STAGE_CONFIG } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const { user, isAuthenticated, activeProfile, setActiveProfile } = useAuthStore();
  const { projects, activities, getPledgesByInvestor } = useAppStore();
  const { projects: myStartupsFromApi, isLoading: loadingMyStartups } = useMyStartups(user?.id ?? null);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const isBuilder = activeProfile === 'builder';
  const isInvestor = activeProfile === 'investor';
  const userProjects = isBuilder ? myStartupsFromApi : [];

  const investorPledges = isInvestor ? getPledgesByInvestor(user.id) : [];
  const pledgedProjects = investorPledges.map(p => projects.find(proj => proj.id === p.projectId)).filter(Boolean);

  const totalPledged = investorPledges.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="brand-page brand-backdrop brand-stack">
      <div className="brand-toolbar">
        <PageHeader
          title={<>Welcome back, {user.name.split(' ')[0]}</>}
          description={isBuilder ? "Here's your startups and activities" : "Here's your investment portfolio overview"}
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveProfile('builder')}
            aria-pressed={isBuilder}
            className="brand-choice flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            Builder
          </button>
          <button
            type="button"
            onClick={() => setActiveProfile('investor')}
            aria-pressed={isInvestor}
            className="brand-choice flex items-center gap-2"
          >
            <Building className="w-4 h-4" />
            Investor
          </button>
        </div>
      </div>

      <div className="brand-stats">
        {isBuilder ? (
          <>
            <StatTile icon={Rocket} label="Your Projects" value={userProjects.length.toString()} />
            <StatTile icon={Trophy} label="Hackathons Won" value={user.hackathonsWon.length.toString()} />
            <StatTile icon={Users} label="Collaborations" value={user.collaborations.length.toString()} />
            <StatTile
              icon={CheckCircle2}
              label="Verification"
              value={user.verificationLevel === 'level2' ? 'Level 2' : user.verificationLevel === 'level1' ? 'Level 1' : 'Unverified'}
              highlight={user.verificationLevel !== 'unverified'}
            />
          </>
        ) : (
          <>
            <StatTile icon={TrendingUp} label="Total Pledged" value={`₳${totalPledged.toLocaleString()}`} highlight />
            <StatTile icon={Rocket} label="Projects Backed" value={pledgedProjects.length.toString()} />
            <StatTile icon={Wallet} label="Wallet" value={user.walletAddress ? 'Connected' : 'Not Connected'} highlight={!!user.walletAddress} />
            <StatTile
              icon={CheckCircle2}
              label="Verification"
              value={user.verificationLevel === 'level2' ? 'Level 2' : user.verificationLevel === 'level1' ? 'Level 1' : 'Unverified'}
              highlight={user.verificationLevel !== 'unverified'}
            />
          </>
        )}
      </div>

      <div className="brand-columns">
        <div className="brand-stack">
          <GlowCard as="section">
            <div className="brand-toolbar mb-6">
              <SectionTitle>
                {isBuilder ? 'Your Startups' : 'Pledged Projects'}
              </SectionTitle>
              <div className="flex flex-wrap items-center gap-2">
                {isBuilder && (
                  <GradientButton asChild size="sm">
                    <Link to="/submit">
                      <Upload className="w-4 h-4" />
                      Submit startup
                    </Link>
                  </GradientButton>
                )}
                <Button asChild variant="ghost" size="sm">
                  <Link to="/launchpad">
                    View All
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {isBuilder && loadingMyStartups ? (
              <SkeletonCard label="Loading your startups..." />
            ) : (isBuilder ? userProjects : pledgedProjects).length > 0 ? (
              <div className="grid gap-3">
                {(isBuilder ? userProjects : pledgedProjects).slice(0, 5).map((project) => project && (
                  <Link key={project.id} className="brand-card-link" to={isBuilder ? `/startup/${project.id}` : `/project/${project.id}`}>
                    <div className="brand-glass brand-inset">
                      <div className="brand-toolbar">
                        <div>
                          <h3 className="font-medium mb-1">{project.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {project.tagline}
                          </p>
                        </div>
                        <span className={`stage-badge ${STAGE_CONFIG[project.stage]?.className ?? ''}`}>
                          {STAGE_CONFIG[project.stage]?.label ?? project.stage}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-3 text-sm">
                        <span className="text-muted-foreground">
                          Funding: <span className="currency-ada">₳{project.fundingRaised.toLocaleString()}</span> / ₳{project.fundingAsk.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Rocket}
                title={isBuilder ? 'No startups yet' : 'No pledges yet'}
                description={isBuilder
                  ? 'Upload your startup to the Launch Pad and get it listed.'
                  : 'Browse projects and make your first pledge'}
              >
                <GradientButton asChild size="sm">
                  <Link to={isBuilder ? '/submit' : '/launchpad'}>
                    {isBuilder ? (
                      <>
                        <Upload className="w-4 h-4" />
                        Submit your startup
                      </>
                    ) : (
                      'Explore Projects'
                    )}
                  </Link>
                </GradientButton>
              </EmptyState>
            )}
          </GlowCard>

          {user.verificationLevel !== 'level2' && (
            <GlowCard as="section">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium mb-1">Complete Your Verification</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {user.verificationLevel === 'unverified'
                      ? 'Verify your identity to unlock full platform features and build trust.'
                      : 'Complete Level 2 verification for enhanced trust and visibility.'
                    }
                  </p>
                  <Button size="sm" variant="outline">
                    Start Verification
                  </Button>
                </div>
              </div>
            </GlowCard>
          )}
        </div>

        <GlowCard as="section">
          <SectionTitle className="mb-6">Recent Activity</SectionTitle>
          <div className="space-y-4">
            {activities.slice(0, 6).map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  {activity.type === 'pledge' && <TrendingUp className="w-4 h-4" />}
                  {activity.type === 'stage_change' && <Rocket className="w-4 h-4" />}
                  {activity.type === 'hackathon_win' && <Trophy className="w-4 h-4" />}
                  {activity.type === 'project_update' && <CheckCircle2 className="w-4 h-4" />}
                  {activity.type === 'team_join' && <Users className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{activity.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {activity.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlowCard>
      </div>
    </div>
  );
}
