import { useId, type PointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const products = [
  { title: 'Startups & leaderboard', path: '/launchpad' },
  { title: 'Hackathons', path: '/hackathons' },
  { title: 'Investor tools', path: '/investor/explore' },
  { title: 'Community rooms', path: '/community' },
];

function ProductArt({ index }: { index: number }) {
  const id = useId().replace(/:/g, '');
  const glass = 'url(#' + id + 'glass)';
  const metal = 'url(#' + id + 'metal)';
  return (
    <svg className="product-art" viewBox="0 0 200 145" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'glass'} x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="currentColor" stopOpacity=".7" /><stop offset=".55" stopColor="var(--lp-ocean)" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={id + 'metal'} x2="1" y2=".35" gradientUnits="objectBoundingBox">
          <stop stopColor="var(--lp-ocean)" /><stop offset=".55" stopColor="currentColor" stopOpacity=".4" />
          <stop offset=".8" stopColor="var(--lp-ocean)" /><stop offset="1" stopColor="currentColor" stopOpacity=".8" />
        </linearGradient>
      </defs>
      <g opacity=".15" strokeWidth=".7">
        {[-2, -1, 0, 1, 2].map(n => <g key={n}><path d={'M' + (47+n*13) + ' ' + (84-n*6) + 'l104 48'} /><path d={'M' + (51+n*13) + ' ' + (132+n*6) + 'l104-48'} /></g>)}
      </g>
      {index === 0 && <g>
        {[{ x: 45, y: 83, h: 23 }, { x: 78, y: 68, h: 35 }, { x: 111, y: 53, h: 49 }].map(({ x, y, h }) =>
          <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
            <path d={'M0 0l23 10v' + h + 'L0 ' + h + 'Z'} fill={glass} />
            <path d={'m23 10 20-9v' + h + 'l-20 9z'} fill={metal} />
            <path d="m0 0 20-9 23 10-20 9z" fill={glass} />
          </g>)}
      </g>}
      {index === 1 && <g>
        <path d="m46 101 56-25 55 24-57 27z" fill={glass} /><path d="m46 101 1 7 53 25 57-26v-7m-57 27v6" />
        <path d="M83 95V28" strokeWidth="3" /><circle cx="83" cy="26" r="3" fill="currentColor" />
        <path d="M86 31q14-11 32 1t34 0l-9 18 10 10q-15 13-35 0t-32 0z" fill={glass} />
        <path d="M91 37q11-6 25 1t26 3m-51 5q12-7 25 1t23 4" opacity=".65" />
      </g>}
      {index === 2 && <g transform="rotate(-10 100 79)">
        {[78, 63, 48].map(y => <g key={y}><path d={'M54 ' + y + 'v11c0 23 92 23 92 0V' + y} fill={metal} /><ellipse cx="100" cy={y} rx="46" ry="17" fill={glass} /></g>)}
        <ellipse cx="100" cy="48" rx="35" ry="11" opacity=".68" /><path d="m87 49 12-7 14 4-13 8z" fill="currentColor" opacity=".65" />
      </g>}
      {index === 3 && <g>
        <path d="M45 76 91 40l57 30-29 34-74-28Zm46-36 28 64" strokeDasharray="2 4" />
        <path d="m50 45 35-17 35 14v25l-27 14-12 17V83L50 70Z" fill={glass} />
        <path d="m50 45 32 16 38-19M82 61v22" /><path d="m58 55 14 7m-14 1 10 5" />
        <path d="m99 76 31-15 28 11v22l-24 12-12 15v-13L99 97Z" fill={metal} />
        <path d="m99 76 26 12 33-16m-33 16v19" /><path d="m106 84 12 6m-12 0 8 4" />
      </g>}
    </svg>
  );
}

function tilt(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== 'mouse') return;
  const link = event.currentTarget;
  const box = link.getBoundingClientRect();
  link.style.setProperty('--yaw', ((event.clientX - box.left) / box.width - .5) * 13 + 'deg');
  link.style.setProperty('--pitch', (.5 - (event.clientY - box.top) / box.height) * 11 + 'deg');
}

export function ProductDeck({ interactive }: { interactive: boolean }) {
  return (
    <section className="flight-screen flight-chapter" aria-labelledby="products-heading">
      <div className="lp-wrap">
        <h2 id="products-heading">Make your <em>move.</em></h2>
        <div className="product-deck">
          {products.map(({ title, path }, i) => (
            <Link key={path} className="product-link" to={path} onPointerMove={interactive ? tilt : undefined}
              onPointerLeave={event => {
                event.currentTarget.style.removeProperty('--yaw');
                event.currentTarget.style.removeProperty('--pitch');
              }}>
              <div className="product-face">
                <span className="product-arrow"><ArrowUpRight size={16} /></span>
                <ProductArt index={i} />
                <h3>{title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
