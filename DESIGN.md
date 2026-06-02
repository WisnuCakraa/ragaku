# Ragaku — Design System

This document defines the visual language of Ragaku. When generating, editing, or refactoring any UI code, always follow these rules. Do not introduce colors, fonts, shadows, radii, or spacing patterns that are not defined here.

---

## 1. Brand identity

Ragaku is a focused, editorial learning product. The aesthetic is **clean, calm, and confident** — not playful, not corporate. Every UI decision should feel intentional and distraction-free.

**Keywords:** focused · scholarly · minimal · trustworthy · slightly editorial

---

## 2. Typography

### Font families

| Role | Font | Usage |
|------|------|-------|
| **Branding** | `Be Vietnam Pro` | Logo, hero headlines, large display text, marketing copy |
| **UI Default** | `Plus Jakarta Sans` | All body text, labels, buttons, inputs, nav, cards |
| **Monospace** | System mono (`ui-monospace, monospace`) | Code snippets, hex values, technical content only |

**Never use:** Inter, Geist, Roboto, or any other font not listed above. Do not mix branding and UI fonts within the same component unless it is intentionally a hero/display context.

### Type scale

```
display:   2.5rem  / 40px   — Be Vietnam Pro, weight 700 — hero sections only
h1:        2rem    / 32px   — Be Vietnam Pro, weight 700
h2:        1.5rem  / 24px   — Plus Jakarta Sans, weight 600
h3:        1.125rem/ 18px   — Plus Jakarta Sans, weight 600
h4:        1rem    / 16px   — Plus Jakarta Sans, weight 600
body-lg:   1rem    / 16px   — Plus Jakarta Sans, weight 400
body:      0.875rem/ 14px   — Plus Jakarta Sans, weight 400
body-sm:   0.8125rem/13px   — Plus Jakarta Sans, weight 400
label:     0.75rem / 12px   — Plus Jakarta Sans, weight 500, letter-spacing 0.04em
caption:   0.6875rem/11px   — Plus Jakarta Sans, weight 400
```

### Line height

- Body text: `1.6`
- Headings: `1.2`
- Labels / captions: `1.4`

### Letter spacing

- Display / H1: `-0.02em` (slight tightening)
- Labels / uppercase tags: `+0.05em` to `+0.08em`
- All other text: `0` (default)

---

## 3. Color system

The full token list lives in `app/globals.css`. Below are the rules for how to use them.

### Modes

- **Light mode:** class absent on `<html>`
- **Dark mode:** `class="dark"` on `<html>` — managed by `next-themes`
- Never hardcode hex values. Always use `var(--color-*)` or the Tailwind token name.

### Color usage rules

**Backgrounds — always layer in order:**
```
bg-base → bg-subtle → bg-surface → bg-elevated → bg-overlay
```
Never skip layers. A card on a page uses `bg-surface` on top of `bg-base`. A modal uses `bg-elevated`. A tooltip uses `bg-overlay`.

**Green — brand color:**
- `green-primary` → CTA buttons, active states, progress fills, links
- `green-hover` → hover state of green elements only
- `green-pressed` → active/pressed state
- `green-muted` / `green-ghost` → sidebar selected item background, subtle selected states
- `green-soft` → icons, small decorative accents in dark mode

**Text hierarchy — always use in order, never skip:**
```
text-primary → text-secondary → text-muted
```
`text-accent` (green) is only for links, active labels, or intentional emphasis.

**Status colors:**
- `success-*` → correct quiz answers, completed states, positive feedback
- `danger-*` → wrong quiz answers, errors, destructive actions
- `warning-*` → caution states, bronze tier badge
- `info-*` → neutral informational callouts

**AI Explanation — always use `ai-*` tokens:**
- Never reuse green or status tokens for AI Explanation cards
- Always apply `border-left: 2.5px solid var(--color-ai-accent)` with `border-radius: 0 8px 8px 0`
- This visual pattern is the only way AI content is distinguished from regular UI

**Gamification tiers:**
- Bronze → `bronze-*` tokens
- Silver → `silver-*` tokens
- Gold → `gold-*` tokens
- Never use generic warning/yellow for gold or bronze — use their dedicated tokens

---

## 4. Shadows

Ragaku uses **subtle, green-tinted shadows** — not grey or black shadows. Shadows signal elevation, not decoration.

```css
/* Elevation scale */
--shadow-xs:  0 1px 2px rgba(15, 42, 26, 0.04);
--shadow-sm:  0 2px 8px rgba(15, 42, 26, 0.06);
--shadow-md:  0 4px 16px rgba(15, 42, 26, 0.08);
--shadow-lg:  0 8px 32px rgba(15, 42, 26, 0.10);
--shadow-xl:  0 16px 48px rgba(15, 42, 26, 0.12);

/* Dark mode — slightly more visible */
--shadow-xs:  0 1px 2px rgba(0, 0, 0, 0.20);
--shadow-sm:  0 2px 8px rgba(0, 0, 0, 0.24);
--shadow-md:  0 4px 16px rgba(0, 0, 0, 0.28);
--shadow-lg:  0 8px 32px rgba(0, 0, 0, 0.32);
--shadow-xl:  0 16px 48px rgba(0, 0, 0, 0.36);
```

**Usage:**
- Cards on a page → `shadow-sm`
- Modals, dropdowns → `shadow-lg`
- Floating buttons, FAB → `shadow-md`
- Tooltips → `shadow-xs`
- Hover state on interactive cards → transition from `shadow-sm` to `shadow-md`

**Never use:** `box-shadow: 0 0 10px rgba(0,0,0,0.5)` or any harsh/dark shadow. Never use colored glow shadows (e.g. green glow) — the shadow palette above is the only allowed set.

---

## 5. Border radius

```
--radius-xs:   4px   — tags, small badges, code chips
--radius-sm:   6px   — buttons (small), input fields, small cards
--radius-md:   8px   — standard cards, panels, dropdowns
--radius-lg:   12px  — modals, large cards, feature blocks
--radius-xl:   16px  — page-level containers, hero sections
--radius-full: 9999px — pills, avatar rings, progress bars, toggle switches
```

**Rules:**
- Be consistent within a component family. If quiz answer cards use `radius-md`, all answer variants (correct, wrong, neutral) must use `radius-md`.
- AI Explanation card exception: `border-radius: 0 8px 8px 0` (left side is flat due to the accent border-left).
- Never mix radii within the same component (e.g. `rounded-lg` on a card but `rounded-sm` on its inner content block that shares the same visual boundary).

---

## 6. Spacing

Ragaku uses a **base-4 spacing scale** (multiples of 4px). Do not use arbitrary values like `13px`, `22px`, `7px`.

```
2px  → micro gaps (icon to label, badge padding)
4px  → xs — tight internal padding
8px  → sm — standard internal padding, small gaps
12px → md — card padding (compact), list item gaps
16px → lg — card padding (standard), section gaps
20px → xl — generous card padding
24px → 2xl — section spacing, modal padding
32px → 3xl — between major sections
48px → 4xl — page-level vertical rhythm
64px → 5xl — hero sections, large vertical gaps
```

**Never use odd values** like `px-[11px]`, `mt-[22px]`, `gap-[7px]`. If you find yourself reaching for an arbitrary value, use the nearest multiple of 4.

---

## 7. Borders

- Default card border: `1px solid var(--color-border-subtle)`
- Input default: `1px solid var(--color-border-default)`
- Input focused: `1.5px solid var(--color-border-brand)`
- Selected / active card: `1px solid var(--color-border-brand)`
- AI Explanation left accent: `2.5px solid var(--color-ai-accent)`
- Dividers: `1px solid var(--color-border-subtle)`

**Never use:** `border-2` (2px) as a default border weight — only for intentional focus rings or brand-selected states.

---

## 8. Motion & transitions

Ragaku animations are **fast and purposeful** — no decorative or slow animations.

```css
/* Standard transition */
transition: all 150ms ease;

/* Color / background transitions */
transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;

/* Transform-based (hover lift, scale) */
transition: transform 150ms ease, box-shadow 150ms ease;

/* Theme switching */
transition: background-color 200ms ease, color 200ms ease;
```

**Hover interactions:**
- Interactive cards: `translateY(-1px)` + shadow step up (sm → md)
- Buttons: background color transition only, no transform
- Sidebar items: background color transition only
- Quiz answer options: border-color + background transition

**Never use:**
- `transition: all 300ms` or longer for micro-interactions
- `ease-in-out` on color transitions (use `ease`)
- Bounce, spring, or elastic easing for UI elements
- Animations that loop or auto-play without user interaction

---

## 9. Iconography

- Icon library: **Lucide React** (already in project dependencies)
- Default icon size: `16px` (small UI) / `20px` (standard) / `24px` (prominent)
- Icon color: always inherit from text token — `text-primary`, `text-secondary`, or `text-accent`
- Never hardcode icon colors
- AI Explanation icon: use `✦` (sparkle/star character) or a Lucide `Sparkles` icon — always colored with `var(--color-ai-text)`
- Do not introduce new icon libraries

---

## 10. Component behavior rules

These apply to all components regardless of which file is being edited:

**Buttons:**
- Primary: `bg-green-primary text-bg-base` — always dark text on green
- Secondary / ghost: `bg-green-ghost text-green-primary border border-border-default`
- Destructive: `bg-danger-bg text-danger-text border border-danger-border`
- Disabled: `opacity-40 cursor-not-allowed` — never change background color for disabled state
- Loading: show spinner inside button, keep same background — never change size

**Inputs:**
- Default border: `border-default`
- Focus border: `border-brand` at `1.5px` — use `ring-0` (no Tailwind focus ring) and only the border changes
- Error state: `border-danger-border` with `text-danger-text` helper text below
- Placeholder: `text-muted`

**Cards:**
- Always use `bg-surface` as card background (never `bg-base` directly)
- Default border: `border-subtle`
- Hover (if interactive): border steps up to `border-default`, shadow steps up one level
- Selected: border becomes `border-brand`

**Progress bars:**
- Track: `bg-elevated` (dark) / `bg-tint` (light)
- Fill: `bg-green-primary`
- Border radius: `radius-full` on both track and fill
- Height: `3px` (compact, inside cards) / `6px` (standalone, dashboard)

**Badges / pills:**
- Always use the dedicated token pair: `{status}-bg` + `{status}-text`
- Never manually set opacity on badge text — use the pre-defined token
- Border radius: `radius-full`
- Font: `label` size (12px), weight 600

---

## 11. Do not

These are hard rules. Antigravity must not do any of the following when working on this codebase:

- ❌ Introduce any new color outside the token system
- ❌ Use Tailwind's built-in color palette (e.g. `bg-green-500`, `text-gray-700`) — use only the custom tokens
- ❌ Use `Inter`, `Geist`, `Roboto`, or any font other than `Be Vietnam Pro` and `Plus Jakarta Sans`
- ❌ Use arbitrary Tailwind values for colors: `bg-[#27CF6A]` → must be `bg-green-primary`
- ❌ Use grey shadows — all shadows use the green-tinted or dark palette defined above
- ❌ Add decorative gradients, glows, or background patterns not already present in the design
- ❌ Use spacing values that are not multiples of 4px
- ❌ Use `transition: all` with durations over 200ms on interactive elements
- ❌ Reuse AI Explanation indigo tokens for anything other than AI content
- ❌ Use green tokens for status states (success/danger/warning) — they have their own dedicated tokens

---

## 12. Component architecture — Atomic Design

Ragaku follows **Atomic Design** methodology. When generating any UI — whether a new feature, a page, or a small change — **never write UI logic directly inside a page file**. Always break it down into reusable components first.

### The rule in one sentence
> If a UI element appears more than once, or could appear more than once in the future, it must be a component — not inline JSX in a page.

---

### Folder structure

```
components/
├── atoms/          # Smallest indivisible UI units
├── molecules/      # Combinations of atoms
├── organisms/      # Complex, self-contained UI sections
├── templates/      # Page layout shells (no real data)
└── ui/             # shadcn/ui or third-party re-exports (do not modify)

app/
└── (routes)/
    └── page.tsx    # Pages only — compose organisms, fetch data, pass props
```

---

### Atom — smallest unit

A single, standalone UI element with no children components. It receives props only, has no internal state (unless purely visual like hover), and is never tied to a specific page context.

**Examples for Ragaku:**
```
atoms/
├── Button.tsx           — primary, ghost, destructive variants
├── Badge.tsx            — success, danger, warning, bronze, silver, gold, ai
├── ProgressBar.tsx      — track + fill, accepts value 0-100
├── Avatar.tsx           — user avatar with fallback initials
├── IconButton.tsx       — icon-only button
├── Spinner.tsx          — loading indicator
├── TextLine.tsx         — skeleton shimmer line
└── Tag.tsx              — small label pill (e.g. "15 topics")
```

**Rule:** If you find yourself writing `className="bg-green-primary text-bg-base rounded-full px-3 py-1 text-xs font-semibold"` inline in a page or organism — stop. That is a `<Badge />` atom.

---

### Molecule — atoms working together

A group of atoms that form a small, reusable UI pattern. Molecules have a single clear responsibility.

**Examples for Ragaku:**
```
molecules/
├── KnowledgeBaseCard.tsx     — thumbnail + title + tag + progress bar + badge
├── StatCard.tsx              — icon + number + label (e.g. "24 PDFs")
├── QuizAnswerOption.tsx      — radio-style answer row, variants: default/correct/wrong
├── LeagueCard.tsx            — bronze/silver/gold card with lock state
├── SearchBar.tsx             — input + icon + clear button
├── UserXPBar.tsx             — level label + progress bar + XP count
├── AIExplanationCard.tsx     — indigo card with ✦ icon + explanation text
└── DocumentListItem.tsx      — icon + filename + metadata + action button
```

---

### Organism — self-contained section

A complex UI block composed of molecules and atoms. Organisms represent a distinct section of the interface and may manage their own local state.

**Examples for Ragaku:**
```
organisms/
├── Sidebar.tsx               — nav links, user info, XP bar
├── DashboardStats.tsx        — row of StatCards
├── RecentKnowledgeBases.tsx  — header + list of KnowledgeBaseCards
├── QuizQuestion.tsx          — timer + question text + list of QuizAnswerOptions + AIExplanationCard
├── LeagueSelector.tsx        — heading + row of LeagueCaards + CTA
├── ChatMessage.tsx           — avatar + message bubble + timestamp
└── AuthForm.tsx              — login/register tabs + inputs + submit button
```

---

### Template — layout shell

A page layout that defines structure (grid, sidebar position, header slot) without any real data. Templates accept children or slots.

**Examples for Ragaku:**
```
templates/
├── DashboardLayout.tsx       — sidebar + main content area
├── QuizLayout.tsx            — full-screen quiz shell with timer header
├── AuthLayout.tsx            — split panel (green left + form right)
└── LandingLayout.tsx         — navbar + sections + footer
```

---

### Page — composition only

Pages live in `app/(routes)/page.tsx`. A page file should:
- Fetch data (server component) or set up client state
- Compose organisms and templates
- Pass data down as props
- **Contain zero inline UI styling or JSX beyond composition**

```tsx
// ✅ Correct — page.tsx
export default async function DashboardPage() {
  const data = await fetchDashboardData();
  return (
    <DashboardLayout>
      <DashboardStats stats={data.stats} />
      <RecentKnowledgeBases items={data.knowledgeBases} />
    </DashboardLayout>
  );
}

// ❌ Wrong — UI built directly inside page
export default function DashboardPage() {
  return (
    <div className="flex gap-4 p-6">
      <div className="bg-bg-surface rounded-lg p-4 border border-border-subtle">
        <span className="text-text-muted text-xs">PDFs</span>
        <h2 className="text-text-primary text-2xl font-bold">24</h2>
      </div>
      {/* ... more inline UI ... */}
    </div>
  );
}
```

---

### Practical rules for Antigravity

When generating or editing any UI code, follow this checklist in order:

1. **Check if the component already exists** in `components/` before creating a new one. Reuse before creating.
2. **Identify the correct level** — is this an atom, molecule, or organism? Place it in the right folder.
3. **Never write one-off styled divs in a page** — extract to a component immediately, even if it's only used once for now.
4. **Props over hardcoding** — if a value could vary (label, color variant, size), make it a prop with a sensible default.
5. **Variants via props, not duplicate components** — a `<Badge variant="success" />` is correct; separate `<SuccessBadge />` and `<DangerBadge />` components are wrong.
6. **One component, one file** — do not put multiple exported components in one file unless they are tightly coupled sub-components (e.g. `QuizAnswerOption` might export a `QuizAnswerGroup` from the same file).
7. **Co-locate types** — define the component's props interface in the same file, above the component function.

---

### Quick decision guide

```
"Should this be a component?"

Is it a visual element with styling?  →  Yes → component
Does it appear (or could appear) in more than one place?  →  Yes → component
Is it more than ~5 lines of JSX?  →  Yes → component
Does it have a clear single responsibility?  →  Yes → component
Is it only data/logic with no UI?  →  No → hook or util, not a component
```

---

## 13. File references

| File | Purpose |
|------|---------|
| `app/globals.css` | All CSS custom property definitions (`:root` + `.dark`) |
| `tailwind.config.ts` | Token mapping to Tailwind class names |
| `app/layout.tsx` | Theme provider setup + `suppressHydrationWarning` |
| `ragaku-color-refactor-prompt.md` | Full token list with hex values + Next.js dark mode implementation guide |