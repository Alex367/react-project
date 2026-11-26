# Equiply Design System

Single source of truth for every visual decision. If a value is not a token from this page, it does not belong in a
component.

## Where tokens live

| Token group       | Defined in                                              | Consumed as                                                                                              |
| ----------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Colors (semantic) | `tailwind.config.mjs` → `heroui({themes})`              | `bg-primary`, `text-danger-700`, `bg-content1`, `border-divider`, …                                      |
| Info palette      | `src/index.css` (`--eq-info-*`) + `tailwind.config.mjs` | `bg-info-50`, `text-info-700`, …                                                                         |
| Radius            | `heroui({layout.radius})`                               | `rounded-small` (8px), `rounded-medium` (12px), `rounded-large` (16px), `rounded-full`                   |
| Shadows           | `heroui({layout.boxShadow})`                            | `shadow-small`, `shadow-medium`, `shadow-large`                                                          |
| Type scale        | `tailwind.config.mjs` → `fontSize`                      | `text-xs` … `text-5xl` (12/14/16/18/20/24/30/36/48, leading baked in)                                    |
| Font              | `tailwind.config.mjs` → `fontFamily.sans` (Inter)       | inherited; never set font-family manually                                                                |
| Spacing           | Tailwind default 4px scale                              | `p-4`, `gap-2`, … only scale values, no `p-[13px]`                                                       |
| z-index           | `tailwind.config.mjs` → `zIndex`                        | `z-nav` (30), `z-overlay` (40), `z-modal` (50), `z-toast` (60)                                           |
| Motion            | `tailwind.config.mjs` → `transitionDuration`            | `duration-fast` (150ms), `duration-slow` (300ms); plain `transition-*` already applies the 200ms default |

Dark theme: every color above has a dark value (HeroUI `themes.dark` + `.dark`
CSS variables). Do not hardcode colors — that is the entire dark-mode plan.

## Keyboard-aware layout

On phones the on-screen keyboard covers the page instead of resizing it, so anything pinned to the bottom — modals,
the chat panel, the admin selection bar — has to dodge it. `src/util/VisualViewportUnits.ts` measures the visual
viewport and publishes four CSS variables on `<html>`; `tailwind.config.mjs` wraps them as tokens. Use the tokens, never
the variables: they carry the `0px` fallback that keeps the layout sane before the script runs.

| Token           | Value                           | Use for                                            |
| --------------- | ------------------------------- | -------------------------------------------------- |
| `pb-kb`         | keyboard overlap                | padding under content that must clear the keyboard |
| `pb-kb-4/5/6`   | overlap + 1 / 1.25 / 1.5rem     | the same, keeping the existing spacing step        |
| `bottom-kb-6`   | 1.5rem + overlap                | a `fixed` bar sitting 6 above the bottom edge      |
| `top-vv`        | how far iOS panned the viewport | pinning a surface to the visible viewport top      |
| `h-vv`          | visible viewport height         | filling exactly what the user can see              |
| `max-h-vv-safe` | visible height − 1.5rem gutter  | the tallest a floating surface may grow            |

For a full-screen sheet, use two layers: an opaque `fixed inset-0` canvas that never moves, and the sheet inside it at
`top-vv` + `h-vv`. Treat the measurements as best-effort — iOS reports the keyboard late and sometimes not at all, so a
layout that is only correct while they are fresh will flash the page through as a gap. With a canvas behind it, a stale
reading can shift the sheet but has nothing to expose.

Lock the document too (`lockDocumentScroll`). While iOS pans for the keyboard it keeps painting the page below the
bottom of the layout viewport, in the strip the keyboard's accessory bar floats over, and `fixed` layers are clipped at
that edge — so no canvas can reach it and the page shows through beside the bar. Pinning the body leaves nothing there
to reveal; the strip then takes its colour from the root element, which the sheet sets to match itself.

Do not pin such a sheet with `bottom-0` plus `pb-kb`: `fixed` resolves against the layout viewport, which the keyboard
never resizes, so the two drift apart the moment iOS pans the page instead of shrinking it. The padding tokens are for
content inside a box that is already the right size — a modal body, say.

`kb-dodge` (in `index.css`) eases a surface into its new size. Use it where only padding changes; leave it off surfaces
that follow the viewport every frame, where the transition lags behind iOS's own keyboard animation and reads as jitter.

Two rules that are easy to get wrong: give inputs `text-base sm:text-sm`, because anything under 16px makes iOS Safari
zoom on focus; and test on a real device — desktop responsive mode never shows this class of bug.

## Color usage rules

**Surfaces** — `bg-background` (page), `bg-content1` (card), `bg-content2`
(inset/muted panel), `bg-content3/4` (rare, deeper insets).

**Text** — `text-foreground` (primary), `text-foreground-500` (secondary),
`text-foreground-400` (muted/placeholder-ish). Never `text-gray-*` /
`text-neutral-*` / `text-slate-*` in new code.

**Borders** — `border-divider` (hairlines), `border-default-200` (inputs, stronger outlines).

**Brand / action** — `primary` is the near-black "ink" ramp. Solid CTA:
`bg-primary text-primary-foreground`. Subtle action: `bg-primary/10
text-foreground`.

**Statuses** — always the pair "tinted bg + dark text + border", and always with an icon (never color alone):

| Status  | bg              | text               | border               |
| ------- | --------------- | ------------------ | -------------------- |
| success | `bg-success-50` | `text-success-700` | `border-success-200` |
| warning | `bg-warning-50` | `text-warning-700` | `border-warning-200` |
| danger  | `bg-danger-50`  | `text-danger-700`  | `border-danger-200`  |
| info    | `bg-info-50`    | `text-info-700`    | `border-info-200`    |

Solid status fills (`bg-danger text-danger-foreground`) are for buttons/chips only. For status text on white use the
`-600`/`-700` stop (AA contrast), not the
`DEFAULT`.

## Base components (`src/components/ui/`)

`Button`, `Card`, `Badge`, `Alert`, `AppModal`, `Skeleton`, `SectionLabel`, toast content for notistack. Use these
before reaching for raw HeroUI or a hand-rolled div. They are imported by path (`@/components/ui/Button`); there is no
barrel.

Every dialog in the app is an `AppModal`. It supplies the focus trap, Esc and overlay dismissal, background scroll lock,
focus restore, and the mobile bottom-sheet layout — a hand-rolled portal gets none of that.

Every small uppercase label — above a section or above a single value — is a `SectionLabel`. Pass `as` for the heading
level the page outline needs; keep margins on the caller's `className`.

`Button` covers text and icon-only buttons; pass `isIconOnly` and it becomes square. One exception: HeroUI's
`PopoverTrigger` and `DropdownTrigger` match their child against HeroUI's own `Button` by reference, so a trigger has to
stay a raw HeroUI `Button` — wrapping it silently swaps the `onPress` contract for raw DOM handlers.

Policy: HeroUI stays where it provides _behavior_ (Modal focus trap, Popover, DatePicker, Pagination, Input slots).
Purely visual primitives (Card, Alert, Badge) are plain elements — simpler and lighter than fighting a kit.

## Adding a new component

1. Build on `src/components/ui/*` first; extend via props/variants, don't fork.
2. Only token utilities: semantic colors, `rounded-small|medium|large`,
   `shadow-small|medium|large`, spacing scale, `text-xs…5xl`.
3. Interactive elements need all states: hover, active, `focus-visible` (ring is built into HeroUI; for native elements
   the global `:focus-visible` outline applies), disabled (`opacity-50` comes from tokens).
4. Touch targets ≥ 44×44px on mobile (`min-h-11`).
5. Mobile-first: write the narrow layout first, add `sm:`/`md:`/`lg:` up.
6. No new fonts, no hex literals, no `!important` outside `index.css` slots.
