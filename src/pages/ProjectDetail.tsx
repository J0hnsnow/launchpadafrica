import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { GlowCard, GradientButton, PageHeader, SectionTitle } from '@/components/ui-brand';
import {
  ArrowLeft, Trophy, Users, TrendingUp, Globe, Calendar,
  Loader2, Wallet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore } from '@/store/app-store';
import { useAuthStore } from '@/store/auth-store';
import { STAGE_CONFIG, SECTOR_LABELS } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { getProjectById, getHackathonById, addPledge } = useAppStore();
  const { user, isAuthenticated } = useAuthStore();
  const { toast } = useToast();

  const [pledgeAmount, setPledgeAmount] = useState('');
  const [isPledging, setIsPledging] = useState(false);
  const [showPledgeForm, setShowPledgeForm] = useState(false);

  const project = getProjectById(id || '');

  if (!project) {
    return <Navigate to="/launchpad" replace />;
  }

  const hackathon = project.hackathonId ? getHackathonById(project.hackathonId) : null;
  const fundingProgress = (project.fundingRaised / project.fundingAsk) * 100;

  const handlePledge = async () => {
    if (!isAuthenticated || !user) {
      toast({
        title: "Login Required",
        description: "Please login to pledge to this project.",
        variant: "destructive",
      });
      return;
    }

    const amount = parseInt(pledgeAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid pledge amount.",
        variant: "destructive",
      });
      return;
    }

    setIsPledging(true);

    await new Promise(resolve => setTimeout(resolve, 1000));

    addPledge(project.id, amount, user.id);

    toast({
      title: "Pledge Submitted!",
      description: `Your pledge of ₳${amount.toLocaleString()} has been recorded.`,
    });

    setPledgeAmount('');
    setShowPledgeForm(false);
    setIsPledging(false);
  };

  return (
    <div className="brand-page brand-backdrop brand-stack">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/launchpad"><ArrowLeft className="w-4 h-4" />Back to Projects</Link>
        </Button>
      </div>

      <div>
        <PageHeader title={project.name} description={project.tagline} />
        <div className="flex flex-wrap gap-2 mt-4">
          <span className={`stage-badge ${STAGE_CONFIG[project.stage].className}`}>
            {STAGE_CONFIG[project.stage].label}
          </span>
          {project.origin === 'hackathon' && (
            <span className="stage-badge bg-primary/15 text-primary">
              <Trophy className="w-3 h-3 mr-1" />
              Hackathon Winner
            </span>
          )}
        </div>
      </div>

      <div className="brand-columns">
        <div className="brand-stack">
          <GlowCard as="section">
            <SectionTitle className="mb-4">
              <Globe className="w-5 h-5 text-primary" />
              Vision
            </SectionTitle>
            <p className="text-muted-foreground">{project.vision}</p>
          </GlowCard>

          <GlowCard as="section">
            <div className="brand-pairs">
              <div>
                <h3 className="font-semibold mb-3 text-destructive">The Problem</h3>
                <p className="text-sm text-muted-foreground">{project.problem}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-3 text-success">The Solution</h3>
                <p className="text-sm text-muted-foreground">{project.solution}</p>
              </div>
            </div>
          </GlowCard>

          <GlowCard as="section">
            <SectionTitle className="mb-6">
              <TrendingUp className="w-5 h-5 text-primary" />
              Progress Timeline
            </SectionTitle>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
              <div className="space-y-6">
                {project.stageHistory.map((transition, index) => (
                  <div key={index} className="relative pl-10">
                    <div className="absolute left-2.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(transition.date), 'MMM d, yyyy')}
                    </div>
                    <div className="font-medium">
                      Advanced to {STAGE_CONFIG[transition.to].label}
                    </div>
                  </div>
                ))}
                <div className="relative pl-10">
                  <div className="absolute left-2.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                  <div className="text-sm text-muted-foreground">Current</div>
                  <div className="font-medium">{STAGE_CONFIG[project.stage].label}</div>
                </div>
              </div>
            </div>
          </GlowCard>

          <GlowCard as="section">
            <SectionTitle className="mb-6">
              <Users className="w-5 h-5 text-primary" />
              Team
            </SectionTitle>
            <div className="brand-pairs">
              {project.team.map((member, index) => (
                <div key={index} className="brand-inset flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium">{member.name}</div>
                    {member.userId === project.leaderId && (
                      <div className="text-xs text-primary">Team Lead</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </GlowCard>

          {hackathon && (
            <GlowCard as="section">
              <SectionTitle className="mb-4">
                <Trophy className="w-5 h-5 text-primary" />
                Hackathon Origin
              </SectionTitle>
              <Link className="brand-card-link" to={`/hackathon/${hackathon.id}`}>
                <div className="brand-glass brand-inset">
                  <div className="font-medium mb-1">{hackathon.name}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {hackathon.location} • {format(new Date(hackathon.startDate), 'MMM yyyy')}
                  </div>
                </div>
              </Link>
            </GlowCard>
          )}
        </div>

        <aside className="brand-stack">
          <GlowCard as="section">
            <SectionTitle className="mb-4">Funding Progress</SectionTitle>

            <div className="mb-4">
              <div className="brand-progress">
                <div
                  style={{ width: `${Math.min(100, fundingProgress)}%` }}
                />
              </div>
            </div>

            <div className="brand-toolbar mb-6">
              <div>
                <div className="brand-value brand-highlight">
                  ₳{project.fundingRaised.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">
                  of ₳{project.fundingAsk.toLocaleString()} goal
                </div>
              </div>
              <div className="text-right">
                <div className="brand-value brand-gradient">
                  {Math.round(fundingProgress)}%
                </div>
                <div className="text-sm text-muted-foreground">funded</div>
              </div>
            </div>

            {project.stage !== 'archived' && (
              <>
                {showPledgeForm ? (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="pledge-amount" className="text-sm font-medium mb-2 block">Pledge Amount (ADA)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₳</span>
                        <Input
                          id="pledge-amount"
                          type="number"
                          placeholder="1000"
                          value={pledgeAmount}
                          onChange={(e) => setPledgeAmount(e.target.value)}
                          className="pl-8"
                          min="1"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <GradientButton
                        className="flex-1"
                        onClick={handlePledge}
                        disabled={isPledging}
                      >
                        {isPledging ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Wallet className="w-4 h-4 mr-2" />
                            Confirm Pledge
                          </>
                        )}
                      </GradientButton>
                      <Button
                        variant="outline"
                        onClick={() => setShowPledgeForm(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground text-center">
                      Pledges are non-binding expressions of intent
                    </p>
                  </div>
                ) : (
                  <GradientButton
                    className="w-full"
                    size="lg"
                    onClick={() => {
                      if (!isAuthenticated) {
                        toast({
                          title: "Login Required",
                          description: "Please login to pledge to this project.",
                        });
                      } else {
                        setShowPledgeForm(true);
                      }
                    }}
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Pledge Investment
                  </GradientButton>
                )}
              </>
            )}

            {project.stage === 'archived' && (
              <div className="brand-inset text-center">
                <p className="text-sm text-muted-foreground">
                  This project is archived and not accepting pledges
                </p>
              </div>
            )}
          </GlowCard>

          {(project.metrics.users || project.metrics.revenue || project.metrics.growth || project.metrics.researchOutput) && (
            <GlowCard as="section">
              <SectionTitle className="mb-4">Key Metrics</SectionTitle>
              <div className="space-y-3">
                {project.metrics.users && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Users</span>
                    <span className="font-medium">{project.metrics.users.toLocaleString()}</span>
                  </div>
                )}
                {project.metrics.revenue && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Revenue</span>
                    <span className="font-medium currency-ada">₳{project.metrics.revenue.toLocaleString()}</span>
                  </div>
                )}
                {project.metrics.growth && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Growth</span>
                    <span className="font-medium text-success">+{project.metrics.growth}%</span>
                  </div>
                )}
                {project.metrics.researchOutput && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Research</span>
                    <span className="font-medium">{project.metrics.researchOutput}</span>
                  </div>
                )}
              </div>
            </GlowCard>
          )}

          <GlowCard as="section">
            <SectionTitle className="mb-4">Community Activity</SectionTitle>
            <div className="flex items-center gap-4">
              <div className="brand-progress flex-1">
                <div
                  style={{ width: `${project.communityActivity}%` }}
                />
              </div>
              <span className="font-medium">{project.communityActivity}%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Based on team updates, discussions, and engagement
            </p>
          </GlowCard>

          <GlowCard as="section">
            <SectionTitle className="mb-4">Quick Info</SectionTitle>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sector</span>
                <span className="font-medium">{SECTOR_LABELS[project.sector]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Origin</span>
                <span className="font-medium capitalize">{project.origin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Team Size</span>
                <span className="font-medium">{project.team.length} members</span>
              </div>
            </div>
          </GlowCard>
        </aside>
      </div>
    </div>
  );
}
