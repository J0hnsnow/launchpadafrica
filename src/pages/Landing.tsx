import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Features } from '@/components/landing/Features';
import { LiveProof } from '@/components/landing/LiveProof';
import { useLandingFeed } from '@/components/landing/useLandingFeed';

export default function Landing() {
  const feed = useLandingFeed();
  return (
    <>
      <Hero feed={feed} />
      <HowItWorks />
      <Features />
      <LiveProof feed={feed} />
    </>
  );
}
