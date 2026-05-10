
# Plan: Classes, Quick Analysis, Onboarding v2, Pro Upsell

Four connected features so a teacher with multiple classes can work fast — by typing scores instead of always uploading photos — and new users get guided in clearly with a Pro nudge at the end.

---

## 1. Multi-class management

A teacher (e.g. a lecturer) can run several classes in parallel — different course names, levels, subjects, students. Today everything is loose under a single user; we need a `class` concept everything hangs off.

**What the user gets**
- New "Classes" page (sidebar nav): list of classes as cards with student count, last activity, avg score.
- Create / edit / archive class → name, subject, grade level, optional description, optional color tag.
- A global **Class switcher** in the dashboard header. Picking a class filters Dashboard, Students, Reports, Analytics, and Quick Analysis.
- "All classes" option keeps the current cross-class view.
- When grading (photo flow) or running quick analysis, the active class is auto-attached; teacher can override.

**Technical**
- New table `classes` (id, user_id, name, subject, grade_level, description, color, archived_at, timestamps) + RLS by `user_id`.
- Add nullable `class_id` columns to `assignments` and a new column on `grading_results` (or rely on assignment's class_id). Backfill not needed — existing rows stay "unassigned".
- React context `ActiveClassProvider` exposing `{ activeClassId, setActiveClassId, classes }`, persisted in localStorage.
- All dashboard queries gain `.eq('class_id', activeClassId)` when set.
- Lightweight `useClasses()` hook for fetching/CRUD.

**Decision (skipped Q1):** Going with **full class manager, no roster**. Student names stay free-text on assignments — matches how grading already works and avoids forcing teachers to pre-load rosters.

---

## 2. Quick Analysis (manual score entry)

For teachers (especially lower-primary) who just want fast class-level insights without photographing papers.

**What the user gets**
- New `/quick-analysis` page reachable from Dashboard ("Quick Analysis" CTA) and sidebar.
- Top bar: assignment title, subject, date, max score, **active class** picker.
- A spreadsheet-style grid:
  - Columns: Student name · Score · Optional comment
  - Add row, delete row, paste-from-Excel support (split tabs/newlines into rows), keyboard nav (Enter = next row).
- "Analyze" button → instantly renders:
  - Class average, median, highest, lowest, % pass (configurable threshold), distribution histogram, top 3 / bottom 3.
  - **AI summary** (Gemini Flash via existing `analyze-class` pattern): strengths, weaknesses, who needs intervention, suggested next steps. Streams in.
- "Save to dashboard" persists results so trends roll up into Students/Reports/Analytics.

**Technical**
- New table `quick_assessments` (id, user_id, class_id, title, subject, max_score, pass_mark, created_at, ai_summary jsonb).
- Reuse `grading_results` for per-student rows by also writing lightweight rows: assignment row tagged `input_type='manual'`, grading_result rows with `overall_score`, `student_name`, no detailed_feedback. This keeps Dashboard / Students / Reports unchanged.
- Reuse / extend the `analyze-class` edge function for the AI summary call (Gemini Flash, no images, cheap).
- CSV/paste import handled client-side (no extra deps; small parser).

**Decisions (skipped Q2 & Q3):** **Spreadsheet grid + paste-from-Excel** in one UI; results **save into the unified dashboard** so analytics stay one source of truth.

---

## 3. Onboarding v2

Current `OnboardingDialog` already asks school + subjects + grade levels + language. We refine it so it maps cleanly to the new class concept and feels more like a guided setup.

**Changes**
- Step 1: Role selector (Primary teacher / Secondary teacher / Lecturer / Tutor / Admin) + school name.
- Step 2: Subjects + grade levels (existing chips, copy refined).
- Step 3: **Create your first class** — pre-filled from step 2 picks, editable. Skippable. If filled, creates a row in `classes` and sets it active.
- Step 4: Feedback language (existing).
- Step 5: **Pro upsell modal** (see §4) — shown right after Finish.
- Persist all answers to `profiles` as today; new `role` values stored on profile.

---

## 4. Pro upsell popup

Appears immediately after onboarding completes, and also accessible later from a "Upgrade" button in the nav.

**What the user sees**
- Modal titled "Unlock Rydpen Pro".
- Bullet list of benefits sourced from `/pricing` (unlimited grading, advanced analytics, priority AI, multi-class reports, exports).
- Two buttons: **Go Pro** → routes to `/pricing` with `?source=onboarding`. **Skip for now** → closes modal.
- Records the choice on `profiles.pro_upsell_choice` (`interested` | `skipped` | `null`) + `pro_upsell_seen_at` so we don't show it twice and can email-follow-up later.

**Decision (skipped Q4):** **Info modal + Skip, plus track the choice.** No checkout wired now (payments aren't enabled yet); the existing `/pricing` page handles conversion.

---

## Build order

1. DB migration: `classes`, `class_id` on `assignments`, `quick_assessments`, profile columns (`role` already exists; add `pro_upsell_choice`, `pro_upsell_seen_at`).
2. `ActiveClassProvider` + class switcher in Navbar/Dashboard header.
3. Classes page (list + create/edit dialog).
4. Wire class filtering into Dashboard / Students / Reports / grading flow.
5. Quick Analysis page (grid + paste import + analyze + save).
6. Extend `analyze-class` edge function for Quick Analysis payloads (or add a dedicated `quick-analyze` function — decided during build based on prompt differences).
7. Onboarding v2 (add role step + first-class step).
8. Pro upsell modal + nav "Upgrade" button + tracking columns.
9. Smoke-test: create class → quick-analyze → see results in dashboard filtered by class.

---

## Notes / non-goals

- No payment integration in this round (Pro modal just routes to pricing).
- No student roster table — student names stay free-text per assignment for now; can add later without breaking anything.
- Existing photo grading flow keeps working unchanged; class is just a new optional tag.
