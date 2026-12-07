---
name: "CampusHub"
description: "Clean, high-clarity SaaS design system for student academic productivity, pairing crisp white workspaces and a #F8FAFC sidebar with #3B82F6 blue accents and Inter typography."
---

## Overview

CampusHub is a modern, minimal student productivity SaaS designed to help college students track assignments, upcoming deadlines, and study resources without distraction. The visual language balances corporate SaaS precision with approachable academic clarity: generous white space, crisp 1px borders, subtle elevation, and focused blue accents that guide attention to urgent work and primary actions.

## Colors

The palette pairs a pure white primary workspace (`#FFFFFF`) and a cool slate sidebar (`#F8FAFC`) with `#3B82F6` brand blue accents and deep navy typography (`#0F172A`). Solid primary buttons use `#2563EB` to guarantee WCAG AA 4.5:1 contrast with white text, while `#3B82F6` serves as the signature brand accent for icons, active indicators, and highlights. Semantic hues (green, amber, red) are reserved strictly for assignment status and priority badges.

```yaml
colors:
  brand-blue: "#3B82F6"
  sidebar-bg: "#F8FAFC"
  light:
    primary: "#2563EB"
    on-primary: "#FFFFFF"
    primary-container: "#EFF6FF"
    on-primary-container: "#1D4ED8"
    secondary: "#475569"
    on-secondary: "#FFFFFF"
    secondary-container: "#F1F5F9"
    on-secondary-container: "#334155"
    surface: "#FFFFFF"
    on-surface: "#0F172A"
    surface-subtle: "#F8FAFC"
    surface-container: "#F1F5F9"
    on-surface-variant: "#64748B"
    outline: "#CBD5E1"
    outline-variant: "#E2E8F0"
    success: "#16A34A"
    on-success: "#272727"
    success-container: "#F0FDF4"
    on-success-container: "#15803D"
    warning: "#B45309"
    on-warning: "#FFFFFF"
    warning-container: "#FFFBEB"
    on-warning-container: "#B45309"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#B91C1C"
```

## Typography

CampusHub uses **Inter** across all interface levels to deliver clean legibility for dense academic schedules, tabular numbers (`tabular-nums`) for counts and due dates, and crisp hierarchy between page headings, card metrics, and metadata.

Icons: Inline Lucide-style outline SVGs (`stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"`). Do not load or use Material Symbols.

```yaml
typography:
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
```

## Layout & Spacing

Desktop-first responsive application shell: on all authenticated screens (`Dashboard`, `Assignments`, `Study Planner`, `Study Resources`), a permanently fixed `256px` (`w-64`) vertical sidebar (`#F8FAFC`) stays anchored to the viewport (`fixed inset-y-0 left-0`) while scrolling, paired with a main content area offset by `lg:pl-64` and a sticky top header (`sticky top-0`) so only the main workspace scrolls vertically with `overflow-x-hidden` preventing horizontal scroll. On smaller viewports (`<lg`), the sidebar collapses into a slide-over drawer. Standalone auth screens (`Demo Login`) use a centered single-card layout without the application sidebar. A strict `4px` / `8px` spacing grid governs internal card padding (`20px`–`24px`) and section gutters (`24px`–`32px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on crisp `1px` `outline-variant` (`#E2E8F0`) borders and subtle surface contrast (`#F8FAFC` sidebar vs. `#FFFFFF` main canvas) rather than heavy drop shadows. Interactive cards and dropdowns use a whisper-light ambient shadow (`0 1px 2px rgba(15, 23, 42, 0.04)`) that lifts slightly on hover (`0 4px 12px rgba(15, 23, 42, 0.06)`).

## Shapes

All primary containers, cards, inputs, and buttons use clean `10px–14px` corner radii (`DEFAULT: 10px` for buttons/inputs/nav items, `md: 12px` for stat cards and list rows, `lg: 14px` for major section panels). Status badges and avatars use `full: 9999px`.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 14px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, purposeful, and understated. Hover and focus states on buttons, navigation links, and list rows respond within `150ms` using `ease-out` on color, background, and border-color properties only. Nothing loops or animates purely for decoration.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Encouraging, clear, and practical—focused on what the student needs to do next without fluff or buzzwords.
- **Capitalisation:** Sentence case for subtitles and descriptions; Title Case for navigation items, stat labels, and section headings.
- **Button and action labels:** Action-oriented verb phrases (`Add Assignment`, `Add Study Resource`, `View All`).
- **Numbers and dates:** Use `tabular-nums` on all metric counts and due dates (`Dec 09, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
