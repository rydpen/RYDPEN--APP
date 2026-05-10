## Goal

Make `/grade` feel calmer, friendlier, and more inviting on first open — modeled on the uploaded reference (waving-hand greeting, three prominent suggestion cards, a roomy composer with quick-action chips below). Visual + layout only; grading logic, history sidebar, edge functions, and rubric/voice/upload behavior stay untouched.

## What changes (Grade.tsx welcome state)

1. **Greeting block**
  - Replace the small primary-tinted Sparkles tile with a large 👋 emoji (or time-aware: 🌅 morning / ☀️ afternoon / 🌙 evening).
  - Headline: "Good {morning/afternoon/evening}, {firstName}" (fallback "Hey there").
  - Subhead in muted tone: "What would you like to work on?"
  - Generous vertical spacing, centered, no card chrome.
2. **Three hero suggestion cards** (replaces the current chip cloud)
  - Card 1 — Grade an assignment · FileText icon · "Upload a paper or photo and get instant scored feedback."
  - Card 2 — Plan a lesson · BookOpen icon · "Generate a CBC-aligned lesson plan in seconds."
  - Card 3 — Quick class analysis · Sparkles/BarChart icon · "Type in scores and see class performance instantly." (links to `/quick-analysis`)
  - Style: soft `bg-card` with `border-border`, rounded-2xl, hover lifts to `bg-accent/40`, icon in a small tinted square top-left, one-line title, two-line muted description. Equal-height grid, 1 col on mobile / 3 cols ≥sm.
3. **Quick-action chip row** (below the composer, mirroring the reference's "Draft an email / Write a script…")
  - Keep the existing `SUGGESTIONS` list but render as a horizontal, scrollable single row of pill chips under the input — not above. Trim default visible to ~6 with horizontal scroll.
  - Tapping a chip pre-fills the textarea and focuses it (existing behavior). -------this suggestions should be down after the chat bar there like claude 
4. **Composer polish**
  - Wider rounded-3xl container with stronger inner padding.
  - Placeholder: "Ask Rydpen AI anything…" with a subtle ✨ glyph at end of placeholder line.
  - Send button becomes a circular filled primary button (matches reference), disabled state desaturated.
  - Attach (paperclip) + camera + mic icons left-aligned inside the composer; current voice/upload logic preserved.
5. **Header**
  - Keep existing 12px header but reduce visual weight: drop the "Rydpen AI" label tile when on welcome state to keep focus on the greeting (still shown once messages exist). Usage pill + Dashboard back button unchanged.
6. **Active conversation state** (`messages.length > 0`)
  - Unchanged structure, but apply the same composer restyle so it feels consistent.

## Out of scope

- Sidebar / history panel layout
- GradingResultCard internals
- Edge functions, rubric selection logic, attachments pipeline, voice fallback
- Theme tokens (use existing semantic tokens only)

## Technical notes

- All changes confined to `src/pages/Grade.tsx`. No new components needed; if the welcome block grows >120 lines, extract `GradeWelcome.tsx` under `src/components/`.
- Time-of-day greeting: derive from `new Date().getHours()` once on mount.
- Use semantic tokens only (`bg-card`, `bg-accent`, `text-muted-foreground`, `border-border`, `text-primary`). No raw hex/tailwind color classes.
- Suggestion cards: `<button>` elements that call `setInput(prompt); inputRef.current?.focus()` for cards 1–2, and `navigate('/quick-analysis')` for card 3.
- Chip row: `overflow-x-auto` with `scrollbar-hide` (already in project) and `snap-x` for nice mobile feel.
- Keep `FirstRunTour` selectors intact (don't rename `data-tour` attributes if any are anchored on the composer).

## Acceptance

- First-open `/grade` shows: big greeting, 3 cards, roomy composer, chip row — visually close to reference but on Rydpen's existing palette.
- Mobile (≤796px) stacks cards vertically, chips scroll horizontally, composer remains thumb-reachable.
- Sending a message, uploading an image, voice input, rubric picker, and history all behave exactly as before.