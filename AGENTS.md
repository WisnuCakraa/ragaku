# AGENTS.md — Ragaku Agent Instructions

This file is the authoritative instruction set for any AI agent (Antigravity, Copilot, Cursor, Claude, Gemini, or any other AI assistant) working on this codebase.

**Read this file fully before making any code changes.**

---

## 0. First Action: Always Read PRD.md AND DESIGN.md

Before making **any** change — feature, bug fix, refactor, or UI edit — you **must** read these two files:

```
PRD.md    — defines: product requirements, features scope, database schema, API contracts, out-of-scope items
DESIGN.md — defines: colors, typography, spacing, shadows, borders, motion, icons, components
```

**Reading order:**
1. `PRD.md` — understand WHAT you are building and what is NOT allowed
2. `DESIGN.md` — understand HOW it should look and behave visually

Do not proceed with any task until you have verified your plan against both files. If your planned output would violate any rule in either file, do not proceed — ask the user for clarification instead.

---

## 1. Project overview

| Property | Value |
|---|---|
| **Product** | Ragaku — a RAG-based adaptive PDF learning platform |
| **Framework** | Next.js (App Router, Turbopack) |
| **Styling** | Tailwind CSS v4 (`@theme` in `globals.css`) |
| **Language** | TypeScript (strict) |
| **Icons** | Lucide React only |
| **Theme** | `next-themes` — dark/light via `class="dark"` on `<html>` |
| **Auth** | Supabase Auth (client via `@/lib/supabase/client`) |
| **Package manager** | Yarn |

---

## 2. Mandatory reading order

### For ALL tasks (feature, API, logic):
1. `PRD.md` — product requirements, feature scope, what is out of scope
2. The specific file you are editing — understand what is already there

### Additionally for UI / styling tasks:
3. `DESIGN.md` — visual language rules (colors, fonts, spacing, motion, components)
4. `src/app/globals.css` — actual CSS variable definitions for all design tokens

Do not skip any step. PRD.md tells you WHAT is allowed. DESIGN.md tells you HOW it should look.

---

## 3. Design token rules (summary — full rules in DESIGN.md)

These are the most commonly violated rules. Check against all of them before every edit:

### Colors
- Use only tokens from `globals.css`: `bg-bg-base`, `text-text-primary`, `green-primary`, etc.
- **Never** use Tailwind built-ins: `bg-green-500`, `text-gray-700`, `text-white`, `bg-black`
- **Never** use arbitrary hex values: `bg-[#27CF6A]` → use `bg-green-primary`
- **Never** hardcode `rgba()` colors inline — only in `globals.css` under the correct token

### Fonts
- Branding / hero: `font-vietnam` (`Be Vietnam Pro`)
- All UI text: `font-jakarta` (`Plus Jakarta Sans`) or the default `font-sans`
- **Never** use `font-inter`, `font-geist`, `font-mono` outside of code snippets

### Spacing
- All spacing must be multiples of 4px
- Use Tailwind spacing scale: `p-2`, `p-4`, `p-6`, `p-8`, `gap-4`, etc.
- **Never** use arbitrary spacing: `px-[11px]`, `mt-[22px]`, `gap-[7px]`

### Shadows
- Light mode: green-tinted shadow scale from DESIGN.md §4
- Dark mode: dark-tinted scale from DESIGN.md §4
- **Never** use grey shadows (`shadow-gray-*`) or colored glows

### Border radius
- Use the scale defined in DESIGN.md §5 (`rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-full`)
- AI Explanation cards: special rule — `border-radius: 0 8px 8px 0` (left side flat)

### Icons
- Import from `lucide-react` only
- Default sizes: `size={16}` (small), `size={20}` (standard), `size={24}` (prominent)
- Color: always inherited from parent text token — never hardcode icon color

---

## 4. File structure conventions

```
src/
├── app/
│   ├── globals.css          ← Design token source of truth (CSS variables)
│   ├── layout.tsx           ← ThemeProvider + font loading + metadata
│   └── page.tsx             ← Landing page (client component)
├── components/
│   ├── layout/
│   │   └── Navbar.tsx       ← Site-wide navigation (client, uses useTheme)
│   └── providers/
│       └── ThemeProvider.tsx← next-themes wrapper (always 'use client')
└── hooks/
    └── useReveal.ts         ← IntersectionObserver scroll reveal hook
```

**When creating new files:**
- Custom hooks → `src/hooks/use{Name}.ts`
- Reusable UI components → `src/components/ui/{Name}.tsx`
- Page-specific components → co-locate in `src/app/{page}/` or extract to `src/components/`
- Never put business logic inside `page.tsx` directly — extract to hooks or utility files

---

## 5. Component authoring rules

### Client vs Server components
- Add `'use client'` only when the component uses: `useState`, `useEffect`, browser APIs, event handlers, `useTheme`, Supabase client
- Do NOT add `'use client'` to purely presentational components that receive all data as props
- Custom hooks must have `'use client'` as the first line

### Hydration
- Any component that reads `resolvedTheme` from `next-themes` **must** guard with a `mounted` state:
  ```tsx
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  if (!mounted) return <div className="w-5 h-5" /> // placeholder same size
  ```
- Never use `suppressHydrationWarning` on a wrapper that changes its children structure between server and client

### Theme toggle pattern (canonical)
```tsx
// Always use this exact pattern in Navbar or any theme toggle:
const [mounted, setMounted] = useState(false)
const { resolvedTheme, setTheme } = useTheme()
// eslint-disable-next-line react-hooks/set-state-in-effect
useEffect(() => { setMounted(true) }, [])

// In JSX:
{mounted ? (
  resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />
) : (
  <div className="w-5 h-5" />
)}
```

---

## 6. Supabase auth pattern

Always use the client helper for client components:
```tsx
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()
```

For session management inside components, always subscribe to auth state changes — do not rely on a single `getSession()` call:
```tsx
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null))
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
    setUser(session?.user ?? null)
  })
  return () => subscription.unsubscribe()
}, [supabase.auth])
```

---

## 7. AI Provider & Fallback Pattern

Ragaku does **not** use a single LLM provider. The AI layer is abstracted in `src/lib/ai.ts`, which wraps both **Google AI (Gemini)** and **Groq (LLaMA 3.3 70B)** behind one unified API.

> ⚠️ Note: `PRD.md §1` names Groq as the LLM, but the actual runtime implementation uses **Google AI as primary** with **Groq as the fallback**. Always trust `src/lib/ai.ts` as the source of truth for provider behavior.

**Key rules:**
- **Always call `generateChatCompletion()` from `@/lib/ai`** — never import `groq.ts` or `google-ai.ts` directly inside route handlers or components.
- The active provider is chosen via the `AI_PROVIDER` env var (`'google'` or `'groq'`). **Default is `'google'`** if the variable is unset.
- **Fallback chain:**
  - When `AI_PROVIDER='google'` and the request fails (error or quota), `ai.ts` automatically retries **once** with Groq before throwing.
  - When `AI_PROVIDER='groq'`, there is **no** fallback — the error is thrown directly.
- **Function signature:**
  ```ts
  generateChatCompletion(
    messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
    options?: { temperature?: number; jsonMode?: boolean }
  ): Promise<string>
  ```
  - `temperature` defaults to `0.3` if not provided.
  - `jsonMode: true` forces a JSON object response format (used by quiz generation, essay grading, etc.).

**Environment variables:**
- `AI_PROVIDER` — `'google'` (default) or `'groq'`. Server-side only; do **not** prefix with `NEXT_PUBLIC_`.
- `GOOGLE_GENERATIVE_AI_API_KEY` — required for Google AI (server only).
- `GROQ_API_KEY` — required for Groq (server only).

**Do NOT:**
- ❌ Hardcode a provider choice inside a route handler — always go through `ai.ts`.
- ❌ Assume Groq is the only provider, or that Google AI is only used for essay grading — both providers are general-purpose LLM backends.
- ❌ Bypass the fallback abstraction by calling `lib/groq.ts` or `lib/google-ai.ts` directly, unless you are editing `lib/ai.ts` itself.

---

## 8. Specific things you must NOT do

These rules exist because they have caused bugs in this project before:

| ❌ Do not | ✅ Do instead |
|---|---|
| Use `bg-gradient-to-*` | Use `bg-linear-to-*` (Tailwind v4 syntax) |
| Use `rounded-[2rem]` | Use `rounded-4xl` or the closest design token |
| Use `bg-bg-bg-base` (double prefix) | Use `bg-bg-base` |
| Use `suppressHydrationWarning` on SVG wrappers | Use `mounted` guard pattern |
| Call `setMounted(true)` inside `useEffect` without ESLint suppression | Add `// eslint-disable-next-line react-hooks/set-state-in-effect` on the line before |
| Import hooks from React without listing them | List all used hooks explicitly: `import { useState, useEffect, useRef } from 'react'` |
| Use emoji as icons inside Lucide-styled icon containers | Use Lucide icons: `<FileInput />`, `<ChartColumn />`, `<Library />`, `<Book />` |
| Use Tailwind's built-in color names (green-500, gray-700) | Use only the project's custom tokens |

---

## 9. Before submitting any change

Run through this checklist mentally before finishing any task:

**Product requirements:**
- [ ] Did I read `PRD.md` before starting?
- [ ] Is this feature/change within scope (not in the Out of Scope list in PRD.md §8)?
- [ ] Does the API contract match what is defined in PRD.md §5?
- [ ] If touching the database, is there a migration file in `supabase/migrations/`?
- [ ] Are TypeScript types taken from `src/types/index.ts` (not redefined locally)?

**UI / Design (only for UI tasks):**
- [ ] Did I read `DESIGN.md` before starting?
- [ ] Are all colors using design tokens (no hex, no Tailwind built-ins)?
- [ ] Are all fonts using `font-jakarta` or `font-vietnam` only?
- [ ] Are all spacings multiples of 4px?
- [ ] Does any component read `resolvedTheme`? If yes, is there a `mounted` guard?
- [ ] Are all icons from `lucide-react`?
- [ ] Did I introduce any new arbitrary value (`bg-[...]`, `px-[...]`)? If yes, remove it.
- [ ] Does the code compile without TypeScript errors?
- [ ] Are there any hydration mismatches between server and client render?

---

## 10. When in doubt

If you are unsure whether something is allowed:

**For product/feature questions:**
1. Check `PRD.md` §4 (feature specs) and §8 (out of scope) — it probably answers the question
2. If still unclear, **ask the user** — do not guess and implement something out of scope

**For design/styling questions:**
1. Check `DESIGN.md` first — it probably answers the question
2. Check `globals.css` — look for the nearest matching token
3. If genuinely ambiguous, **ask the user** — do not guess and introduce a new value

Both documents are intentional and complete. Gaps are bugs, not freedom.
