---
name: Peer-ly Beloved
description: An illustrated editorial welcome for Scribbld coworkers.
colors:
  primary: "#a63f30"
  vermilion-hover: "#843226"
  mustard: "#eaba55"
  moss: "#dce1cc"
  step-yellow: "#efd384"
  step-blue: "#c4d2e0"
  step-red: "#edb3a4"
  focus-blue: "#315ca6"
  paper: "#f5efe3"
  ink: "#25211c"
  muted-ink: "#63564c"
  paper-rule: "#cfc4b2"
  clubs-paper: "#ede1cd"
  print-paper: "#fffaed"
  sign-in-paper: "#fff9ed"
  field-paper: "#fffaf0"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "6rem"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "5.35rem"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1rem"
  navigation:
    fontFamily: "Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.84rem"
    fontWeight: 700
  action:
    fontFamily: "Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.89rem"
    fontWeight: 750
  caption:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "1rem"
    fontWeight: 600
rounded:
  field: "0.45rem"
  lightbox: "0.8rem"
  pill: "100px"
spacing:
  minimum-gutter: "1.2rem"
  maximum-fluid-gutter: "4.5rem"
  content-max: "78rem"
  step-gap: "0.75rem"
  print-mat: "0.48rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "0.65rem 1.14rem"
    height: "3.15rem"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-hover}"
  button-microsoft:
    backgroundColor: "{colors.sign-in-paper}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "0.65rem 1.14rem"
    height: "3.15rem"
  top-navigation:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.navigation}"
    height: "4.6rem"
  process-card:
    backgroundColor: "{colors.step-yellow}"
    textColor: "{colors.ink}"
  process-card-blue:
    backgroundColor: "{colors.step-blue}"
  process-card-red:
    backgroundColor: "{colors.step-red}"
  photo-print:
    backgroundColor: "{colors.print-paper}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    padding: "{spacing.print-mat}"
  gallery-arrow:
    textColor: "{colors.ink}"
    height: "2.85rem"
    width: "2.85rem"
  photo-lightbox:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lightbox}"
  preview-input:
    backgroundColor: "{colors.field-paper}"
    rounded: "{rounded.field}"
    height: "3rem"
---

# Peer-ly Beloved

## Overview

**Creative North Star** — “An illustrated welcome for familiar strangers”

The supplied welcome screenshot and exported HTML establish the composition, wordmark, and palette. The accompanying design PDF supplies the archetype illustrations. Warm ivory, dark ink, vermilion italic type, and three hand-drawn characters give the cover the feel of a printed editorial. A moss-green photo wall turns everyday agency moments into captioned prints.

**Key Characteristics**

- Upright ink headlines with vermilion italic emphasis.
- Full-width paper color bands around a shared content alignment.
- Reference artwork on the cover and recurring archetype illustrations through the quiz and personality card.
- Overlapping photo prints that straighten and lift under a fine pointer.

## Colors

### Primary

Use warm vermilion for primary actions, italic headline emphasis, the wordmark asterisk and serif suffix, and club icons. The primary action deepens on hover.

### Secondary

Mustard marks the full-width interlude. The three step cards move from soft yellow through powder blue to salmon. The muted moss band sits behind the photo prints. Blue identifies keyboard focus throughout the welcome page.

### Neutral

Ivory carries the main page. Ink anchors headlines and controls, muted ink carries supporting copy, and a paper-colored rule divides the header and footer. The clubs sit on warmer paper. Photo mats, the Microsoft action, and preview fields each use a lighter paper surface.

## Typography

Locally bundled upright and italic Baskervville set the display and section headings. Both use a compact line height and tight tracking. The cover display scales from `3.1rem` to `6rem` above 640px and from `2.55rem` to `4.1rem` at smaller widths. General section headings use `clamp(2.8rem, 5.8vw, 5.35rem)`. Baskervville italics also appear in the wordmark, cover asides, step numerals, and photo captions.

Plus Jakarta Sans carries body copy, navigation, labels, and actions. The cover description stays within `38ch`. Club descriptions stay within `42ch`.

## Layout

The welcome page uses a shared inline gutter of `max(clamp(1.2rem, 5vw, 4.5rem), calc((100% - 78rem) / 2))`. The gallery track uses this same inset for its first print and scroll snap. Its photos continue to the viewport edge. The cover and closing invitation are centered. The process, gallery, clubs, and preview sign-in are left aligned. The mustard, gallery, and clubs backgrounds span the viewport.

At 640px and below, the header links move to a second row, the steps become numbered rows, and the clubs and preview sign-in stack in one column. Gallery prints use `min(66vw, 16rem)` so the next print can peek into view. At 355px and below, hero actions take the full width and gallery controls can wrap. The cover action group can also wrap above that breakpoint when space is tight.

## Elevation & Depth

Paper bands and thin rules establish most of the depth. The photo wall adds soft shadows below the physical-looking prints. The resting print shadow is `0 12px 24px #170a0752`. It deepens to `0 18px 32px #170a0779` on hover. The circular View label has its own small shadow. The lightbox dims the page behind it and uses a dark background around the contained image.

## Shapes

Pill actions sit beside circular arrow controls. Process cards and photo mats are squared. Preview fields have a small radius, and the photo lightbox uses a slightly softer corner. The caption beneath each photo extends its ivory mat below the cropped image.

## Components

### Wordmark and navigation

The wordmark pairs a red asterisk with bold sans-serif “peer-ly” and red italic serif “beloved.” Desktop places the wordmark, section links, and account action in three columns. On phones the wordmark and account action share the first row. Navigation links have a 44px minimum hit area. The account action reads Sign in for signed-out visitors and My card for signed-in coworkers. The skip link appears on keyboard focus.

### Cover and actions

The cover pairs a centered headline and copy with the supplied blue, mustard, and red character art, two angled serif asides, and a circular down arrow. The primary pill uses white text and an up-right arrow. The lightly bordered Microsoft pill uses the four-color mark and sits next to the primary action when space allows. Disabled sign-in fades, with availability guidance or sign-in errors below the action group. A blue 3px outline with 4px offset marks keyboard focus.

### Process and club rows

The three process cards use tinted paper, italic step numerals, bold sans-serif titles, and plain supporting copy. On phones the numeral moves to the left and spans the title and copy. Book Club and Athletics Club use two stacked rows with vermilion line icons and thin rules.

### Photo wall and lightbox

Six swipeable prints use edge-to-edge photography within the mat, `1.16` image crops, and italic captions with up-right arrows. Adjacent prints alternate a 3° tilt and the second print in each pair sits lower. Circular rail arrows advance one print and dim at the rail ends.

With a fine hover pointer, the active print lifts 6px, straightens, and scales to 112%. Its photo zooms slightly and the circular mustard View label follows the mouse. Keyboard focus straightens the print and displays the blue outline. Tap, mouse, and keyboard activation open the lightbox. Its photo, caption, position, and previous and next controls can be navigated with the left and right arrow keys. Escape, the close button, and a backdrop click close it and return focus to the opening print.

Reduced motion keeps the staggered print composition and focus feedback, removes the animated lift and follower, and makes the rail arrow controls scroll immediately. The AI-generated imagery credit sits directly beneath the rail.

### Preview fields and archetype illustrations

The preview form uses stacked labels above lightly rounded, paper-colored inputs with muted placeholders. It appears when test sign-in is enabled.

The four supplied archetype illustrations accompany quiz sections and appear on personality views. The quiz companion briefly reacts to answer selection when motion is enabled, and the progress text changes as the questionnaire advances.

## Do's and Don'ts

### Do

- Do pair upright ink and vermilion italic type in display headings.
- Do keep the supplied cover and archetype artwork in their established roles.
- Do retain the gallery’s image credit and access by swipe, arrow controls, and keyboard.
- Do keep circular controls and pill actions visually distinct from square paper cards.
