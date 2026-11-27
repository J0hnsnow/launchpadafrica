export function BrandMark() {
  return (
    <svg className="lp-brand" viewBox="0 0 218 36" role="img" aria-label="LaunchpadAFRICA">
      <g fill="var(--lp-highlight)">
        <path d="M3 29 21 4l5 1-3 16-4-8-9 13z" />
        <path d="M7 31c8-9 17-15 27-16-6 3-9 5-12 8l4 9-7-6c-4 2-7 4-12 5Z" />
      </g>
      <path d="m4 33 7-3" stroke="var(--lp-violet)" strokeWidth="2" strokeLinecap="round" />
      <text x="42" y="25" fill="var(--lp-ink)" fontFamily="var(--lp-display)" fontWeight="700"
        fontSize="22" letterSpacing="-1.25">Launchpad</text>
      <text x="149" y="25" fill="var(--lp-highlight)" fontFamily="var(--lp-mono)" fontWeight="500"
        fontSize="13" letterSpacing="1">AFRICA</text>
    </svg>
  );
}
