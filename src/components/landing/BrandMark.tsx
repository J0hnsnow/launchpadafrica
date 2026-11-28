export function BrandMark() {
  return (
    <svg className="lp-brand" viewBox="0 0 218 36" role="img" aria-label="LaunchpadAFRICA">
      <path fill="var(--lp-highlight)" d="M1 29 23 4h8L19 29h-7l6-12-10 12H1Z" />
      <path fill="var(--lp-violet)" d="M3 33c9-6 19-11 31-13-9 4-17 9-22 13H3Z" />
      <text x="42" y="25" fill="var(--lp-ink)" fontFamily="var(--lp-display)" fontWeight="700"
        fontSize="22" letterSpacing="-1.25">Launchpad</text>
      <text x="149" y="25" fill="var(--lp-highlight)" fontFamily="var(--lp-mono)" fontWeight="500"
        fontSize="13" letterSpacing="1">AFRICA</text>
    </svg>
  );
}
