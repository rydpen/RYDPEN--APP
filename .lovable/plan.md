## Goal

Let teachers bring student score data into **Quick Analysis** from external files (Excel, CSV) and push results back out — either as a downloadable Excel file or into the Rydpen dashboard / Rydpen AI for deeper analysis.

## What gets added

### 1. Import from external documents
On the Quick Analysis page, add an **"Import file"** button next to "Add row". Supported formats:
- `.xlsx` / `.xls` (Excel)
- `.csv`
- `.tsv`

Behavior:
- User picks a file → we parse it client-side with `xlsx` (SheetJS).
- If multiple sheets, show a small picker dialog to choose one.
- Auto-detect columns by header name (case-insensitive): `name` / `student`, `score` / `marks` / `mark`, `comment` / `remark` / `feedback`. If headers don't match, show a 3-dropdown column-mapper so the user maps columns manually.
- Preview first 5 rows in a confirm dialog before importing → "Import 32 students".
- Replaces the current rows (with an "Append instead" toggle).
- Caps at 300 rows with a friendly toast if exceeded.

### 2. Export to Excel
After analysis runs and `stats` is available, add an **"Export to Excel"** button next to "Save to dashboard". Generates an `.xlsx` with three sheets:
- **Scores** — Name, Raw, Out of, %, Comment, Status (Pass/At risk)
- **Summary** — class avg, pass rate, top 3, bottom 3, distribution table
- **AI insights** — the markdown text from Gemini, plain-text

File downloads as `{title}-rydpen-analysis.xlsx`.

### 3. Send to Rydpen AI for further analysis
Add a **"Discuss in Rydpen AI"** button (appears with the other result actions). It:
- Saves the assessment to the dashboard first (reusing existing `saveToDashboard` logic) if not already saved.
- Navigates to `/grade` with a query param like `?context=quick-assessment&id={quickAssessmentId}` so the AI chat opens pre-loaded with the class context (names, scores, AI summary) as a system message — letting the teacher ask follow-ups like "Group these into intervention tiers" or "Draft parent emails for at-risk students".

### 4. "Send to dashboard" stays as-is
Existing Save to dashboard flow is unchanged — this is the path that already pushes per-student rows into `assignments` + `grading_results` so they appear under Students / Analytics.

## Technical notes

- **Library**: add `xlsx` (SheetJS community build) — handles both import parsing and export generation in one package, ~400KB gzipped, no server roundtrip needed.
- **Files touched**:
  - `src/pages/QuickAnalysis.tsx` — import button, mapping dialog, export button, "Discuss in AI" button
  - `src/pages/Grade.tsx` — read `?context=quick-assessment&id=...` on mount, fetch the `quick_assessments` row, seed the chat with a hidden system context message
  - `package.json` — add `xlsx` dep
- **No DB schema changes needed** — `quick_assessments` already stores `ai_summary` jsonb with `{text, stats}`, which is enough to seed AI context.
- **Edge function**: none added. All import/export happens client-side; "Discuss in AI" reuses the existing chat function with the seeded context.

## Out of scope (ask if you want these)

- Importing PDFs / Word docs of mark sheets (would need OCR — different pipeline).
- Importing directly from Google Sheets URL (would need Google connector).
- Two-way sync (re-importing edited Excel back over an existing assessment).
