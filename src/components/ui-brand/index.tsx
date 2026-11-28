import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, className }: PageHeaderProps) {
  return (
    <header className={cn('brand-header', className)}>
      <h1 className="brand-heading brand-gradient">{title}</h1>
      {description && <p className="brand-copy">{description}</p>}
    </header>
  );
}

type GlowCardProps = ComponentPropsWithoutRef<'div'> & { as?: 'div' | 'section' | 'article' | 'aside' };

export function GlowCard({ as: Tag = 'div', className, ...props }: GlowCardProps) {
  return <Tag className={cn('brand-card brand-glass brand-glow brand-float', className)} {...props} />;
}

type SectionTitleProps = ComponentPropsWithoutRef<'h2'> & { as?: 'h2' | 'h3' | 'h4' };

export function SectionTitle({ as: Tag = 'h2', className, ...props }: SectionTitleProps) {
  return <Tag className={cn('brand-section-title', className)} {...props} />;
}

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  highlight?: boolean;
}

export function StatTile({ icon: Icon, label, value, highlight }: StatTileProps) {
  return (
    <GlowCard>
      <span className="brand-icon" aria-hidden="true"><Icon size={19} /></span>
      <dl>
        <dt className="brand-label mt-3">{label}</dt>
        <dd className={cn('brand-value', highlight && 'brand-highlight')}>{value}</dd>
      </dl>
    </GlowCard>
  );
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <div className="brand-empty">
      <span className="brand-icon" aria-hidden="true"><Icon size={22} /></span>
      <SectionTitle as="h3">{title}</SectionTitle>
      {description && <p className="brand-copy">{description}</p>}
      {children}
    </div>
  );
}

export function SkeletonCard({ label }: { label: string }) {
  return (
    <GlowCard className="brand-skeleton" role="status">
      <span className="brand-label">{label}</span>
      <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
    </GlowCard>
  );
}

export function GradientButton({ className, ...props }: Omit<ButtonProps, 'variant'>) {
  return <Button className={cn('brand-button brand-focus', className)} {...props} />;
}
