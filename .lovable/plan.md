

# Redesign AI Grading Page as Chat-Style Interface

Inspired by the reference images, the /grade page will be transformed from a traditional form into a conversational chat-style interface where teachers simply upload files/images or type a message, and the AI responds with grading results inline.

## Current State
The /grade page is a form with multiple input fields (title, subject, grade level, student name, text area, image uploads) followed by a separate results view. This is functional but not intuitive for the core use case: "upload a test, get it marked."

## New Design

### Layout
A centered chat interface similar to the reference screenshot:
- **Welcome state**: Rydpen sparkle icon, "How can I help today?" heading, subtitle mentioning "upload a test to be marked", and quick-action suggestion chips (e.g., "Grade a math test", "Mark an English essay", "Analyze handwriting")
- **Chat input bar**: Fixed at the bottom with a text input, attachment button (for images/PDFs), camera button, and send button
- **Message thread**: Messages scroll upward showing user uploads/text and AI grading responses

### Chat Flow
1. Teacher types a message or uploads images/files — minimal metadata needed (no mandatory title/subject form)
2. The AI auto-detects subject, grade level, and student name from the uploaded content
3. Grading results appear as a styled assistant message (reusing GradingResultCard) with export actions inline

### Technical Changes

**`src/pages/Grade.tsx`** — Full rewrite:
- State: `messages[]` array with `{ role, content, images?, result? }` entries
- Welcome screen with suggestion chips that pre-fill the input
- Bottom input bar with attachment (images + accept PDF), camera, and send
- Messages rendered in a scrollable area
- On submit: show user message with previews, then call grading edge function, then append AI result message
- Auto-generate title from first message or filename
- Export buttons embedded in each AI result message

**`supabase/functions/grade-assignment/index.ts`** — Minor update:
- Make `title` field optional/auto-generated if not provided
- AI system prompt already identifies as Rydpen

**Database migration** — Make `title` column nullable or default:
- `ALTER TABLE assignments ALTER COLUMN title SET DEFAULT 'Untitled Assignment'`

**No changes needed**: GradingResultCard, exportUtils, edge function logic all remain intact.

### UI Details
- Welcome icon: Sparkles icon (lucide) in a soft rounded container
- Suggestion chips: Rounded pill buttons with light border, one-click to set input
- Input bar: Rounded with icon buttons for attach, camera, and a colored send button
- Messages: User messages right-aligned with image previews; AI messages left-aligned with full grading card
- Maintains all existing export options (PDF, PPTX, Excel, WhatsApp, copy) within each result message

### Files to Create/Edit
1. **Edit** `src/pages/Grade.tsx` — Chat-style UI rewrite
2. **Edit** `supabase/functions/grade-assignment/index.ts` — Handle missing title gracefully
3. **Migration** — Make title have a default value

