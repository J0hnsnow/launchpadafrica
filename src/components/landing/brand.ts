import type { CSSProperties } from 'react';

// The landing identity inherits the app's HSL tokens. These aliases are also
// sampled by the canvas so the DOM, poster and WebGL share a single palette.
export function landingBrand(theme: 'light' | 'dark'): CSSProperties {
  const dark = theme === 'dark';
  return {
    '--lp-display': '"Space Grotesk", Inter, system-ui, sans-serif',
    '--lp-body': 'Inter, system-ui, sans-serif',
    '--lp-mono': '"JetBrains Mono", ui-monospace, monospace',
    '--lp-bg': 'color-mix(in srgb, hsl(var(--background)) 97%, hsl(var(--accent)))',
    '--lp-panel': 'color-mix(in srgb, hsl(var(--card)) 96%, hsl(var(--primary)))',
    '--lp-ink': 'hsl(var(--foreground))',
    '--lp-muted': 'color-mix(in srgb, hsl(var(--muted-foreground)) 72%, var(--lp-ink))',
    '--lp-line': 'color-mix(in srgb, var(--lp-bg) 82%, var(--lp-ink))',
    '--lp-mint': 'color-mix(in srgb, hsl(var(--primary)) 73%, hsl(var(--success)))',
    '--lp-action': 'color-mix(in srgb, var(--lp-mint) 77%, hsl(var(--accent-foreground)))',
    '--lp-action-ink': 'hsl(var(--primary-foreground))',
    '--lp-highlight': dark ? 'var(--lp-action)' : 'color-mix(in srgb, var(--lp-mint) 45%, var(--lp-ink))',
    '--lp-violet': dark ? 'color-mix(in srgb, hsl(var(--accent)) 64%, var(--lp-ink))' : 'hsl(var(--accent))',
    '--lp-ocean': 'color-mix(in srgb, hsl(var(--primary-foreground)) 90%, var(--lp-mint))',
    '--lp-land': 'color-mix(in srgb, var(--lp-mint) 84%, hsl(var(--accent-foreground)))',
    '--lp-starlight': 'hsl(var(--accent-foreground))',
    '--lp-nebula': 'color-mix(in srgb, var(--lp-violet) 62%, var(--lp-land))',
    '--lp-haze': dark ? '.22' : '.12',
    '--lp-header-height': 'clamp(62px, 7vw, 84px)',
  } as CSSProperties;
}

// Resolve inherited HSL and color-mix values to sRGB for Three.js.
export function atlasPalette(element: HTMLElement) {
  const sample = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!sample) throw new Error('Canvas color sampling is unavailable.');
  const swatch = document.createElement('span');
  element.append(swatch);
  function color(token: string) {
    swatch.style.color = 'var(--lp-' + token + ')';
    sample.fillStyle = getComputedStyle(swatch).color;
    sample.fillRect(0, 0, 1, 1);
    const rgb = sample.getImageData(0, 0, 1, 1).data.slice(0, 3);
    return '#' + Array.from(rgb, n => n.toString(16).padStart(2, '0')).join('');
  }
  try {
    return { land: color('land'), ocean: color('ocean'), violet: color('violet'), light: color('starlight') };
  } finally {
    swatch.remove();
  }
}
export type AtlasPalette = ReturnType<typeof atlasPalette>;
