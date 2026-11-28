import { useQuery } from '@tanstack/react-query';
import { useStartupsFromApi } from '@/hooks/useStartupsFromApi';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { apiGetHackathons } from '@/modules/hackathon/services/hackathon-api';

export function useLandingFeed() {
  const startups = useStartupsFromApi();
  const rankings = useLeaderboard();
  const hackathons = useQuery({
    queryKey: ['hackathons', 'public-list'],
    queryFn: apiGetHackathons,
    staleTime: 120_000,
  });
  return { startups, rankings, hackathons };
}
export type LandingFeed = ReturnType<typeof useLandingFeed>;
