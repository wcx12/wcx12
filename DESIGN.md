---
name: Chenxu Wang (wcx12)
description: A bilingual research fieldnotes site with reader-controlled figures and printed plates.
colors:
  accent: "#1e3670"
  rust: "#a6411d"
  paper: "#fffefa"
  ink: "#182236"
  muted: "#4d5a70"
  rule: "#d5dbe6"
typography:
  display:
    fontFamily: "Newsreader, Georgia, 'Songti SC', 'Noto Serif CJK SC', SimSun, serif"
    fontSize: "clamp(3.3rem, 4.9vw, 4.55rem)"
    fontWeight: 500
    lineHeight: 0.94
    letterSpacing: "-.045em"
  headline:
    fontFamily: "Newsreader, Georgia, 'Songti SC', 'Noto Serif CJK SC', SimSun, serif"
    fontSize: "clamp(2.6rem, 5vw, 4.15rem)"
    fontWeight: 550
    lineHeight: 1.1
    letterSpacing: "-.032em"
  title:
    fontFamily: "Newsreader, Georgia, 'Songti SC', 'Noto Serif CJK SC', SimSun, serif"
    fontSize: "clamp(1.25rem, 1.9vw, 1.5rem)"
    fontWeight: 560
    lineHeight: 1.3
    letterSpacing: "-.012em"
  body:
    fontFamily: "Newsreader, Georgia, 'Songti SC', 'Noto Serif CJK SC', SimSun, serif"
    fontSize: "clamp(1.075rem, 1.6vw, 1.2rem)"
    fontWeight: 400
    lineHeight: 1.72
  body-zh:
    fontFamily: "'Space Grotesk', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "clamp(1.015rem, 1.35vw, 1.12rem)"
    fontWeight: 400
    lineHeight: 1.92
  label:
    fontFamily: "'Space Grotesk', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  nav:
    fontFamily: "'Space Grotesk', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "0.95rem"
    fontWeight: 500
    lineHeight: 1.35
rounded:
  figure: "2px"
  action: "5px"
spacing:
  space-1: "0.25rem"
  space-2: "0.5rem"
  space-3: "0.75rem"
  space-4: "1rem"
  space-6: "1.5rem"
  space-8: "2rem"
components:
  navigation:
    textColor: "{colors.ink}"
    typography: "{typography.nav}"
  navigation-current:
    textColor: "{colors.accent}"
  publication-action:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
    rounded: "{rounded.action}"
    padding: "8px 18px"
  publication-action-hover:
    backgroundColor: "{colors.ink}"
  text-action:
    textColor: "{colors.accent}"
  figure-control:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.figure}"
    padding: "0.4rem 0.85rem"
  research-row:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "1.7rem 0"
  article-tag:
    textColor: "{colors.accent}"
    typography: "{typography.label}"
---

# Design System: Chenxu Wang (wcx12)

## Overview

**Creative North Star: "Research Fieldnotes, printed like a small book"**

The site reads as a bound set of fieldnotes: a serif text column, fine rules, printed colour plates and data figures that sit next to the question they answer. Keep the page still. The reader changes a research variable and checks the diagram, readout and explanation against each other.

**Key Characteristics**

- Serif titles and prose; compact sans-serif labels; monospaced code and tabular numerals
- Open rows and sections separated by a single hairline rule on one paper surface
- Printed plates and illustrations are visibly distinct from measured data figures
- Direct links from each finding to its source, and a static, readable default state without JavaScript

## Colors

`site-tokens.css` defines six roles on `:root`: paper `#fffefa`, ink `#182236`, muted `#4d5a70`, rule `#d5dbe6`, accent `#1e3670` and rust `#a6411d`. Accent (deep navy) marks links, selected controls and reference points. Rust marks moving points, comparisons, missing values and focus accents. Warm (`data-theme="warm"`: paper `#faf3e5`, ink `#352b20`, accent `#785013`, rust `#97351c`) and Black & White (`data-theme="mono"`, greys only) remap the same roles. The default theme is stored under the legacy key `neon`; `theme-init.js` applies the saved choice before paint.

**The Monochrome Rule.** Pair colour with labels, outlines, fills or distinct marks (open circle versus solid dot) so every comparison survives in the Black & White theme and in print.

## Typography

Self-hosted woff2 faces: Newsreader for English prose and headings, Space Grotesk for UI labels and Chinese paragraphs, JetBrains Mono for code, paths and tabular numbers. Chinese headings use the system Songti / Noto Serif stack with extra leading; set `lang` on the document and on every passage that switches language. Reserve the display size for the home-page name.

## Layout

The home page is an editorial two-column grid: name, role, research direction and education on the left; the full-bleed night plate on the right; the scene controls and data panel sit below. Index pages use a narrower measure than the home grid; topic and paper detail pages pair a header with the result figure or table (`paper-result`, `ref-figure`). Narrow screens stack the home columns, move publication links below the summary, collapse the main navigation into a labelled menu, and let charts reflow by **container** width (`container-type: inline-size` on `ref-figure` and the example blocks) rather than viewport.

## Elevation & Depth

One paper surface. A dark hairline or top rule opens each major section; soft shadows are reserved for plates and overlays such as the mobile menu. Plates and example figures keep thin borders and generous internal padding so they read as printed inserts.

## Shapes

Keep rows, table rules and plot bars square. Corners stay nearly square (`2px` on figures and plates, `5px` on actions). The registration plot uses open circles for the reference set and solid dots for the moving set.

## Figures, Plates and Examples

- **Data figures and result tables** (`scripts/research-figures.mjs`, `scripts/semantic-comparison.mjs`, `assets/figures.css`, `assets/figures.js`): measured values from the linked paper, with caption, source line and scope note. Start in a readable static state; controls (`select`, toggle, slider) update the chart, readout and explanation together without requiring scroll to play. Keep one 0–100% scale across recall datasets.
- **Concept plates** (`scripts/research-plates.mjs`, class `research-plate`): labelled schematic drawings of a research question on the index pages. They are illustrations, not results, and are hidden from assistive technology as decorative.
- **Teaching plates** (`scripts/lesson-plates.mjs`, class `lesson-plate`): diagrams paired with a lesson title and question; they stay illustrative and carry no measured claims.
- **Home plate** (`scripts/landing-plate.mjs`, `figure.recall.plate`): a four-layer colour print whose layers show through the scene switch (`data-scene="night" | "sun" | "rain" | "city"`). Each scene has its own short caption; the plotted data panel answers a separate question and must keep its source line.
- **Offline examples**: the engineering exercise (`scripts/job-example.mjs`, `.job-thread-svg`, `.job-listing`, `.job-result`) is explicitly fictional and marked as such; its listings are never shown as project results. The `major-intel` story (`scripts/project-story.mjs`, `figure.mi-example` with `svg.mi-diagram`) is an offline routing example run with `--no-execute`; it states the missing fields of one input and never shows admission results or implies a database query.
- **Registration figure** (`figure.alignment` in `scripts/portfolio-sections.mjs`): the Stanford Bunny demo draws the same scan in two poses once `alignment.js` is ready and the point data has loaded. Without JavaScript or when the data fails, the canvas falls back to the static `assets/bunny-still.webp`. The still image samples `#006968` and `#c74d1a`, so the non-ready legend dots use those values in every theme and take `grayscale(1)` in mono. The ready demo keeps its theme-aware `--align-ref` and `--align-scan` colours. The slider caption appears only while `data-ready="true"`, and print and no-JavaScript states show the static caption about the known transformation and the unknown pose.

**The Provenance Rule.** Do not present a simulated, fictional or illustrative example as a measured result. Revised numbers, figures and examples are changed in their source modules and content data, never in generated HTML.

## Components

- **Navigation.** Underline the current section and hovered links; keep a visible keyboard focus outline; preserve the current page when switching languages (Chinese pages live under `/zh/`). All paths stay under the GitHub Pages base `/wcx12/`.
- **Research rows and cards.** Link the plate, title and question together. On a paper page, fill the DOI action and underline secondary actions; keep companion-code links separate.
- **Reader controls.** Scene buttons on the home plate, figure selects and the pose slider disclose their state through text and ARIA; the alignment slider describes progress through a known transformation, not a measured accuracy. Keep controls keyboard reachable with native focus.
- **Motion.** `site-motion.js` reads the footer switch (`data-motion-setting`, saved as `wcx12-motion`) and `prefers-reduced-motion`. With motion off, pages do not animate, blog covers render their static frame, and the replay button is not started; controls still respond immediately.
- **Writing covers.** Blog cards draw a canvas cover per post (`blog-src/assets/cover-drawings.js`); with motion on, a replay button redraws it. Covers are decorative and hidden in print.

## Print and No-JavaScript

Print hides site navigation and canvas covers, keeps the article measure and tables, and avoids splitting results across pages. Without JavaScript the pages remain readable: figures show their static markup and notes, and the `major-intel` story includes a `<noscript>` alternative.

Print rules define one named page, `wc-home`, for the home booklet with 10 mm vertical and 12 mm horizontal margins. Other pages and the CV keep the default page box.

Only the writing pages load `assets/reading.css` on their own. The remaining pages use `assets/editorial.css`. Shared styles for navigation and colour roles live in `assets/site-nav.css` and `assets/site-tokens.css`.

At 980 px and below the home page stacks into one column and sets the keyboard and reading order to name, research direction, the plate, then the remaining text.

Forced-colors rules keep figure tracks, legend dots and the alignment view distinguishable with system colours or fixed colours and `forced-color-adjust: none`.

## Share Previews

Social images are 1200 × 630 PNGs in `assets/og-{name}.png` (English) and `assets/og-{name}-zh.png` (Chinese). The blog uses one shared `og-blog.png` for both languages because a post page can show the Chinese original. `scripts/detail-previews.mjs` maps each detail slug to its section and image path; `homepage-i18n.js` holds the home image paths and alt text. `scripts/share-views.mjs <port>` (against a built site served at `/wcx12/`) opens each route with reduced motion and the default theme, builds a `.og-sheet` excerpt from cloned page nodes (copying canvas pixels for the writing cover), applies preview-only CSS, asserts that every visible HTML element and outer SVG stays inside the padded 1200 × 630 frame without clipped text or tiny type, and writes the PNGs. Re-run it whenever page copy, figures or styles change, then rebuild so the versioned asset links pick up the new files. The preview script never edits site pages.

## Do's and Don'ts

- **Do** check narrow layouts in both languages with the keyboard.
- **Do** check that sources and results remain readable in print and without JavaScript, and that all three themes keep comparisons distinguishable.
- **Do** keep decorative SVG and canvas covers out of the accessibility tree, and give every control an accessible name.
- **Don't** present a simulated, fictional or illustrative example as a measured result.
- **Don't** animate page changes, require scrolling to play a figure, or add external resources.
