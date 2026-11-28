import { Link } from 'react-router-dom';
import { GlowCard, GradientButton, PageHeader, SectionTitle } from '@/components/ui-brand';
import { FolderKanban, Plus, ArrowRight, Trophy, Users } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useHackathonStore } from '@/modules/hackathon';
import { useEffect } from 'react';

/**
 * My Hackathon – HackQuest-style "Create a project" / my projects dashboard.
 * Same concept as https://www.hackquest.io/my-hackathon
 */
export default function MyHackathon() {
  const { user, isAuthenticated } = useAuthStore();
  const { getHackathonsByHost, loadHackathons } = useHackathonStore();
  useEffect(() => {
    loadHackathons();
  }, [loadHackathons]);
  const myHackathons = user?.id ? getHackathonsByHost(user.id) : [];

  if (!isAuthenticated) {
    return (
      <div className="brand-page brand-backdrop max-w-3xl">
        <GlowCard className="brand-empty">
          <span className="brand-icon" aria-hidden="true"><FolderKanban size={22} /></span>
          <PageHeader
            title="Start a project"
            description="Roll up your sleeves and start building your Web3 project. From smart contracts to dApps, turn your ideas into reality step by step."
          />
          <GradientButton asChild><Link to="/login">Sign in to create a project</Link></GradientButton>
        </GlowCard>
      </div>
    );
  }

  return (
    <div className="brand-page brand-backdrop brand-stack max-w-5xl">
      <PageHeader
        title="My Hackathon"
        description="Create a project, manage your hackathons, and track your journey—all in one place."
      />

      <GlowCard as="section" className="brand-toolbar">
        <div className="flex items-start gap-4">
          <span className="brand-icon" aria-hidden="true"><FolderKanban size={22} /></span>
          <div>
            <SectionTitle>Start a project</SectionTitle>
            <p className="brand-copy">
              Roll up your sleeves and start building your Web3 project. From smart contracts to dApps, turn your ideas into reality step by step.
            </p>
          </div>
        </div>
        <GradientButton asChild>
          <Link to="/hackathon/create"><Plus size={16} />Create a project</Link>
        </GradientButton>
      </GlowCard>

      {myHackathons.length > 0 && (
        <section>
          <SectionTitle className="mb-4">
            <Trophy className="w-5 h-5 text-primary" />
            Hackathons you host
          </SectionTitle>
          <div className="space-y-3">
            {myHackathons.map((h) => (
              <Link
                key={h.id}
                to={`/hackathon/${h.id}`}
                className="brand-card-link"
              >
                <GlowCard className="brand-toolbar">
                  <div>
                    <SectionTitle as="h3">{h.name}</SectionTitle>
                    <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                      <Users className="w-4 h-4" />
                      {h.participants} participants · {h.status}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
                </GlowCard>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
