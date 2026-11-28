import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';
import { useLandingFeed } from './useLandingFeed';

function Count({ value, moving }: { value: number; moving: boolean }) {
  const text = useRef<HTMLSpanElement>(null);
  const visible = useInView(text, { once: true });
  const displayed = useRef(0);
  useEffect(() => {
    const node = text.current;
    if (!node) return;
    function show(n: number) {
      displayed.current = Math.round(n);
      if (node) node.textContent = displayed.current.toLocaleString();
    }
    if (!moving) { show(value); return; }
    if (!visible) return;
    const control = animate(displayed.current, value, { duration: .95, ease: 'easeOut', onUpdate: show });
    return () => control.stop();
  }, [value, visible, moving]);
  return <><span aria-hidden="true" ref={text}>{moving ? '0' : value.toLocaleString()}</span><span className="sr-only">{value.toLocaleString()}</span></>;
}

export function NetworkProof({ moving }: { moving: boolean }) {
  const { startups, rankings, hackathons } = useLandingFeed();
  const metrics = [
    { label: 'Listed startups', query: startups },
    { label: 'Ranked startups', query: rankings },
    { label: 'Hackathons', query: hackathons },
  ].flatMap(({ label, query }) => {
    if (query.isPending) return [{ label, pending: true, value: 0 }];
    if (query.isError || !Array.isArray(query.data) || query.data.length === 0) return [];
    return [{ label, pending: false, value: query.data.length }];
  });
  if (!metrics.length) return null;
  return (
    <section className="flight-screen flight-chapter flight-proof" aria-labelledby="network-heading">
      <div className="lp-wrap">
        <h2 id="network-heading">The community, <em>live.</em></h2>
        <dl className="network-counts" aria-busy={metrics.some(metric => metric.pending)}>
          {metrics.map(({ label, pending, value }) => (
            <div key={label} className="network-count">
              <dt>{label}</dt>
              <dd>{pending
                ? <span className="count-skeleton" role="status"><span className="sr-only">Loading {label.toLowerCase()}</span></span>
                : <Count value={value} moving={moving} />}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
