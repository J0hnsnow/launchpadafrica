import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, GlowCard, PageHeader, SectionTitle, SkeletonCard } from '@/components/ui-brand';
import { Search, Filter, Rocket, Trophy, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore } from '@/store/app-store';
import { useStartupsFromApi } from '@/hooks/useStartupsFromApi';
import { STAGE_CONFIG, SECTOR_LABELS, type ProjectStage, type Sector } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function LaunchPad() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const { projects: apiProjects, isLoading, isError, error } = useStartupsFromApi();
  const { projectFilters, setProjectFilters } = useAppStore();

  const filteredProjects = useMemo(() => {
    return apiProjects.filter(project => {
      const matchesSearch =
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (project.tagline ?? '').toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (projectFilters.stage !== 'all' && project.stage !== projectFilters.stage) return false;
      if (projectFilters.sector !== 'all' && project.sector !== projectFilters.sector) return false;
      if (!projectFilters.showArchived && project.stage === 'archived') return false;
      return true;
    });
  }, [apiProjects, searchQuery, projectFilters]);

  const stages: (ProjectStage | 'all')[] = ['all', ...Object.keys(STAGE_CONFIG) as ProjectStage[]];
  const sectors: (Sector | 'all')[] = ['all', ...Object.keys(SECTOR_LABELS) as Sector[]];

  const activeFiltersCount = [
    projectFilters.stage !== 'all',
    projectFilters.sector !== 'all',
    projectFilters.showArchived,
  ].filter(Boolean).length;

  return (
    <div className="brand-page brand-backdrop brand-stack">
      <PageHeader title="Launch Pad" description="Discover and support innovative African projects" />
      <GlowCard className="space-y-5">
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              aria-label="Search projects"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant="outline"
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
            className={cn("gap-2", activeFiltersCount > 0 && "border-primary")}
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFiltersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
            <ChevronDown className={cn("w-4 h-4 transition-transform", showFilters && "rotate-180")} />
          </Button>
        </div>

        {showFilters && (
          <div className="space-y-6 border-t pt-5">
            <div>
              <label className="brand-label mb-3 block">Stage</label>
              <div className="flex flex-wrap gap-2">
                {stages.filter(s => s !== 'archived').map((stage) => (
                  <button
                    key={stage}
                    onClick={() => setProjectFilters({ stage })}
                    aria-pressed={projectFilters.stage === stage}
                    className="brand-choice"
                  >
                    {stage === 'all' ? 'All Stages' : STAGE_CONFIG[stage].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="brand-label mb-3 block">Sector</label>
              <div className="flex flex-wrap gap-2">
                {sectors.map((sector) => (
                  <button
                    key={sector}
                    onClick={() => setProjectFilters({ sector })}
                    aria-pressed={projectFilters.sector === sector}
                    className="brand-choice"
                  >
                    {sector === 'all' ? 'All Sectors' : SECTOR_LABELS[sector]}
                  </button>
                ))}
              </div>
            </div>

            <div className="brand-toolbar pt-4 border-t">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={projectFilters.showArchived}
                  onChange={(e) => setProjectFilters({ showArchived: e.target.checked })}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm">Show archived projects</span>
              </label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setProjectFilters({
                  stage: 'all',
                  sector: 'all',
                  showArchived: false,
                })}
              >
                <X className="w-4 h-4 mr-2" />
                Clear filters
              </Button>
            </div>
          </div>
        )}
      </GlowCard>

      {isError && (
        <div role="alert" className="brand-error">
          Failed to load startups. {(error as Error)?.message ?? 'Please try again.'}
        </div>
      )}

      {isLoading && (
        <SkeletonCard label="Loading startups..." />
      )}

      <div>
        <p className="brand-label mb-4">
          Showing {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}
        </p>

        {!isLoading && (
          <div className="brand-grid">
            {filteredProjects.map((project) => (
              <Link key={project.id} className="brand-card-link" to={`/startup/${project.id}`}>
                <GlowCard as="article" className="h-full flex flex-col">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <SectionTitle>{project.name}</SectionTitle>
                      {project.origin === 'hackathon' && (
                        <Trophy className="w-4 h-4 text-primary flex-shrink-0" />
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {project.tagline}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className={`stage-badge ${STAGE_CONFIG[project.stage].className}`}>
                        {STAGE_CONFIG[project.stage].label}
                      </span>
                      <span className="stage-badge bg-secondary text-secondary-foreground">
                        {SECTOR_LABELS[project.sector]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 border-t pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Funding Progress</span>
                      <span className="font-medium">
                        {Math.round((project.fundingRaised / (project.fundingAsk || 1)) * 100)}%
                      </span>
                    </div>
                    <div className="brand-progress">
                      <div
                        style={{ width: `${Math.min(100, (project.fundingRaised / (project.fundingAsk || 1)) * 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="currency-ada">₳{project.fundingRaised.toLocaleString()}</span>
                      <span className="text-muted-foreground">of ₳{(project.fundingAsk || 1).toLocaleString()}</span>
                    </div>
                  </div>
                </GlowCard>
              </Link>
            ))}
          </div>
        )}
      </div>

      {!isLoading && filteredProjects.length === 0 && (
        <GlowCard>
          <EmptyState icon={Rocket} title="No projects found" description="Try adjusting your search or filters">
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setProjectFilters({
                  stage: 'all',
                  sector: 'all',
                  showArchived: false,
                });
              }}
            >
              Clear all filters
            </Button>
          </EmptyState>
        </GlowCard>
      )}
    </div>
  );
}
