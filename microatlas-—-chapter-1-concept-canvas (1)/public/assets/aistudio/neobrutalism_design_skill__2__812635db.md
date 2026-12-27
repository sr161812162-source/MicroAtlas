---
name: neobrutalism-reference-reproduction
version: 1.0.0
purpose: Reproduce the Neobrutalist visual language, UI patterns, interaction behavior, and motion system observed in the supplied TypeUI/Brutal Pages screen recording.
source: User-supplied video recording
analysis_mode: Reference-driven; observed details are separated from implementation inference.
---

# Neobrutalism Reference Reproduction — AI Design Skill

## 1. Skill name and purpose

**Skill name:** `neobrutalism-reference-reproduction`

**Purpose:**
Teach an AI coding/design agent to build interfaces that reproduce the specific Neobrutalist design language demonstrated in the supplied video. The target is not “generic Neobrutalism”; it is the reference’s combination of heavy black structure, warm paper-like surfaces, saturated utility colors, hard offset shadows, compact radii, dense information layouts, oversized typography, and product-like UI choreography.

**Critical source rule:**
The video is the authoritative visual reference. Do not substitute a generic Neobrutalist trend board, random brutalist decorations, or unrelated editorial motifs.

**Evidence labels used in this file:**
- **OBSERVED** — directly visible in the supplied recording.
- **INFERRED** — an implementation recommendation derived from the observed appearance/behavior; not claimed to be the original source code or exact CSS.
- **EXCLUDED** — visible in the recording but clearly attributable to the browser, capture software, or recording environment rather than the reference UI itself.

---

# 2. Design philosophy

## 2.1 Core visual thesis

**OBSERVED:** The interface combines editorial brutalism with highly functional SaaS/e-commerce UI. It is loud but controlled. The visual vocabulary is built from:

1. Very high-contrast black structure.
2. Warm off-white/paper backgrounds instead of pure white.
3. Saturated accent blocks: yellow, pink, blue, green/mint, and purple.
4. Thick black borders around most bounded components.
5. Hard, visible offset shadows rather than soft elevation.
6. Low-to-small corner radii; geometry is mostly rectangular.
7. Large, heavy sans-serif headlines.
8. Compact utility controls with strong rectangular silhouettes.
9. Repeated visual systems across very different page modes.
10. Motion used as functional feedback rather than decorative spectacle.

**INFERRED:** The governing rule should be “structural contrast first, decoration second.” Every visual effect should strengthen hierarchy, affordance, or section separation.

## 2.2 Personality

**OBSERVED:** The product voice is confident, editorial, playful, direct, and commercial. Microcopy is concise. Headings are assertive and often imperative or declarative (for example, “Design loud. Ship bold.” and “Build where you want”).

**INFERRED:** Prefer short labels, strong nouns/verbs, compact controls, and visually obvious hierarchy. Avoid muted corporate SaaS styling, glassmorphism, neumorphism, overly rounded cards, and “minimalist luxury” styling.

## 2.3 Composition principle

**OBSERVED:** Large sections are often divided by black rules, large color fields, and framed cards. White/cream negative space is deliberately preserved around hero content, while information-dense dashboard views use tighter spacing.

**INFERRED:** Use a two-speed layout language:
- **Editorial mode:** larger whitespace, oversized type, fewer dominant elements.
- **Application mode:** denser grids, more cards, stronger utility chrome, tighter spacing.

---

# 3. Visual design tokens

These values intentionally approximate the raster evidence. They are **not** claimed to be the original CSS values.

## 3.1 Color tokens

```css
:root {
  --ink: #050505;
  --paper: #FDFCF3;
  --paper-warm: #FCF3C9;
  --yellow: #FCEE64;
  --yellow-strong: #FFE600;
  --pink: #FD699A;
  --blue: #69C9FC;
  --mint: #7FE5A5;
  --purple: #BE82FB;
  --white: #FFFFFF;
  --muted-ink: #6B6A63;
  --soft-ink: #9A988E;
  --dark-surface: #111111;
  --dark-panel: #191A1D;
}
```

**OBSERVED:** Black is a structural color, not merely a text color. It is used for the top navigation, outlines, dividers, shadows, and large footer/section bands.

**OBSERVED:** Warm cream/off-white is the primary page canvas.

**OBSERVED:** Accent colors are frequently used as large rectangular fills, not only as small highlights.

**INFERRED:** Keep the accent palette intentionally small. In most screens, use one dominant accent plus one or two supporting accents. Do not introduce additional gradients or a larger rainbow palette.

## 3.2 Border tokens

```css
:root {
  --border-thin: 1px;
  --border-ui: 2px;
  --border-heavy: 3px;
}
```

**OBSERVED:** Strong components repeatedly use a black outline approximately 2–3 px at desktop scale. Section separators can read as 1–2 px rules.

**INFERRED:** Default to 2 px for ordinary components and 3 px for hero/display objects. Prefer solid black borders. Do not replace them with low-opacity strokes.

## 3.3 Shadow tokens

```css
:root {
  --shadow-hard-sm: 3px 3px 0 var(--ink);
  --shadow-hard-md: 5px 5px 0 var(--ink);
  --shadow-hard-lg: 7px 7px 0 var(--ink);
}
```

**OBSERVED:** Cards and large objects often have a visible offset black extrusion/shadow. The shadow is hard-edged and directional rather than blurred.

**INFERRED:** Use the shadow as part of the object’s silhouette. Avoid `box-shadow: 0 10px 30px rgba(...)` unless a translucent overlay is specifically being built.

## 3.4 Radius tokens

```css
:root {
  --radius-none: 0px;
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-pill: 999px;
}
```

**OBSERVED:** Most cards remain square or nearly square. Pills are reserved for controls such as the mode switch, compact status tags, or floating action elements.

**INFERRED:** Do not globally apply `border-radius: 16px/24px`. Rounded corners must indicate a distinct control category.

## 3.5 Surface layering

Use this hierarchy:

1. **Page canvas:** warm paper/off-white.
2. **Structural band:** black.
3. **Primary content block:** paper or accent color + black border.
4. **Raised object:** same surface + offset black shadow.
5. **Floating selector/control:** dark translucent/solid pill + white selected state.

---

# 4. Layout and responsive system

## 4.1 Global shell

**OBSERVED:** The site uses a persistent black global navigation bar at the top. Brand/logo is on the left, primary navigation is centered, and utility actions are on the right.

**INFERRED implementation:**

```css
.site-header {
  min-height: 64px;
  padding-inline: 24px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  background: var(--ink);
  color: var(--white);
  border-bottom: 1px solid rgba(255,255,255,.12);
  position: sticky;
  top: 0;
  z-index: 100;
}
```

Do not make the header visually soft. Its black mass is a key compositional anchor.

## 4.2 Desktop geometry

**OBSERVED:** The reference is presented as a desktop browser experience with a wide content canvas. Primary grids frequently use 3–4 columns, while dashboard pages use side navigation plus content.

**INFERRED starting values:**
- Max content width: 1200–1400 px for desktop editorial sections.
- Outer page gutter: 24–48 px.
- Standard section spacing: 64–96 px.
- Dense application spacing: 12–24 px.
- Card gap: 12–16 px.
- Major grid gap: 16–24 px.

These are implementation starting points, not measured source values.

## 4.3 Grid behavior

**OBSERVED:**
- Hero content commonly splits into a text region and large visual/object region.
- The e-commerce preview uses three large category cards.
- Dashboard overview uses a sidebar, top control strip, KPI card row, and larger information cards below.
- Rows are visually aligned with repeated black borders and shared baselines.

**INFERRED:** Prefer explicit CSS Grid over highly fluid card layouts. The design benefits from visible alignment and column discipline.

Example:

```css
.editorial-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(360px, .9fr);
  gap: 32px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
```

## 4.4 Responsive behavior

**OBSERVED:** The supplied recording is desktop-focused; mobile behavior is not demonstrated.

**INFERRED:** Do not claim a mobile layout was observed. When implementing responsively:
- Collapse 3-column grids to 2 columns, then 1.
- Convert sidebars into a drawer or compact toolbar.
- Preserve 2 px borders and hard shadows.
- Reduce shadow offset before reducing border thickness.
- Keep the hero type dominant but allow controlled wrapping.
- Never compensate for mobile by adding rounded cards or gradients.

Recommended breakpoints:

```text
>= 1200px: full desktop geometry
768–1199px: compressed desktop/tablet geometry
< 768px: single-column or stacked geometry
```

These breakpoint values are inferred implementation defaults.

---

# 5. Typography system

## 5.1 Hierarchy

**OBSERVED:** Typography is one of the primary visual assets. Headlines are very large, black, and heavy. Body copy is smaller, restrained, and generally dark gray on paper backgrounds.

**INFERRED scale:**

```text
Display / hero: 64–96 px, weight 800–950, line-height 0.90–0.98
Section heading: 32–56 px, weight 750–900, line-height 0.95–1.05
Card heading: 20–28 px, weight 750–850
Body: 14–18 px, weight 400–600
UI label: 11–14 px, weight 650–800
Micro label: 9–11 px, weight 700–850, often uppercase
```

Use the smaller end of the scale as viewport width decreases.

## 5.2 Text treatment

**OBSERVED:**
- Bold headings often use sentence case.
- Small utility labels often use uppercase.
- Tracking is tight on display text.
- Some emphasized words receive accent color and/or underline treatment.

**INFERRED:**
- Display tracking: `-0.04em` to `-0.02em`.
- Micro labels: `0.06em–0.12em` letter spacing.
- Avoid thin display weights.
- Avoid italic-heavy editorial treatments.

## 5.3 Font choice

**OBSERVED:** The recording does not expose the exact font family with enough certainty to identify it reliably.

**INFERRED:** Use a heavy neutral grotesk/system sans as the nearest available match. Candidate stack:

```css
font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

The important properties are weight, width, line-height, and tracking—not a speculative recreation of an unknown source font.

---

# 6. Component specifications

## 6.1 Global navigation

**OBSERVED:**
- Black horizontal shell.
- Brand mark and wordmark at left.
- Several light-gray navigation labels.
- White rounded rectangular “Dashboard” action.
- Circular teal/green profile element.
- Small utility/theme icon on far right.

**INFERRED rules:**
- Header links are secondary to the brand and primary CTA.
- CTA uses a white fill, dark text, black/near-black border treatment, small radius.
- Do not turn all nav items into outlined chips.

## 6.2 Secondary design/navigation strip

**OBSERVED:** A second white/cream strip appears beneath the global header. It includes a brand lockup on the left and small yellow square icon tiles with labels on the right. A strong horizontal black divider anchors the strip.

**INFERRED rules:**
- Use icon tile + label pairs.
- Icon tile: square, yellow fill, black outline, hard shadow or offset depth.
- Keep labels concise and uppercase where appropriate.

## 6.3 Hero object / book mockup

**OBSERVED:** The hero visual uses a large yellow book/card-like object with a pink side strip, heavy black outline, offset shadow, and small floating pill labels. It reads like a physical object with stacked depth.

**INFERRED rules:**
- Treat large hero visuals as layered physical objects.
- Use 2–3 stacked shapes for dimensionality.
- Use one high-saturation fill and one secondary color.
- Add small attached labels instead of generic decorative dots.

Pseudo-structure:

```text
Hero visual
├── back layer / pink spine
├── main yellow cover
├── black border
├── hard offset shadow
└── 1–3 attached micro labels
```

## 6.4 KPI cards

**OBSERVED:** Dashboard screens use a row of four colored metric cards: yellow, blue, mint/green, and pink. Each card has an uppercase metric label, large number, and small trend indicator.

**INFERRED rules:**
- Keep KPI cards visually uniform in dimensions.
- Use one flat accent fill per card.
- Border: 2–3 px black.
- Shadow: 4–5 px black offset.
- Number: bold, high contrast.
- Supporting metrics stay visually secondary.

## 6.5 Dashboard sidebar

**OBSERVED:** A light/cream sidebar sits on the left with a search/filter field, highlighted yellow current section, nested navigation, and a storage/plan card near the bottom.

**INFERRED rules:**
- Current navigation state should be unmistakable via yellow fill + black frame.
- Sidebar is dense but readable.
- Nested items should use indentation rather than extra color.
- Avoid hiding the active state behind subtle gray changes.

## 6.6 Search / toolbar controls

**OBSERVED:** E-commerce and application pages use wide bordered search fields paired with rectangular actions. Filter tabs are compact outlined blocks, with the selected option commonly filled yellow.

**INFERRED rules:**
- Search field: cream/white background, black 2 px border, rectangular geometry.
- Action button: yellow or another accent, same border system.
- Filter tabs should preserve the same silhouette language.

## 6.7 E-commerce category cards

**OBSERVED:** Three large cards present category imagery/iconography inside purple, blue, and yellow panels. Each card has a cream information footer with a small promo tag and bold category title.

**INFERRED rules:**
- Split card into **visual field + information field**.
- The visual field may use a single oversized icon rather than a photo.
- Preserve thick dividing lines.
- Promo badge should be small, boxed, and high contrast.

## 6.8 Mode selector

**OBSERVED:** A persistent floating segmented control sits around the lower center of the viewport. It has three options: `Marketing`, `Application`, `E-commerce`. The control uses a dark translucent/gray pill, with the active option rendered as a white inner pill.

**INFERRED rules:**

```css
.mode-switch {
  display: inline-flex;
  padding: 5px;
  background: rgba(70,70,70,.9);
  border: 0;
  border-radius: 999px;
}

.mode-switch__active {
  background: var(--white);
  color: var(--ink);
  border-radius: 999px;
  box-shadow: 0 1px 0 rgba(0,0,0,.15);
}
```

Placement should remain visually stable near the bottom-center of the showcased preview area. It must not feel like ordinary page content.

## 6.9 Floating information control

**OBSERVED:** A circular dark gray information/help control appears near the lower-right of the preview area.

**INFERRED rules:**
- Circular form is an intentional exception to the generally square vocabulary.
- Keep icon simple and high contrast.
- Do not add a large drop shadow.

## 6.10 Dark section band

**OBSERVED:** After showcased UI sections, the page frequently transitions into a full-width black section containing large white copy such as “Build where you want”.

**INFERRED rules:**
- Use full-bleed black bands as major section separators.
- Headline should be white and heavy.
- Supporting copy can be gray/low-contrast white, but keep readability compliant.
- Do not add gradients to the black band.

---

# 7. UX and interaction rules

## 7.1 Primary mode-switch behavior

**OBSERVED:** Switching among `Marketing`, `Application`, and `E-commerce` changes the large showcased interface. The active tab moves visually from one option to another. At least some mode changes pass through a dark loading/skeleton state before the next UI settles.

**INFERRED interaction model:**

```text
User selects mode
→ pressed/active state updates immediately
→ preview enters loading/skeleton state
→ new preview content resolves
→ skeleton fades/replaces content
→ selected mode remains visually anchored
```

## 7.2 Loading state

**OBSERVED:** The recording includes a dark loading scene consisting of dark panels, long horizontal bars, and large skeleton rectangles before the content resolves.

**INFERRED rules:**
- Skeleton should use near-black/dark-gray surfaces, not the final page palette.
- Skeleton geometry should match the final layout’s major regions.
- Use low-intensity opacity differences rather than animated gradients if the reference appearance is being matched closely.
- Do not use a colorful spinner when a structural skeleton better matches the source.

## 7.3 Navigation and content states

**OBSERVED:** Dashboard screens expose clear active states and nested navigation. Search/filter controls visually separate all/active/draft/archived-like states.

**INFERRED rules:**
- Active state = accent fill + strong black outline.
- Inactive state = paper/white fill + outline.
- Disabled state should reduce contrast without removing the structural border.
- Focus state should add an unmistakable black outline/ring, not only a color shift.

## 7.4 Affordance hierarchy

**OBSERVED:** Controls are made obvious through shape, color, and border weight rather than subtle hover-only cues.

**INFERRED:** A user should be able to identify the primary action from a static screenshot. Hover must enhance, not create, discoverability.

---

# 8. Animation and motion system

## 8.1 Motion philosophy

**OBSERVED:** Motion exists primarily to transition between showcased layouts and communicate state changes. The reference is not driven by constant decorative motion.

**INFERRED:** Favor short, punchy transitions with visible state changes. Motion should feel physical and deliberate, not floaty.

## 8.2 Mode-switch transition

**OBSERVED:** After selecting another showcase mode, a dark skeleton/loading representation appears before the new content resolves.

**INFERRED implementation recipe:**

```text
T0: selected tab changes
T0–120ms: active pill position/size interpolates
T0–180ms: old preview begins fading or is replaced
T~120–350ms: skeleton becomes visible
T~350–650ms: new content enters
T~650–850ms: settle all transforms/opacity
```

Recommended easing:
- UI state: `cubic-bezier(.2,.8,.2,1)`
- Physical snap: `cubic-bezier(.16,1,.3,1)`

These durations are **INFERRED**, not measured source timings.

## 8.3 Micro-interactions

**OBSERVED:** The reference repeatedly uses hard, bounded UI objects and selected/inactive states. The recording does not clearly expose a full inventory of hover animations for every button.

**INFERRED rules:**
- Button hover: translate `-1px` to `-2px` or reduce shadow offset slightly.
- Button press: translate `2px` toward the shadow direction and reduce shadow offset.
- Avoid elastic overshoot.
- Avoid 3D rotation, blur, glow, or liquid movement.

Example:

```css
.button {
  transform: translate(0,0);
  box-shadow: 4px 4px 0 var(--ink);
  transition: transform 120ms ease, box-shadow 120ms ease, background-color 120ms ease;
}

.button:hover {
  transform: translate(-1px,-1px);
  box-shadow: 5px 5px 0 var(--ink);
}

.button:active {
  transform: translate(3px,3px);
  box-shadow: 1px 1px 0 var(--ink);
}
```

## 8.4 Section entrance motion

**OBSERVED:** The recording shows content changing as the page is scrolled and/or as different showcased interfaces appear. It does not provide reliable evidence for elaborate scroll-triggered choreography.

**INFERRED:** Use restrained reveal motion only:
- opacity: `0 → 1`
- translateY: `8–20px → 0`
- duration: `250–450ms`
- stagger: `40–80ms`

Do not introduce parallax, large rotations, or perpetual floating motion unless the source demonstrates it.

## 8.5 Hero object motion

**OBSERVED:** The hero contains layered physical-looking elements and small attached labels, but the recording does not prove continuous looping animation for those objects.

**INFERRED:** Treat the hero as mostly static. Optional micro-motion may be used only on interaction/focus and should remain subtle.

## 8.6 Scroll behavior

**OBSERVED:** The page is vertically scrollable and the showcased content occupies a substantial viewport region before a black section follows it.

**INFERRED:** Do not hijack wheel/touch scrolling. Use ordinary document flow or native smooth scrolling. Persistent controls can remain visually anchored without changing the user’s scroll physics.

## 8.7 Reduced motion

Respect `prefers-reduced-motion: reduce` by removing non-essential transform/opacity choreography and keeping state changes immediate.

---

# 9. Accessibility requirements

Accessibility must preserve the visual language instead of weakening it through insufficient contrast or hidden focus states.

1. Maintain WCAG-compliant text contrast for body/UI text. Accent blocks are not an excuse for low-contrast text.
2. Keyboard focus must be clearly visible. Use a black 2–3 px outline or another high-contrast ring.
3. Do not use color alone to indicate active/inactive state; pair accent fill with label, position, border, or icon differences.
4. Ensure large display headlines remain readable when wrapped on smaller screens.
5. Maintain minimum practical hit targets for compact controls; target approximately 44 px interactive height where feasible.
6. Preserve semantic buttons for actions and tabs/segmented controls for switching views.
7. Respect reduced-motion settings.
8. Icons must have accessible labels when they represent actions.

---

# 10. Implementation guidance for an AI coding agent

## 10.1 Component architecture

Use reusable primitives rather than hard-coding each screen:

```text
<AppShell>
  <GlobalHeader />
  <ReferencePreview>
    <SecondaryHeader />
    <PreviewContent mode={mode} />
    <ModeSwitch />
    <InfoButton />
  </ReferencePreview>
  <DarkSection />
</AppShell>
```

Suggested preview variants:

```text
PreviewContent
├── MarketingPreview
├── ApplicationPreview
└── EcommercePreview
```

## 10.2 Tokenize before styling

Create CSS variables for:
- palette
- border widths
- hard shadows
- radii
- spacing
- typography
- z-index layers
- motion timings

Do not copy arbitrary one-off values across components.

## 10.3 State-driven rendering

The mode switch should be stateful, not a fake decorative control.

Recommended data model:

```ts
type PreviewMode = 'marketing' | 'application' | 'ecommerce';

interface PreviewState {
  mode: PreviewMode;
  loading: boolean;
}
```

On mode change:
1. Update the selected state.
2. Enter loading only if the content transition requires it.
3. Render structural skeleton.
4. Resolve the new preview.
5. Settle into final state.

## 10.4 Skeleton construction

Skeleton geometry should mirror the target preview:

```text
dark surface
├── top line / header bar
├── title block
├── wide content rows
└── 3 large content blocks
```

Avoid generic circular spinners if structural loading can communicate the transition better.

## 10.5 Hard-shadow component primitive

Create one reusable “brutal surface” primitive or utility class:

```css
.brutal-surface {
  border: 2px solid var(--ink);
  box-shadow: 5px 5px 0 var(--ink);
}
```

Then vary only fill, padding, and shadow size when necessary.

## 10.6 Layered object primitive

For hero/editorial objects, use pseudo-elements or nested layers rather than bitmap effects:

```css
.object-card {
  position: relative;
  border: 3px solid var(--ink);
  background: var(--yellow-strong);
  box-shadow: 7px 7px 0 var(--ink);
}

.object-card::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 -16px;
  width: 16px;
  background: var(--pink);
  border: 3px solid var(--ink);
}
```

Adapt dimensions to the composition instead of making every object identical.

## 10.7 Interaction implementation

Each interactive component should have explicit states:

```text
default
hover
focus-visible
active/pressed
selected
loading
disabled
```

Only implement states that make semantic sense for that component.

---

# 11. Do / Don’t rules

## DO

- Use black as a major structural mass.
- Use warm cream/paper as the primary canvas.
- Use saturated yellow/pink/blue/mint/purple blocks strategically.
- Use 2–3 px black borders on primary bounded components.
- Use hard offset black shadows.
- Keep most cards square or nearly square.
- Make display typography heavy and large.
- Use explicit grid alignment.
- Make active controls visually obvious.
- Use skeleton loading when a layout swap needs transition feedback.
- Keep motion short, functional, and physical.
- Reuse one design system across marketing, application, and e-commerce surfaces.

## DON’T

- Do not turn the system into generic “cute brutalism.”
- Do not add gradients without direct evidence.
- Do not use soft blurred shadows as the primary elevation model.
- Do not round every component.
- Do not use excessive glassmorphism, frosted panels, neon glow, or glossy 3D effects.
- Do not add decorative doodles merely because the design is labeled Neobrutalist.
- Do not animate every element.
- Do not use large springy overshoots, constant bobbing, or attention-seeking parallax.
- Do not hide important state changes behind subtle color-only changes.
- Do not invent mobile behavior as if it were observed in the video.
- Do not copy browser chrome, the recording timer, capture controls, or other recording artifacts into the product UI.

---

# 12. Design-drift prevention rules

The AI agent must treat these as hard constraints.

1. **Reference first:** When a choice is ambiguous, prefer the closest choice to the visible reference rather than a fashionable alternative.
2. **No style injection:** Never introduce gradients, 3D glass, decorative blobs, excessive rounding, or pastel palettes unless explicitly requested or directly supported by new reference evidence.
3. **No component inflation:** Do not invent extra cards, toolbars, floating widgets, badges, or decorative controls solely to make the UI feel “more designed.”
4. **No animation inflation:** A missing animation is preferable to an invented animation that changes the personality of the interface.
5. **Preserve silhouette:** Black borders, hard shadows, rectangular blocks, and the warm-paper canvas are more important than ornamental detail.
6. **Preserve palette:** Use the small observed accent palette rather than adding arbitrary brand colors.
7. **Preserve hierarchy:** Large black display type, strong section bands, and high-contrast controls must remain dominant.
8. **Separate observed from inferred:** Never present an inferred implementation value as if it were measured from the source.
9. **Ignore capture artifacts:** Browser bars, video recorder UI, cursor overlays, and timing controls are not design references.
10. **Build reusable primitives:** A new screen should look like the same product family without duplicating code or inventing new styling paradigms.

---

# 13. AI execution checklist

Before implementation:

- [ ] Identify the page mode: editorial/marketing, application/dashboard, or e-commerce.
- [ ] Apply the global black header and warm-paper canvas.
- [ ] Load the restricted accent palette.
- [ ] Apply heavy display typography.
- [ ] Set the border and hard-shadow tokens before creating components.
- [ ] Build the main grid with explicit alignment.
- [ ] Add component states before animation.
- [ ] Add the mode switch if the interface is part of a multi-preview showcase.
- [ ] Add a structural skeleton for mode transitions where appropriate.
- [ ] Verify that interactive states are visibly differentiated.
- [ ] Verify focus visibility and reduced-motion behavior.
- [ ] Remove anything that does not contribute to hierarchy, interaction, or reference fidelity.

Before delivery:

- [ ] The page reads immediately as the same Neobrutalist system.
- [ ] Black is structural and accents are intentional.
- [ ] Borders are solid and visually meaningful.
- [ ] Shadows are hard, not blurred.
- [ ] Corners are restrained.
- [ ] Typography is heavy and tightly controlled.
- [ ] Motion is functional and short.
- [ ] No unsupported decorative style has been introduced.
- [ ] All observed major characteristics have an implementation rule.

---

# 14. Reference-to-implementation mapping

| Reference observation | Implementation rule | Evidence |
|---|---|---|
| Black global header | Persistent dark structural header | OBSERVED |
| Warm off-white page canvas | Use `--paper` as default background | OBSERVED |
| Thick black component outlines | Default 2–3 px solid black border | OBSERVED + INFERRED sizing |
| Hard offset shadows | Use 3–7 px zero-blur black offsets | OBSERVED + INFERRED sizing |
| Large black hero text | Heavy 800–950 display weight | OBSERVED + INFERRED scale |
| Accent word treatment | Use yellow/olive accent + underline selectively | OBSERVED |
| Yellow/pink/blue/mint/purple blocks | Restrict accent palette to a small set | OBSERVED |
| Rectangular card geometry | Default low-radius cards | OBSERVED |
| Rounded segmented switch | Use pill only for mode selector | OBSERVED |
| Fixed bottom-center mode selector | Position relative to preview viewport | OBSERVED |
| Small circular info button | Use simple circular helper action | OBSERVED |
| 3-column e-commerce category layout | CSS Grid with 3 equal columns on desktop | OBSERVED + INFERRED implementation |
| 4-card dashboard KPI row | Uniform metric cards with colored fills | OBSERVED |
| Dashboard left sidebar | Dense fixed/rail navigation on desktop | OBSERVED |
| Active navigation uses yellow | Accent fill + black border for active state | OBSERVED |
| Search/filter controls | Rectangular bordered controls with strong selected states | OBSERVED |
| Dark loading skeleton | Structural dark skeleton during preview swap | OBSERVED |
| Mode switch changes showcased UI | State-driven preview variant | OBSERVED |
| Content resolves after loading | Transition from skeleton to final content | OBSERVED |
| Limited evidence for hover | Do not fabricate elaborate hover choreography | OBSERVED limitation + INFERRED rule |
| Limited evidence for mobile | Implement responsive behavior as inference only | OBSERVED limitation |
| Browser/capture overlays | Exclude from design system | EXCLUDED |

---

# 15. Reference analysis notes and confidence boundaries

## Directly supported by the video

- The black top navigation shell.
- The warm paper/cream primary canvas.
- Strong black outlines and hard-offset depth treatment.
- Saturated yellow, pink, blue, mint, and purple surfaces.
- Heavy large-format typography.
- Secondary navigation/tool strips with icon tiles.
- Editorial hero composition with a layered yellow/pink “book” object.
- KPI/dashboard screen with dense boxed information cards.
- E-commerce screen with search, navigation, category cards, and accent panels.
- Persistent `Marketing / Application / E-commerce` mode selector.
- Dark skeleton/loading states during showcase transitions.
- Large black content sections with white headings.

## Intentionally not asserted as exact facts

- Exact source font family.
- Exact CSS pixel values.
- Exact original breakpoints.
- Exact easing functions.
- Exact animation durations in milliseconds.
- Exact component implementation framework.
- Exact backend/loading architecture.
- Full mobile interaction model.
- Hover animations not clearly captured in the recording.

When an AI agent has access to a higher-resolution source, use the same evidence/inference separation and update these values only where the new evidence supports them.

---

# 16. Final agent directive

Build the interface as a **disciplined Neobrutalist system**, not as a collection of stylistic tricks.

The target visual sentence is:

> **Warm paper + black structural geometry + saturated color blocks + oversized heavy type + hard offset depth + obvious controls + restrained physical motion.**

When forced to choose between “more decoration” and “more structural fidelity,” choose structural fidelity.

When forced to choose between “smooth modern UI conventions” and the reference’s visible brutalist silhouette, choose the reference.

When a behavior is not clearly demonstrated in the source, label it as inference and implement the simplest behavior consistent with the reference rather than inventing complexity.
