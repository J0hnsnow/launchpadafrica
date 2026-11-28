import { Hero } from '@/components/landing/Hero';
import { useLandingFeed } from '@/components/landing/useLandingFeed';

export default function Landing() {
  const feed = useLandingFeed();
  return <Hero feed={feed} />;
}
