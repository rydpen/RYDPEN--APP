

## Add Voice Input + Multi-File Attach with Progress to AI Grading Chat

Upgrade the `/grade` chat input bar so teachers can speak instead of typing, attach multiple files (PDFs, docs, images) at once, and see a clear upload-to-100% progress indicator per file.

### 1. Voice input (speech-to-text)

In `src/pages/Grade.tsx`:

- Add a **mic button** next to the attach button in the input bar.
- Use the browser's built-in **Web Speech API** (`window.SpeechRecognition || window.webkitSpeechRecognition`) — no API keys, no extra cost, works offline-ish in Chrome/Edge/Safari.
  - Continuous + interim results so the textarea fills in live as the teacher speaks.
  - Language defaults to `en-US` (works for Kenyan English; can be expanded later).
- Mic button states:
  - **Idle**: outline mic icon.
  - **Listening**: filled red pulsing mic, subtle ring animation, tooltip "Tap to stop".
  - **Unsupported**: hidden + small toast on first hover ("Voice input not supported in this browser — try Chrome").
- Click again or press Esc to stop. Final transcript is appended to whatever is already in the textarea (so users can dictate, edit, then send).
- Auto-stops after 60s of silence to save battery.
- Respects `prefers-reduced-motion` — no pulse animation in that case.

### 2. Attach icon + multi-file upload

In `src/pages/Grade.tsx` (and `src/components/GradeSubmission.tsx` if used on dashboard):

- Replace the current upload icon with **`Paperclip`** from `lucide-react` (industry-standard "attach" affordance, like Gmail/Slack/ChatGPT).
- Tooltip: "Attach files".
- File input changes:
  - `accept="image/*,application/pdf,.doc,.docx,.txt"` — images, PDFs, Word, plain text.
  - `multiple` already on; raise visible cap from current limit to **10 files per message** (matches Lovable's own upload cap).
  - Total combined size cap: 50 MB (toast + reject if exceeded).
- Show a **horizontal scrollable strip of attachment chips** above the input bar:
  - Each chip: small thumbnail (image preview) or file-type icon (`FileText` for PDF/doc, `Image` for images), filename (truncated to ~18 chars), file size, remove `X` button.
  - Click chip → opens preview (image) or just the filename tooltip (docs).

### 3. Simulated upload progress to 100%

For each attached file, show a real-feeling progress bar inside its chip:

- On file select, immediately start an animated progress bar (0 → 100%) using `framer-motion` or a simple `requestAnimationFrame` loop.
- For files that genuinely upload (to Supabase storage in `GradeSubmission.tsx`), wire the **real** Supabase upload progress where available; otherwise simulate with an ease-out curve over ~1.5–3s scaled by file size:
  - 0–70% in ~60% of the time (fast),
  - 70–95% slows down,
  - jumps to 100% the moment the actual upload resolves.
- States visualised on each chip:
  - **Uploading**: thin progress bar at bottom of chip + `%` overlay.
  - **Done**: green check icon, bar fades out.
  - **Failed**: red border + retry icon (click to retry that single file).
- Uses existing `Progress` component (`src/components/ui/progress.tsx`) styled compactly.

### 4. Send button behaviour

- Send is disabled while any attachment is still uploading (button shows spinner).
- Once all reach 100%, send activates automatically.
- If user is dictating, send button shows mic-pulse instead of spinner — pressing it stops the mic AND sends.

### 5. Accessibility & polish

- Mic and attach buttons have proper `aria-label`s.
- Keyboard: `Alt+M` toggles mic, `Alt+A` opens file picker.
- Screen-reader live region announces "Listening…", "Heard: <last interim>", "Upload complete: filename".
- All new UI uses existing tokens (no new colors).

### Files touched

- `src/pages/Grade.tsx` — mic button, voice hook integration, paperclip icon, multi-file chips with progress, send-button state machine.
- `src/components/GradeSubmission.tsx` — same paperclip + progress treatment for the dashboard form (raise to 10 files, add per-file progress).
- `src/hooks/useVoiceInput.ts` — **new**, wraps Web Speech API with start/stop/transcript/interim/error/supported.
- `src/components/AttachmentChip.tsx` — **new**, reusable chip with thumbnail, name, size, progress bar, remove/retry.

### Out of scope

- No ElevenLabs / paid STT — Web Speech API is free, no key needed, good enough for note-style dictation. (We can upgrade to ElevenLabs `scribe_v2_realtime` later if accuracy in noisy classrooms becomes an issue.)
- No backend changes to `grade-assignment` edge function — it already accepts multiple image URLs; PDFs/docs will be uploaded to the same `assignments` storage bucket and passed through as additional `image_urls` (PDFs are handled by the existing Gemini OCR path).
- No changes to pricing, auth, dashboard analytics, or memory.

