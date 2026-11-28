# Launchpad surfaces

The landing and product pages share a palette and three font stacks. The palette is defined in `src/styles/brand-surface.css`, imported once by `src/index.css`. The landing's `brand.ts` maps its existing aliases onto these tokens. The product shell reuses its sky colors. The landing owns the canvas palette.

| Token | Use |
| --- | --- |
| `--brand-bg`, `--brand-panel` | Page and card surfaces, tinted from the background, card, accent and primary HSL channels |
| `--brand-ink`, `--brand-muted` | Body text and secondary copy |
| `--brand-mint`, `--brand-violet` | Decorative gradients, borders and progress |
| `--brand-highlight` | Links, focus outlines and selected controls. The light theme deepens the mint for legibility |
| `--brand-action`, `--brand-action-ink` | Filled primary actions and their text |
| `--brand-line`, `--brand-rule` | Neutral dividers and softly accented edges |
| `--brand-space`, `--brand-inset` | Fluid section gaps and panel padding |

Use Space Grotesk (`--brand-display`) for headings and figures, Inter (`--brand-body`) for forms and prose, and JetBrains Mono (`--brand-mono`) for compact labels. The app loads these fonts once and each stack includes a system fallback.

## Page composition

Start a product page with `brand-page brand-stack`. `Layout` supplies a single fixed sky behind all product pages. Three star fields and two soft glows drift over a faint grid. On desktops with a fine pointer, the cursor lights the sky and shifts the stars at different depths. Motion pauses in hidden tabs and stays static on touch devices, below 768px and with reduced motion. Set `AMBIENT_ENABLED` in `src/components/landing/brand.ts` to disable the product sky. Use `brand-columns` for a body and sidebar, `brand-grid` for a card collection, and `brand-toolbar` for wrapping actions. Keep the existing route layout responsible for app navigation.

```tsx
import { GlowCard, GradientButton, PageHeader, SectionTitle } from '@/components/ui-brand';

<div className="brand-page brand-stack">
  <PageHeader title={project.name} description={project.tagline} />
  <GlowCard as="section">
    <SectionTitle>Vision</SectionTitle>
    <p className="brand-copy">{project.vision}</p>
  </GlowCard>
  <GradientButton type="submit" disabled={isLoading}>Save</GradientButton>
</div>
```

| Component | Use |
| --- | --- |
| `PageHeader` | One page heading, with an optional description |
| `GlowCard` | Padded glass panel. Use `as` for a section, article or aside |
| `SectionTitle` | Section heading. Defaults to h2 and also supports h3 and h4 |
| `StatTile` | Pair a Lucide icon, label and value. Use `highlight` to emphasize a figure |
| `EmptyState` | Explain an empty result with an icon, title, optional description and optional action child |
| `SkeletonCard` | Show a static placeholder with a visible, announced loading label |
| `GradientButton` | Primary action. Accepts the existing button props, including `type`, `disabled` and `asChild` for links |

For an existing element, use `brand-glass` for its panel, `brand-glow` for its edge, `brand-gradient` for display text, or `brand-focus` for a standalone focus ring. Page controls inherit the ring and field styling. Give portaled dialogs the `brand-dialog` class to opt them in. Keep decorative effects static on data-heavy screens. The reduced-motion rules cover descendants of both scopes.

Use `brand-artwork` for a decorative media area with a static orbital pattern. Size the area in its layout. Hackathon cards and avatar links use `EventArtwork` to place the optional event image over an icon or initials. If the image is absent or fails to load, the fallback stays visible. Keep the event name in the accompanying text or accessible link label.

Add `brand-tabs-flow` alongside `brand-tabs` on a tablist with a variable number of controls. Its columns wrap with the available panel width, including when an additional role-specific tab appears.

Apply `brand-table` to a semantic data table for compact mono headers, tabular figures and alternating row shading. Right-align numeric columns and keep descriptive columns free to wrap on narrow screens.
