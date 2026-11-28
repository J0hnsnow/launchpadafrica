import { useId } from 'react';

// A small vector poster keeps the first paint independent of WebGL and fonts.
export function StaticWorld() {
  const id = useId().replaceAll(':', '');
  const fill = (name: string) => 'url(#' + id + name + ')';
  return (
    <div className="flight-static-world" aria-hidden="true">
      <svg viewBox="-160 -128 320 256" fill="none">
        <defs>
          <radialGradient id={id + 'sea'} cx=".36" cy=".3" r=".73">
            <stop stopColor="var(--lp-ocean)" /><stop offset=".84" stopColor="var(--lp-ocean)" />
            <stop offset="1" stopColor="var(--lp-land)" />
          </radialGradient>
          <pattern id={id + 'dots'} width="2.3" height="2.3" patternUnits="userSpaceOnUse">
            <circle cx="1.15" cy="1.15" r=".77" fill="var(--lp-land)" />
          </pattern>
          <clipPath id={id + 'disc'}><circle r="99" /></clipPath>
        </defs>
        <ellipse rx="148" ry="31" transform="rotate(-19)" stroke="var(--lp-land)" opacity=".65" />
        <ellipse rx="127" ry="43" transform="rotate(32)" stroke="var(--lp-violet)" opacity=".72" />
        <circle r="99" fill={fill('sea')} stroke="var(--lp-land)" strokeWidth=".6" />
        <g clipPath={fill('disc')}>
          {[-66, -34, 0, 34, 66].map(y => <ellipse key={y} cy={y} rx="101" ry="14" stroke="var(--lp-land)" opacity=".14" strokeWidth=".5" />)}
          {[28, 56, 82].map(r => <ellipse key={r} rx={r} ry="101" stroke="var(--lp-land)" opacity=".21" strokeWidth=".5" />)}
          <g fill={fill('dots')}>
            <path d="M-54-15-46-31-37-39-25-48-12-46-2-49 9-46 17-41 23-43 29-37 35-38 41-28 44-18 52-9 58-10 54-2 46 5 41 13 41 23 34 32 31 42 22 53 14 62 7 65 3 56-2 48-4 37-10 29-9 17-14 10-15 3-26 2-34-2-43-2-50-7Z" />
            <path d="m51 28 3-2-2 17-5 7-2-5zM-52-45-50-60-39-59-33-65-32-70-13-75-3-86 13-87 26-80 40-85 88-71 108-34 84-15 76-21 65-16 55-18 49-29 42-35 32-47 19-50 11-56 14-47 9-48-5-60-15-57-23-59-32-50zM-103-11-86-6-74 3-70 13-77 22-82 31-91 40-99 51z" />
          </g>
          <path d="M-23 3Q4-17 34 15Q23 29 11 64Q-12 39-23 3Z" stroke="var(--lp-starlight)" opacity=".68" strokeWidth=".6" />
          {[[-23, 3], [34, 15], [11, 64]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="2" fill="var(--lp-starlight)" stroke="var(--lp-land)" />)}
        </g>
        <path d="M-148 0A148 31 0 0 0 148 0" transform="rotate(-19)" stroke="var(--lp-land)" strokeWidth="1.35" />
        <path d="M-127 0A127 43 0 0 0 127 0" transform="rotate(32)" stroke="var(--lp-violet)" strokeWidth=".8" />
      </svg>
    </div>
  );
}
