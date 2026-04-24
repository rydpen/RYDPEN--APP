` for approval.

&nbsp;

## First-time teacher onboarding flow

A 3-step modal that runs once after a new teacher signs up, collecting school name, subjects/grade levels, and preferred feedback language. Stored on the existing `profiles` table so the AI can use it for personalized feedback.

### Schema (migration)

Extend `public.profiles`:

- `school_name TEXT` (nullable)
- `subjects TEXT[]` default `{}` (e.g. `["Mathematics", "English"]`)
- `grade_levels TEXT[]` default `{}` (e.g. `["Grade 5", "Grade 6"]`)
- `feedback_language TEXT` default `'English'`
- `onboarding_completed_at TIMESTAMPTZ` (nullable — presence = onboarded)

No RLS changes needed (existing policies cover the new columns).

### UI — `src/components/OnboardingDialog.tsx` (new)

Non-dismissible `Dialog` with a 3-step wizard, progress dots, and a "Skip for now" link on the last step.

**Step 1 — School**

- Welcome line: "Welcome to Rydpen 👋 Let's set up your workspace."
- Input: School / Institution name (required, max 120 chars).

**Step 2 — Subjects & grade levels**

- Multi-select chips for subjects (preset: Mathematics, English, Kiswahili, Science, Biology, Chemistry, Physics, Geography, History, CRE, Business, Computer Studies + free-text "Add other").
- Multi-select chips for grade levels (CBC + secondary: Grade 1–9, Form 1–4, University).
- At least 1 of each required.

**Step 3 — Preferred feedback language**

- Radio cards: English (default), Kiswahili, French, Spanish, Arabic, Portuguese.
- "Finish" → saves to `profiles` with `onboarding_completed_at = now()`.
- "Skip for now" sets only `onboarding_completed_at` so it doesn't reappear.

All inputs validated client-side with `zod` (length limits, required checks, sanitized strings).

### Trigger logic — `src/components/OnboardingGate.tsx` (new)

Mounted inside `AuthProvider` in `App.tsx`. After auth resolves:

1. Query `profiles` for the current user.
2. If `onboarding_completed_at IS NULL`, render `<OnboardingDialog />` over whatever page they're on.
3. Skip on `/auth`, `/forgot-password`, `/reset-password`, `/unsubscribe`.

### Settings integration

Add an "Education profile" section to `src/pages/Settings.tsx` so users can edit school, subjects, grade levels, and feedback language anytime.

### AI integration

Update `supabase/functions/grade-assignment/index.ts` to include the teacher's `school_name`, `subjects`, `grade_levels`, and `feedback_language` in the system prompt so feedback is written in the chosen language and references the right curriculum context.

### Files

**New:**

- `src/components/OnboardingDialog.tsx`
- `src/components/OnboardingGate.tsx`
- Migration: add 5 columns to `profiles`.

**Edited:**

- `src/App.tsx` — mount `<OnboardingGate />`.
- `src/pages/Settings.tsx` — Education profile card.
- `supabase/functions/grade-assignment/index.ts` — pass new fields into the AI prompt.

### Out of scope

- No email-confirmation flow changes.
- No analytics events.
  &nbsp;