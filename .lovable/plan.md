## Three improvements: voice fallback, smoother page loads, redesigned Contact

### 1. Voice fallback — manual transcript editor

In `src/pages/Grade.tsx` + `src/hooks/useVoiceInput.ts`:

- Track `error` state in `useVoiceInput` (capture `event.error` from `onerror`: `not-allowed`, `no-speech`, `audio-capture`, `network`, or "unsupported").
- When the mic button is clicked and either (a) Web Speech API is unsupported, or (b) recognition errors out, open a **Voice Note dialog** (`Dialog` from shadcn) with:
  - A large `Textarea` titled "Type or paste what you wanted to say" with placeholder explaining the mic isn't available right now.
  - Helper line: "Speech recognition isn't working in this browser — type your note and we'll add it to the chat."
  - Optional secondary "Try mic again" button (only when previous attempt failed, not when fully unsupported).
  - Primary "Insert into message" button → appends the text to the current `input` state and closes the dialog.
- Toast a friendly explanation (not a raw error) the first time recognition fails, then open the dialog automatically.
- Keep the existing working mic flow untouched when recognition succeeds.

### 2. Fix "pages don't load until refresh"

Root cause: `PageTransition` uses `initial={{ opacity: 0 }}` with `AnimatePresence mode="wait"` — when the exit animation of one page overlaps a slow-mounting next page (lazy data, scroll-reveal observers initialising), the new page can appear blank momentarily and feel "broken" until refresh.

Fixes in `src/components/PageTransition.tsx` and `src/App.tsx`:

- Shorten transition (`duration: 0.2`) and remove `y` offset so content is visible immediately even mid-animation.
- Add `key={location.pathname}` already exists — also wrap each page render so `initial={false}` on first paint of a route prevents the blank flash.
- In `ScrollToTop`, also call `window.scrollTo(0,0)` synchronously **before** paint using `useLayoutEffect` so new pages never inherit prior scroll.
- Audit `ScrollReveal` usages (Contact, Pricing, Index): ensure the initial hidden state has a fallback — if `IntersectionObserver` hasn't fired by mount, items remain `opacity-0`. Add a `useEffect` safety timer (200ms) that force-reveals if observer hasn't fired yet, OR use `triggerOnce` with `rootMargin` so above-the-fold content reveals immediately.

### 3. Redesign Contact page (3-card hub + custom booking)

Rewrite `src/pages/Contact.tsx` from scratch:

**Layout:**

```text
[Hero: "Get in touch" + subtitle]

[3 cards in a responsive grid: 1 col mobile, 3 cols md+]
 ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
 │  Calendar    │ │  Mail        │ │  WhatsApp    │
 │  Book a Demo │ │  Send Message│ │  WhatsApp    │
 │  Schedule a  │ │  Have a      │ │  Get instant │
 │  personalized│ │  question?   │ │  support via │
 │  demo and    │ │  Fill out our│ │  WhatsApp    │
 │  onboarding  │ │  contact form│ │              │
 │  [Book Demo] │ │  [Go to Form]│ │  [Chat with] │
 └──────────────┘ └──────────────┘ └──────────────┘

[Office info row: "Kenya Office: 124 Manyani E Rd, Nairobi"
 + "WhatsApp: +254792729748"]

[#contact-form anchor]
[Existing contact form (kept, scrolled to when "Go to Form" clicked)]

[#book-demo anchor]
[Custom booking modal trigger, see below]
```

**Card actions:**

- **Book Demo** → opens custom `BookDemoDialog` (replaces Cal.com iframe).
- **Send Message** → smooth-scrolls to `#contact-form`.
- **WhatsApp** → opens `https://wa.me/254792729748?text=Hi%20Rydpen%2C%20I%27d%20like%20to%20learn%20more` in a new tab.

**Custom Book Demo flow (replaces Cal.com):**

- New component `src/components/BookDemoDialog.tsx`:
  1. Step 1 — pick a date (shadcn `Calendar`, disable past dates and weekends).
  2. Step 2 — pick a time slot (fixed grid: 09:00, 10:00, 11:00, 14:00, 15:00, 16:00 EAT; greyed out if already taken).
  3. Step 3 — name, email, institution, optional notes.
  4. Submit → inserts row into a new `demo_bookings` table and triggers an email to you.
- Confirmation screen: "You're booked for {date} at {time} EAT. We'll send you a calendar invite shortly."

**Backend (new):**

- Migration: `demo_bookings` table
  - `id uuid pk`, `name text`, `email text`, `institution text`, `notes text`, `slot_date date`, `slot_time time`, `created_at timestamptz default now()`
  - RLS: anyone can `insert`; only admins (existing `has_role` pattern via memory) can `select`.
- New edge function `send-demo-booking`:
  - Receives booking payload, inserts row, then calls existing `send-transactional-email` to notify `hello@rydpen.com` (and a confirmation to the booker).
- Booked-slots query: dialog fetches taken slots for the selected date via `read_query`-style select to disable conflicting time buttons.

**Files changed:**

- `src/pages/Contact.tsx` — full rewrite.
- `src/components/BookDemoDialog.tsx` — new.
- `src/components/PageTransition.tsx` — shorter, gentler transition.
- `src/components/ScrollToTop.tsx` — `useLayoutEffect`.
- `src/components/ScrollReveal.tsx` — observer-fallback timer.
- `src/hooks/useVoiceInput.ts` — expose `error`.
- `src/pages/Grade.tsx` — voice fallback dialog wired to mic button.
- New migration for `demo_bookings` + RLS.
- New edge function `supabase/functions/send-demo-booking/index.ts`.

### Out of scope

- No real Google/Outlook calendar invite generation (just an email with the slot details — true ICS attachment can be added later).
- No changes to pricing, dashboard, or memory in this pass (will update `mem://integrations/booking-system` after implementation since Cal.com is being replaced) if possible you can still add cal but not the ay we had add it previously because its bad they its that is reason we are changing .