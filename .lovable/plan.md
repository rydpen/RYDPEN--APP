## Problems

1. **Chat questions get misrouted to grading.** `isGradingRequest()` in `Grade.tsx` flips to grading mode whenever the user merely mentions words like "test", "exam", "essay", "assignment", "homework". So "how do I write a good test?" or "what's a good rubric for an essay?" silently turns into a grading attempt with no file → confusing failures and wrong tool-use.

2. **The grader is a single Gemini call, not the pipeline in your diagram.** Today: NVIDIA OCR → one Gemini-2.5-Pro call that does triage + grading + feedback in a single shot. Your diagram requires 7 distinct stages with an ensemble, a reviewer, and a separate feedback writer.

## Fix 1 — Smart intent routing (frontend + backend)

Replace the keyword-only `isGradingRequest` with a clear, deterministic rule **plus** a server-side intent classifier as a safety net.

Frontend rule in `src/pages/Grade.tsx`:
- If there are attachments → grading.
- Else if the message starts with an explicit grade verb ("grade ", "mark ", "score this", "evaluate this paper", "assess this submission") → grading.
- Otherwise → chat. (No more triggering on the word "test" or "essay" alone.)

Backend safety net in `supabase/functions/grade-assignment/index.ts`:
- Add a tiny **Triage step** (Gemini 2.5 Flash, structured output) that classifies the incoming message+attachments as `chat | grade | refuse_off_topic` before any heavy work runs. If frontend says "chat" but user pasted a full student answer, it can still upgrade to grade — and vice versa, prevents accidental grading of pure questions.

## Fix 2 — Implement the 7-stage pipeline

Rebuild the grading path inside `supabase/functions/grade-assignment/index.ts` as named, observable stages that mirror the reference image exactly. Each stage logs its name, duration, and a short status so we can debug per-stage in the function logs.

```text
Student Work
   │
   ▼
[1] Proprietary Extraction Algorithm   ← existing Nemotron OCR + PDF/DOCX/text decoders
   │
   ▼
[2] Triage & Interpretation Model      ← Gemini 2.5 Flash, structured output
   │   • detects: subject, grade level, assessment type
   │   • extracts: student_name, student_id
   │   • segments: per-question list (q#, prompt, student answer, max marks if visible)
   │   • picks routing hints for grading models
   │
   ├──────────┬──────────┐
   ▼          ▼          ▼
[3a] Grading [3b] Grading [3c] Grading      ← 3 independent grading passes
     Model A      Model B      Model C        in parallel via Promise.allSettled
   (gemini-2.5-pro,  (gemini-2.5-flash,  (openai/gpt-5-mini,
    "strict examiner") "lenient coach")    "neutral rubric-bound")
   │          │          │
   └──────────┼──────────┘
              ▼
[4] Reviewer Model                     ← Gemini 2.5 Pro
   • receives: triage output + 3 grading JSONs + rubric (if any)
   • reconciles per-question scores (median/weighted, flags disagreements)
   • produces final overall_score, grade letter, per_question_scores
   • notes any low-confidence items for the feedback stage
   │
   ▼
[5] Feedback Model                     ← Gemini 2.5 Flash
   • receives: reviewer's verdict + triage segmentation
   • writes: summary, strengths, weaknesses, detailed_feedback,
     suggestions, study_recommendations
   • uses teacher's preferred feedback language from profile
   │
   ▼
[6] Grades & Feedback Generated        ← assemble final JSON, persist to grading_results,
                                         attach pipeline_meta (timings, model versions,
                                         OCR confidence, agreement %)
```

Key implementation details:
- Wrap all model calls in a small `runStage(name, fn)` helper that logs and times each stage.
- Run [3a/3b/3c] with `Promise.allSettled`; if 1 fails, reviewer still gets the other 2. If all 3 fail, return a 502 with a clear message instead of silently falling back.
- Reviewer reconciliation rule: per question, take the median of the 3 scores; if max-min spread > 25% of max_score, mark as `disputed: true` and the feedback model must explicitly explain the trade-off.
- Persist new `pipeline_meta` JSON on `grading_results.raw_response` (already a JSON column) — no schema change needed.
- Keep the existing `submit_grading_result` tool schema as the **final** output contract so the rest of the app (cards, history, dashboard) keeps working unchanged.
- Demo mode (unauthenticated hero demo) stays as the single-call path — the full ensemble is only for authenticated grading to keep latency/cost sane.

## Files to change

- `src/pages/Grade.tsx` — rewrite `isGradingRequest` (frontend rule above).
- `supabase/functions/grade-assignment/index.ts` — refactor the authenticated grading branch into the 7 stages above; add `runStage` helper, `triageAndInterpret`, `runGradingEnsemble`, `reviewerReconcile`, `generateFeedback`, and `assembleFinal`. Add the server-side triage safety net for chat-vs-grade routing.

## Out of scope

- No DB schema changes.
- No UI redesign of the chat surface (your previous polish stays).
- No change to demo mode, quick-analysis, or analyze-class functions.
