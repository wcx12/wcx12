---
name: Chenxu Wang (wcx12)
description: A bilingual research portfolio with reader-controlled figures.
colors:
  accent: "#076d63"
  rust: "#a6411d"
  paper: "#fffefa"
  ink: "#192b32"
  muted: "#526569"
  rule: "#d1dcd9"
typography:
  display:
    fontFamily: "Newsreader, Georgia, 'Songti SC', 'Noto Serif CJK SC', SimSun, serif"
    fontSize: "clamp(3.6rem, 5.5vw, 4.9rem)"
    fontWeight: 520
    lineHeight: 1.02
    letterSpacing: "-.038em"
  headline:
    fontFamily: "Newsreader, Georgia, 'Songti SC', 'Noto Serif CJK SC', SimSun, serif"
    fontSize: "clamp(2.6rem, 5vw, 4.15rem)"
    fontWeight: 550
    lineHeight: 1.1
    letterSpacing: "-.032em"
  title:
    fontFamily: "Newsreader, Georgia, 'Songti SC', 'Noto Serif CJK SC', SimSun, serif"
    fontSize: "clamp(1.35rem, 2.1vw, 1.78rem)"
    fontWeight: 550
    lineHeight: 1.26
    letterSpacing: "-.014em"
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
  figure: "4px"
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
  alignment-range:
    height: "44px"
    width: "100%"
  alignment-action:
    textColor: "{colors.accent}"
    rounded: "{rounded.action}"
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

**Creative North Star: "The Illustrated Research Paper"**

Take a cue from Distill. Put the question, figure and explanation close enough that a reader can check one against the others.

Keep the page still. Let the reader change a research variable and see its effect in the diagram and the accompanying text.

**Key Characteristics**

- Serif titles and compact sans-serif labels
- Open rows separated by fine rules
- Direct links from each finding to its source

## Colors

Use the six roles in `site-tokens.css`. Deep teal marks links, selected controls and reference points. Rust marks moving points, comparisons and focus. Set ink on ivory paper, with slate for metadata and pale rules between entries. Warm and Black & White remap these roles. The stored key `neon` means Default.

**The Monochrome Rule.** Pair color with labels, outlines or distinct marks so every comparison survives in grayscale.

## Typography

Reserve the display size for the author’s name on wide screens. Set English prose in Newsreader and UI text in Space Grotesk. Use JetBrains Mono for code and tabular numerals for changing measurements.

Set `lang` on the document and on passages that change language. Chinese headings use the serif stack with extra leading. Chinese paragraphs use PingFang SC or Microsoft YaHei. The body tokens describe full articles in `assets/reading.css`.

## Layout

Center the home page at 90% width up to 69rem. Use 61rem for indexes and 48rem for topic and paper details. Limit article prose to 43rem and let figures and tables use the wider column.

In `site-nav.css`, the menu collapses at 1023px. In `assets/editorial.css`, the home page moves publication links below the summary at 960px and stacks the introduction at 740px. In `assets/figures.css`, charts reflow at a **container** width of 26rem.

## Elevation & Depth

Use a single paper surface. A dark hairline opens each major section. Reserve shadows for overlays such as the mobile menu and glossary popovers.

## Shapes

Keep rows and plot bars square. Soften the corners of buttons and selects. Use open circles and solid dots to distinguish reference and moving points in the planar registration plot.

## Components

- **Navigation.** Underline the current section and hovered links. Keep a visible keyboard focus outline and preserve the figure anchor when switching languages.
- **Research rows.** Link the chart and summary together. Keep DOI and code links separate. On a paper page, fill the DOI action and underline secondary links.
- **Research figures.** Start with a readable static state. Label the data source or illustrative assumptions. Keep the readout and explanation in sync with each control in `assets/figures.js`. Use the same 0–100% scale across recall datasets.
- **Alignment.** Reserve space for the still image and controls while the scan loads. The slider changes a known pose. Its percentage describes progress through that transformation.
- **Motion.** Respect the footer switch and system preference through `site-motion.js`. Keep manual changes immediate and available with reduced motion.

## Do's and Don'ts

- **Do** check narrow layouts in both languages with the keyboard.
- **Do** check that sources and results remain readable in print and without JavaScript.
- **Don't** present a simulated example as a measured result.
- **Don't** animate page changes or require scrolling to play a figure.
