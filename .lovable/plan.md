## What's actually broken

From the live edge-function logs and the code:

1. **"Non-2xx status code" on upload** — `grade-assignment` runs a 4-stage sequential AI pipeline (triage → 3-way ensemble → reviewer → feedback). On real submissions it takes 30–60+ seconds. The frontend calls it with a synchronous `supabase.functions.invoke(...)`, which hits the gateway response timeout and returns "non-2xx". This is the root cause of the error the user sees.
2. **One persona always fails on PDFs** — Persona `C-rubric-bound` uses `openai/gpt-5-mini`, which the gateway rejects with `Invalid MIME type. Only image types are supported.` whenever the upload is a PDF. Logs confirm: `ensemble partial failures: persona: "C-rubric-bound"`.
3. **Slow OCR** — NVIDIA Nemotron is only run for PNG/JPEG images. PDFs (the common case) skip Nemotron entirely and rely on Gemini doing its own slow OCR inside the 30-second triage stage.
4. **Quality vs. speed mismatch** — running `gemini-2.5-pro` three times in the ensemble + once in the reviewer is the bulk of the wall-clock. We don't need 3 graders to grade one paper.

## Fix plan

### 1. Collapse the pipeline (faster + still accurate)

Replace the 4-stage chain with a **2-stage** flow:

```text
[OCR + decode]  →  [Single grader pass]  →  [Feedback writer]
```

- **One grader call** instead of triage + 3-way ensemble + reviewer. Uses `google/gemini-2.5-pro` with the existing `submit_grading_result` tool — it already returns student name, per-question scores, overall score, and grade in one call. Triage/ensemble/review just duplicated work the grader can do directly.
- **Feedback writer** stays (`google/gemini-2.5-flash`) so prose is generated quickly in the teacher's preferred language.
- Net: ~3 sequential LLM calls collapse to 2, total wall time goes from ~45–60s to ~10–15s.

Keep the rubric block, teacher-context block, and OCR injection exactly as today.

### 2. Make NVIDIA OCR actually help on PDFs

The user explicitly wants NVIDIA OCR speed. Add a PDF → image pre-step so Nemotron is used on PDFs too:

- Render each PDF page to a PNG using `pdfjs-dist` (Deno-compatible via `npm:`). Cap to first 10 pages.
- Run those page-images through the existing `runNemotronOcr` in parallel (already `Promise.allSettled`).
- Inject the high-confidence transcript into the grader prompt, same as today.
- Also pass the rendered page images to Gemini as `image_url` (instead of the raw PDF) so the grader sees layout/diagrams without the slow PDF pre-processing inside Gemini itself.

This kills two birds: (a) Nemotron speed-up applies to PDFs, (b) the OpenAI MIME error disappears because we never send raw PDFs to any model.

### 3. Run grading as a background job (fixes the non-2xx error)

Per the recommended Lovable Cloud pattern for long AI work:

- New table `grading_jobs` (`id`, `assignment_id`, `user_id`, `status` `queued|processing|complete|failed`, `progress`, `result_id`, `error`, timestamps). RLS: owner-only.
- `grade-assignment` returns **immediately** with `{ job_id }` after inserting the row. The actual pipeline runs inside `EdgeRuntime.waitUntil(...)` and updates `grading_jobs` as it progresses (`ocr → grading → feedback → complete`).
- Frontend (`GradeSubmission.tsx`) replaces the synchronous invoke with: invoke → get `job_id` → poll `grading_jobs` every 2s until `complete|failed` → on complete, fetch the `grading_results` row and show it.
- The grading UI shows a live progress label ("Reading documents…", "Grading…", "Writing feedback…") driven by `status`/`progress`.

This eliminates the gateway-timeout "non-2xx" failures even on slow networks or big multi-page PDFs.

### 4. Drop the failing OpenAI persona

Since we're collapsing to a single grader, `openai/gpt-5-mini` is no longer in the path. If we ever bring an ensemble back, route it through Gemini models only when any non-image inputs are present (gate on MIME type).

## Out of scope

- No changes to chat mode, demo mode, originality detection, or AI memory extraction — only the grading path is touched.
- No UI redesign — only the submit/polling logic and a small progress label in `GradeSubmission`.

## Technical section

**Migration**

- `grading_jobs` table with the columns above + RLS (`auth.uid() = user_id` for select/insert/update).

**Edge function `grade-assignment`**

- New `processGradingJob(jobId, assignmentId, userId)` async function holding the current grading body.
- Insert `grading_jobs` row, fire `EdgeRuntime.waitUntil(processGradingJob(...))`, return `{ job_id }` in <1s.
- Replace `triageAndInterpret` + ensemble + `reviewerReconcile` with a single `gradingPassFull(...)` call that uses `GRADING_TOOL`. Keep `generateFeedback` step.
- PDF handling:
  - Add `renderPdfToPngs(bytes, maxPages=10)` using `npm:pdfjs-dist` + a tiny canvas polyfill (`npm:canvas` is not Deno; use `pdfjs-dist`'s `getDocument` + render to `OffscreenCanvas` via `npm:@napi-rs/canvas` or fall back to passing PDF directly to Gemini if rendering fails — non-blocking).
  - Run Nemotron on rendered pages alongside any uploaded PNG/JPEG.
- Update `grading_jobs.progress` between stages.

**Frontend `src/components/GradeSubmission.tsx`**

- After upload + insert, invoke `grade-assignment` → `{ job_id }`.
- Poll `grading_jobs` (Supabase select) until `status = complete | failed`. Show transient status text in the submit button.
- On complete: call `onGradingComplete()` and toast the score (fetched from `grading_results` row by `assignment_id`).
- On failed: surface `error` in the toast.

**Files changed**

- `supabase/migrations/<new>.sql` — new `grading_jobs` table + RLS.
- `supabase/functions/grade-assignment/index.ts` — pipeline collapse, PDF rasterisation + Nemotron, background job pattern.
- `src/components/GradeSubmission.tsx` — invoke + poll, progress label.
- `src/integrations/supabase/types.ts` — auto-updates from migration.
