# AxionOS miro Wiki 2.0 — Design System Master File

**Project:** AxionOS v2.9 NOESIS · POCO F7 Ultra (`miro`) Documentation & WebUSB Installer
**Mode:** Hybrid **Read + Operate** (Documentation hub + live WebUSB Fastboot / `init_boot` flashers)
**Visual World:** AxionOS Warm Obsidian & Champagne editorial hardware documentation, fused with GrapheneOS zero-nesting technical clarity.

---

## 1. Color Palette (AxionOS Warm Obsidian + Warm Paper + OLED)

Zero generic slate-blue or neon purple AI defaults. Warm neutral obsidian surfaces keep long reading sessions comfortable while champagne-amber (`#E8B08B`) signals interactive affordances, active states, and primary actions exclusively.

| Role | Dark (Default) | Warm Light | OLED Black | CSS Variable |
|---|---|---|---|---|
| Canvas / Background | `#100D0B` | `#FAF8F5` | `#000000` | `--md-sys-color-background` |
| Elevated Surface (Low) | `#17120F` | `#F3EFE9` | `#0A0908` | `--md-sys-color-surface-container-low` |
| Interactive Surface | `#1F1814` | `#ECE6DE` | `#12100E` | `--md-sys-color-surface-container` |
| Control Surface (High) | `#29201B` | `#E3DBD1` | `#1B1815` | `--md-sys-color-surface-container-high` |
| Foreground (Primary) | `#F5F0EC` | `#1C1714` | `#F5F2EF` | `--md-sys-color-on-surface` |
| Foreground (Secondary) | `#B8AEA5` | `#554C45` | `#AEA69F` | `--md-sys-color-on-surface-variant` |
| Brand Accent (Default Monet) | `#E8B08B` | `#94542E` | `#E8B08B` | `--md-sys-color-primary` |
| Hairline Divider | `rgba(255,244,236,0.09)` | `#E4DDD4` | `rgba(255,244,236,0.11)` | `--hairline` |
| Verified / Live Signal | `#4ADE80` | `#18512C` | `#4ADE80` | `--status-verified-fg` |

### Strict Color Discipline
- Reserve `--md-sys-color-primary` for active indicators, links, primary CTAs, and focus rings — **never** scatter bright tinted `<code>` pills across prose sentences.
- Inline `<code>` in prose uses quiet high-contrast monospace (`--md-sys-color-on-surface` on a whisper-subtle neutral fill `rgba(255,244,236,0.06)`), never bright orange chips.
- Browser surfaces themed from palette: `::selection`, `caret-color`, `scrollbar-color`, `outline` focus rings, and `font-variant-numeric: tabular-nums`.

---

## 2. Typography (Self-Hosted Variable Fonts — Zero External Requests, Zero CLS)

- **UI & Display:** `Geist Variable` (self-hosted via `@fontsource-variable/geist`)
  - Hero Display: `clamp(2.75rem, 6.2vw, 4.75rem)`, weight `700`, tracking `-0.038em`, line-height `1.02` (never tighter than `-0.04em`; no single-word accent color splits).
  - Page `h1`: `clamp(1.9rem, 3.2vw, 2.55rem)`, weight `650`, tracking `-0.03em`.
  - Section `h2`: `clamp(1.25rem, 2vw, 1.55rem)`, weight `600`, tracking `-0.02em`, generous top margin (`36px–48px`) and tighter bottom margin (`12px–16px`).
  - Body: `16px` (`1rem`), line-height `1.65`, measure capped at `66ch–74ch` for prose.
- **Code, Hashes & Hardware IDs:** `JetBrains Mono Variable` (self-hosted via `@fontsource-variable/jetbrains-mono`), `tabular-nums`, used strictly for code, commands, SHA-256 digests, and firmware/device identifiers.

---

## 3. Layout & Structural Rules (Zero Box-in-Box Nesting)

- **Flat editorial hierarchy:** Separate sections with whitespace and `1px solid var(--hairline)` dividers rather than nesting rounded boxes 3–4 levels deep.
- **Declare elevation once:** Either a clean `1px` border OR a soft offset shadow — never both. Card radii `14px–16px`; pills strictly for compact interactive controls.
- **Refused AI defaults:**
  - Zero tracked-out ALL-CAPS eyebrows above every heading.
  - Zero single-word colored splits in `h1` titles.
  - Zero duplicate search buttons on subpages (single search utility in top bar; hide `<kbd>Ctrl K</kbd>` on touch/mobile).
  - Zero lopsided 2-column table voids (use a horizontal ROM & Build summary bar above a balanced 2-column grouped Hardware Spec layout on Home).
  - Zero horizontal overflow at `375px` mobile (all comparison tables collapse cleanly to stacked rows; SHA-256 hashes scroll horizontally on one line without 2-char orphan wraps; 3-step WebUSB strips fit cleanly on one row).

---

## 4. Motion & Micro-Interactions (`emil-design-eng` + `choreograph` + `fix-layout-shift`)

- **Shared Easing Tokens:**
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (entrances, state reveals, button settle)
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` (on-screen morphs, tab/indicator travel)
- **Durations:**
  - Press feedback (`:active { transform: scale(0.97) }`): `150ms var(--ease-out)`
  - Hover color/border shifts (gated behind `@media (hover: hover) and (pointer: fine)`): `160ms ease`
  - Panels, accordions, stage crossfades: `200ms–240ms var(--ease-out)`
  - Keyboard-initiated Search (`Ctrl+K` / `/`): **0ms** (instant — high-frequency action).
- **Zero Layout Shift (CLS = 0):**
  - Explicit `width`/`height` on all screenshots and images.
  - 2D device poster frame rendered immediately behind the WebGL 3D POCO F7 Ultra canvas so the stage is never an empty dark box on load.
  - Copy buttons preserve width when toggling `Copy` → `Copied`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` removes all translation/scale movement while preserving gentle opacity feedback.
