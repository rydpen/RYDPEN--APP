# Originality Check (AI Detection + Plagiarism)

Add an "Originality" report to every grading result that flags two things:
1. **AI-generated writing** (ChatGPT/Gemini-style)
2. **Plagiarism** — text overlap with the teacher's other submissions in their own account

Runs automatically on every new grading, and a manual "Re-check originality" button is available on each result.

## What the teacher sees

On each grading result card, a new **Originality** section:
- AI-likelihood: 0–100% with badge (Likely human / Mixed / Likely AI)
- Plagiarism score: 0–100% with badge (Original / Some overlap / High overlap)
- Top 3 reasons the AI flagged it (e.g. "uniform sentence rhythm", "low burstiness", "generic transitions")
- Up to 3 matching snippets from the teacher's other submissions, each linking to the source assignment with student name + match %
- A "Re-check originality" button to re-run on demand

A new column **Originality** appears in the Dashboard grading list with a colored dot, sortable, filterable to "Flagged only".

## How it works

**AI detection** — Uses Gemini 2.5 Flash via Lovable AI Gateway (no extra key). Prompt asks the model to score AI-likelihood, justify with linguistic markers (perplexity-style cues, sentence-length variance, vocabulary patterns, hedging, hallucinated specifics), and return structured JSON. Disclosed to teachers as "AI estimate, not proof" to set expectations.

**Plagiarism (own corpus)** — For each new submission, normalize text and split into 5-word shingles. Look up shingle hashes against all of the teacher's prior `assignments.text_content` (same `user_id`). Compute Jaccard similarity per candidate, return top 3 matches above a 15% threshold with the matching passages highlighted. Pure SQL + edge function — no external API.

**When to run**
- Auto: at the end of `grade-assignment` edge function, write originality results into the new column.
- Manual: new edge function `check-originality` invokable from the result card; same logic, updates the row.

## Technical section

### Database
New migration adds to `grading_results`:
- `ai_likelihood numeric` (0–100)
- `ai_reasons text[]`
- `plagiarism_score numeric` (0–100)
- `plagiarism_matches jsonb` — `[{ assignment_id, student_name, similarity, snippet }]`
- `originality_checked_at timestamptz`

New table `submission_shingles`:
- `id`, `user_id`, `assignment_id` (FK-style, no auth.users ref), `shingle_hash bigint`, `created_at`
- Index on `(user_id, shingle_hash)` for fast lookup
- RLS: users see/insert only their own rows
- Populated when an assignment is graded

### Edge functions
- **`grade-assignment`** (existing): after grading completes, build shingles + run originality, persist results.
- **`check-originality`** (new): accepts `{ assignmentId }`, re-runs AI detection + plagiarism scan, updates `grading_results`.

Both use `google/gemini-2.5-flash` via Lovable AI Gateway with structured JSON output. CORS + JWT validation per project standard.

### Frontend
- `GradingResultCard.tsx` — add Originality section with badges, reason chips, expandable match list, "Re-check" button calling `check-originality`.
- `Dashboard.tsx` / grading list — add Originality column + filter chip.
- New small component `OriginalityBadge.tsx` for reuse.

### Limits / cost
- Originality check counts as 1 message toward the 10/month free limit (admin bypass keeps working).
- Image-only submissions: AI detection runs on OCR'd text from `text_content` after grading; if no text extracted, originality is skipped with a "Not enough text" note.

### Out of scope
- Web-source plagiarism (would need a search API + secret).
- Cross-teacher comparison (privacy — each teacher's corpus stays isolated).
