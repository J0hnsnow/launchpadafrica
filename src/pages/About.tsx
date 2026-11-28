import { Rocket, Target, Heart, Zap } from 'lucide-react';
import { GlowCard, PageHeader, SectionTitle } from '@/components/ui-brand';

const sections = [
  {
    title: 'Our Mission',
    icon: Target,
    description: 'To connect promising startups with the resources, community, and opportunities they need to grow and succeed.',
  },
  {
    title: 'What We Do',
    icon: Rocket,
    description: 'We run hackathons, host community forums, and provide a launch pad for projects to get feedback, find collaborators, and reach the next stage.',
  },
  {
    title: 'Community First',
    icon: Heart,
    description: 'Builders, investors, and mentors come together here. Join forums, attend events, and collaborate in real time.',
  },
  {
    title: 'Get Started',
    icon: Zap,
    description: 'Create a project, explore hackathons, or join the community. Create an account to submit projects and participate in events.',
  },
];

export default function About() {
  return (
    <div className="brand-page brand-stack max-w-5xl">
      <PageHeader
        title="About Launch Pad"
        description="The platform for builders, investors, and innovators shaping the future."
      />
      <div className="grid gap-[var(--brand-inset)] min-[900px]:grid-cols-2">
        {sections.map(({ title, icon: Icon, description }) => (
          <GlowCard key={title} as="section" className="space-y-4">
            <span className="brand-icon" aria-hidden="true"><Icon size={22} /></span>
            <SectionTitle>{title}</SectionTitle>
            <p className="brand-muted leading-relaxed">{description}</p>
          </GlowCard>
        ))}
      </div>
    </div>
  );
}
