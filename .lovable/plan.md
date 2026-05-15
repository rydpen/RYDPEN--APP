## 1. More Accurate AI Detection

Replace the single-call Flash heuristic with a stronger multi-signal scorer:

- **Upgrade model + prompt** — Switch the AI-detection call from `gemini-2.5-flash` to `gemini-2.5-pro` for the linguistic judgment, with a tighter rubric (perplexity proxy, burstiness, lexical diversity, hedging cadence, mechanical perfection, hallucinated specifics, voice/persona, error patterns expected for the grade level). Few-shot examples   ----( also make sure it work also with the nvidia api bto reduce on the cost ) for "clearly human", "clearly AI", "AI-edited human" anchor the scale.
- **Statistical pre-features** — Compute deterministic signals in the edge function before the AI call and feed them in as evidence:
  - sentence-length mean & stdev (burstiness)
  - type/token ratio
  - punctuation/whitespace regularity
  - hedge-word frequency, transition-word density
  - n-gram repetition score
  - average word length, % words >12 chars
- **Two-pass + agreement** — Run the detector twice with different framings (analytic vs. holistic). Final `ai_likelihood` = average; flag "low confidence" if the two passes disagree by >25 pts. Store both raw scores in `raw_response` for transparency.
- **Calibration & verdict thresholds** — `<25 likely_human`, `25–60 mixed`, `60–80 likely_ai`, `>80 highly_likely_ai`. Add a `confidence` field (`low|medium|high`) based on text length and inter-pass agreement.
- **Grade-level awareness** — Pass `grade_level` and `subject` from the assignment so the model doesn't penalize a polished Form 4 essay the same way it would a Grade 3 paragraph.
- **Frontend** — `GradingResultCard` shows the verdict + confidence badge and an "estimate, not proof" disclaimer, plus the new reason chips.

## 2. AI Memory (tasks, preferences, grading patterns)

Give Rydpen AI persistent cross-session memory beyond the current RAG window.

- **New table `ai_memories**` — `id`, `user_id`, `kind` (`fact`|`preference`|`task`|`grading_pattern`), `content` (text), `metadata` jsonb, `importance` (1–5), `last_used_at`, `created_at`. RLS: owner-only.
- **Auto-extraction** — After each chat turn, a lightweight `gemini-2.5-flash` call extracts new memories from the user message (e.g. "I'm preparing a Grade 6 science test for Friday" → task; "I prefer concise feedback" → preference). Deduped against existing memories by embedding-free fuzzy match.
- **Auto-recall** — On every chat request, the most relevant memories (by `kind` + recency + keyword match against the user's message) are injected into the system prompt under a new `## TEACHER MEMORY` section, alongside existing RAG context.
- **Grading patterns** — At end of each grading run, append a compact pattern record (subject, common strengths/weaknesses, average score, notable issues) into `ai_memories` with `kind=grading_pattern`. The chat now references things like "your Grade 5 maths class has been struggling with fractions over the last 3 assignments."
- **Task tracking** — Tasks have `status` (`open`|`done`) in metadata. AI can mark them done when the user mentions completion. New `/settings` panel "AI Memory" lets the teacher view, edit, or delete any memory (transparency + control).
- **Token budget** — Cap injected memory at ~1.5k tokens; rank by importance × recency.

## 3. School Activation Codes (admin-issued, emailed)

Admin-only invite flow: school admins generate codes and email them to teachers; new teachers must enter a valid code to finish onboarding.

### Roles & data

- New table `schools`: `id`, `name`, `created_by` (admin user_id), `created_at`.
- New table `school_activation_codes`: `id`, `school_id`, `code` (8-char A–Z/2–9, unique), `email` (intended recipient), `created_by`, `used_by` (nullable user_id), `used_at`, `expires_at` (default 30 days), `status` (`active`|`used`|`revoked`).
- Extend `profiles`: `school_id uuid`, `is_school_admin boolean default false`.
- RLS: school admins read/write codes for their `school_id`; teachers can only read a code by exact `code` value (for validation).

### Admin flow (new page `/school-admin`, only visible to `is_school_admin`)

- Create / rename school
- Invite teachers: enter email(s) → generates a code per email → calls new edge function `send-activation-code` which uses the existing transactional email infrastructure (`send-transactional-email`) with a new template `activation-code.tsx` (Rydpen-branded, navy header, code in mono pill, expiry notice).
- List of pending/used/revoked invitations with resend & revoke actions.

### Teacher onboarding change

- Add a new Step 1 to `OnboardingDialog`: "Enter your activation code". Validates against `school_activation_codes` (active, not expired, matching email or unrestricted). On success, sets `profiles.school_id` and marks code `used`. Existing users (already onboarded) are not affected.
- If a teacher signs up without a code, they see a "Request access from your school admin" screen; we don't auto-issue codes.

### Bootstrapping the first admin

- Hardcoded admin emails (already used for usage-limit bypass) auto-get `is_school_admin = true` via trigger on profile creation.
- Manual SQL note in the technical section for promoting additional admins.

## Technical section

**Edge functions**

- `check-originality` — switch model to `gemini-2.5-pro`, inject computed statistical features, run two prompts, average + confidence. Also accept `grade_level`/`subject` from the assignment.
- `chat` (existing) — before calling the model, fetch relevant `ai_memories`, inject into system prompt; after model returns, fire-and-forget `extract-memories` call.
- `extract-memories` (new) — Flash call returning structured `{kind, content, importance, metadata}` array; upserts into `ai_memories`.
- `grade-assignment` — after grading, write a `grading_pattern` memory.
- `send-activation-code` (new) — admin-only (verifies caller's `is_school_admin`), generates code, inserts row, calls `send-transactional-email` with template `activation-code`.

**Templates**

- New `supabase/functions/_shared/transactional-email-templates/activation-code.tsx` registered in `registry.ts`.

**Frontend**

- `OnboardingDialog`: new code-entry step.
- `Settings`: "AI Memory" section listing memories with delete buttons.
- New `pages/SchoolAdmin.tsx`: school management + invite UI.
- `App.tsx`: add `/school-admin` route guarded by `is_school_admin`.
- `GradingResultCard`: add confidence badge + "highly likely AI" tier.

**Migrations**

- `ai_memories`, `schools`, `school_activation_codes` tables with RLS.
- `profiles.school_id`, `profiles.is_school_admin` columns.
- Trigger on `profiles` insert to set `is_school_admin = true` for hardcoded admin emails.
- New columns on `grading_results`: `ai_confidence text`, `ai_pass_scores jsonb` (for the two-pass debug data).

**Out of scope**

- Multi-school per teacher.
- Self-serve school registration (admins only by invite or hardcoded list for now).
- Vector embeddings for memory recall (using keyword + recency ranking; can upgrade later).