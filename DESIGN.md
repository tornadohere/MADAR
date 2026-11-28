# DESIGN.md — Madar Real Estate (مَدَار العقارية)

## Visual World
- **Mode:** Persuade — Architectural Limestone & Deep Madar Navy
- **Style:** Modern Minimal, High-Key Warm Light (no dark sections across the page)
- **Physical Scene:** Sunlit Cairo architectural advisory gallery — warm limestone plaster, crisp white architectural panels, authoritative deep navy ink from the Madar wordmark, and restrained sky-blue indicators echoing the logo's orbital ring.

## Color System
| Role | Token | Value | Usage |
|---|---|---|---|
| Primary Canvas | `--surface-canvas` | `#FAF9F6` | Hero, About, Listings, Contact — warm architectural limestone |
| Elevated Surface | `--surface-pure` | `#FFFFFF` | Listing cards, calculator panels, consultation form, modal |
| Secondary Band | `--surface-stone` | `#F2F0EB` | KPI Bar, Services, Calculator section, Footer |
| Hairline Border | `--border-hairline` | `#E5E1D8` | Architectural dividers, card edges, inputs |
| Strong Border | `--border-strong` | `#CFC9BC` | Active hovers and emphasized containers |
| Primary Ink & CTA | `--ink-primary` | `#0F354C` | Headings, prices, KPIs, primary buttons, Hotline 19000 |
| Primary CTA Hover | `--navy-action-hover` | `#092435` | Hover state for primary buttons |
| Secondary Ink | `--ink-secondary` | `#475B69` | Body copy, advisory descriptions |
| Muted Ink | `--ink-muted` | `#6F7E88` | Metadata, units, ranges, disclaimers |
| Restrained Sky Accent | `--sky-indicator` | `#4AA3D8` | Icons, ROI highlights, subtle accents (never flooding surfaces) |

## Typography
- **Primary Family:** `Thmanyah Sans` loaded locally via `next/font/local` (`300 Light`, `400 Regular`, `500 Medium`, `700 Bold`, `900 Black`)
- **Numeric Discipline:** `tabular-nums` on all prices, installments, KPIs, areas, and phone numbers
- **Hierarchy:** Headings speak directly with no eyebrow/kicker labels above them; no gradient text.

## Iconography & Media
- **Icons:** `lucide-react` linear icons (`strokeWidth` 1.6–1.8), zero emojis.
- **Photography:** 6 locally hosted bespoke architectural images (`public/images/*.jpg`).

## Bilingual & Directional Parity
- Default: Arabic (`lang="ar"`, `dir="rtl"`).
- Instant toggle to English (`lang="en"`, `dir="ltr"`), using logical CSS properties (`ps-`, `pe-`, `start-`, `end-`, `border-s`, `text-start`) for exact mirroring.
