## Fix multi-document grading (RAG-style across mixed file types)

### What's broken right now

The edge function logs show:

```text
AI gateway error: 400 Unsupported MIME type: application/octet-stream
grade-assignment error: Error: AI error: 400
```

Root cause inside `supabase/functions/grade-assignment/index.ts`:

1. `fileToDataUri` derives the MIME type from the filename **extension only**. When the extension is uppercase (`.HEIC`, `.JPG`), missing, or unmapped (`.docx`, `.txt`), it falls back to `application/octet-stream` and Gemini rejects the entire request — so even one bad file kills a whole multi-file batch.
2. There is no per-file fallback — if any single attachment fails to attach, the whole grading request 400s instead of skipping that file.
3. Non-image, non-PDF documents (`.docx`, `.txt`) are uploaded by the UI but the edge function has no path to read their text content into the prompt.
4. The Lovable AI gateway expects PDFs as `file` parts, not `image_url` parts — sending PDFs via `image_url` is fragile and fails when the MIME isn't correctly tagged.

### The fix (RAG-style multi-document handling)

```text
For each uploaded file:
   ├── PNG/JPEG/WEBP/GIF/HEIC  → attach as image_url  + Nemotron OCR pre-pass
   ├── PDF                     → attach as file (base64) for Gemini's native PDF reader
   ├── DOCX / DOC / TXT        → extract text server-side, inject as labeled context block
   └── Unknown/unsupported     → SKIP, log, continue (never 400 the whole request)

All extracted artifacts are concatenated into one prompt:
   "## Document 1 (image): <Nemotron OCR transcript>"
   "## Document 2 (pdf): [attached as native file]"
   "## Document 3 (docx): <extracted text>"
   ...then sent to Gemini 2.5 Pro for unified grading.
```

### Backend changes

`**supabase/functions/grade-assignment/index.ts**`

1. **Robust MIME detection in `fileToDataUri**`:
  - Lowercase the extension before lookup.
  - Add `docx`, `doc`, `txt`, `rtf`, `md` to the MIME map.
  - When extension is missing/unknown, sniff the first few bytes (magic numbers): `%PDF` → pdf, `PK\x03\x04` → docx/zip, `\xFF\xD8\xFF` → jpeg, `\x89PNG` → png, etc.
  - Return `null` (skip this file) instead of `application/octet-stream`.
2. **New helper `extractTextFromDocx(bytes)**`:
  - Uses `https://esm.sh/mammoth@1.7.0` (works in Deno) to extract raw text from DOCX.
  - Returns `null` on failure — we just skip that doc.
3. **Rewrite the file-processing loop in GRADING MODE**:
  - Iterate each `image_url` in the assignment, classify it (image | pdf | docx | text | skip).
  - **Images** → push `image_url` part + queue for Nemotron OCR (existing behavior, parallelized with `Promise.allSettled` so one failure can't break the batch).
  - **PDFs** → push as `{ type: "file", file: { filename, file_data: dataUri } }` part (Gemini's native PDF format via OpenRouter-compatible gateway).
  - **DOCX/TXT** → extract text, append to the textPrompt as `## Document N (docx): <text>`.
  - **Unknown** → log + skip, never throw.
  - Build a per-document index header so Gemini knows how many documents and their order.
4. **Wrap each `fileToDataUri` + processing step in try/catch** so a single corrupt file logs and is skipped rather than 500ing.
5. Apply the same fixes to **demo grading mode** (single image branch already there — extend it to also accept PDF data URIs).

### Frontend changes

`**src/pages/Grade.tsx**` — already accepts `image/*,application/pdf,.doc,.docx,.txt` ✅. No change to the upload widget needed. Add a small UX touch: show a chip with the file type so the user sees "PDF", "DOCX", etc.

`**src/components/GradeSubmission.tsx**` — currently only `accept="image/*"`. Update to:

```text
accept="image/*,application/pdf,.doc,.docx,.txt"
```

…and bump the per-message cap from 5 to 10 files so users can submit a fuller batch. Update labels from "Photos of Work" to "Photos or Documents".

### Failure handling matrix


| Scenario                                | Behavior                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------- |
| Mixed batch (3 images + 1 PDF + 1 DOCX) | All 5 processed, single Gemini call with text + images + PDF attached.     |
| One file is corrupt / unsupported       | That file is skipped + logged, the rest proceed.                           |
| All files fail to read                  | Return 422 with a clear message instead of 400.                            |
| Nemotron OCR down                       | Skip OCR pre-pass, Gemini still grades from raw images (today's fallback). |
| DOCX parse fails                        | Skip that doc, continue with the rest.                                     |
| Gemini returns 429/402                  | Existing handling (rate-limit / credits-exhausted messages).               |


### No DB or config changes

No migrations, no new secrets (`NVIDIA_API_KEY` already present), no schema edits. All multi-document state fits inside the existing `assignments.image_urls` array and `grading_results.raw_response` JSONB.

### Files edited

- `supabase/functions/grade-assignment/index.ts` — MIME sniffing + per-file try/catch + DOCX/TXT extraction + PDF as `file` part + parallelized OCR with `Promise.allSettled`.
- `src/components/GradeSubmission.tsx` — accept PDFs/DOCX/TXT, raise cap to 10, relabel.

### Out of scope

- No vector DB / true embeddings RAG (overkill for a per-assignment grading flow — Gemini's 1M-token context already handles 5-10 docs in one shot).
- No async job queue (current synchronous flow stays well under edge function timeout for ≤10 typical documents; if users hit timeouts later we can move to a queue).
- No streaming of partial results.

also let the ai support all form of documents it seem its only supporting pdf alone  i want to support all doc even images  also the ai alogrithm should work that it first identify student name uplaod it in the system like this alogrithm i had design it   because its not in just ask ai student name and details it say i doesnot know yet the document i just upload has all that detail of students 