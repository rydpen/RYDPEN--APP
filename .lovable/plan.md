## Make Landing Page Fully Interactive

Polish the landing page so every section feels alive. Update testimonials to Kenya/Uganda locations with richer interactions, and make the Features, How It Works, Problem/Solution, Stats, and Final CTA sections respond to hover and scroll.

### 1. Testimonials — Kenya & Uganda + true interactivity

Update `src/components/TestimonialsShowcase.tsx`:

- **New roster** (keep the 3 portraits):
  - Dr. Kwame A. → **Dr. James O.** — University Lecturer, **Kampala**
  - Sarah Wambua — Secondary School Teacher, **Mombasa** 
  - Amina B. — Primary School Teacher, **Nairobi**
- **Make portraits genuinely interactive** (currently they only scale/translate):
  - Continuous gentle float animation on the active portrait (y: ±6px loop).
  - Tilt-on-mouse-move: track cursor position over the active portrait and apply a subtle 3D rotateX/rotateY (max ±10°) using `framer-motion` `useMotionValue` + `useTransform`. Spring back on mouse leave.
  - Inactive portraits get a clearer hover affordance: scale bump + brightness lift + cursor-pointer.
  - Auto-advance every 6s (pauses on hover/focus over the showcase).
  - Keyboard support: Left/Right arrow keys cycle testimonials when the showcase is focused.
  - Animated location chip under the name (📍 City, Country) that slides in with the quote.
- Keep existing ring, glow, dots, and quote transitions.

### 2. Features section — interactive cards

In `src/pages/Index.tsx` Features grid:

- Replace the static `glass-card` with a motion card that:
  - Tilts subtly toward the cursor (3D mouse-tracking, same technique as portraits, lighter angle ±6°).
  - Shows a soft radial spotlight that follows the cursor inside the card (CSS mask using mouse x/y).
  - Icon container scales + rotates 6° on hover; icon color transitions to `text-primary`.
  - Adds an animated underline accent on the title using the existing `.story-link` style.
- Extract into a small inline `FeatureCard` component (or a new `src/components/FeatureCard.tsx`) to keep `Index.tsx` readable.
- &nbsp;

### 3. How It Works — connected, animated steps

- Add a horizontal connecting line between the three step icons (desktop only) that fills in as the section scrolls into view (`framer-motion` `useScroll` + `scaleX`).
- Step circles get a hover state: ring pulse + icon scale.
- Step number badge animates from muted to foreground on hover.

### 4. Problem / Solution — micro-interactions

- Stat numbers (1:60+, 3-4 weeks, 70%) animate on scroll-in (count-up where numeric, fade+slide otherwise).
- Solution checklist items: stagger fade-in, and on hover the check icon scales and the row gets a subtle left-border accent.

### 5. Stats bar — already uses `AnimatedCounter`

- Add hover lift + a thin animated underline beneath each stat for parity with the rest of the page. No counter logic changes.

### 6. Final CTA — interactive shimmer

- Add a slow shimmer/gradient sweep across the glass card background.
- Buttons get a hover shine (translate-x gradient overlay) and arrow icon nudges right on hover.

### 7. Global polish

- Ensure `prefers-reduced-motion` disables the float, tilt, auto-advance, and shimmer (use `useReducedMotion` from framer-motion).
- All new interactions use existing tokens (no new colors). Stays within the Cinematic Dark Mode palette.

### Files touched

- `src/components/TestimonialsShowcase.tsx` — rewrite roster + add tilt, float, auto-advance, keyboard, location chip.
- `src/pages/Index.tsx` — wire interactive feature cards, animated connector for How It Works, hover polish on stats and CTA.
- `src/components/FeatureCard.tsx` — **new**, encapsulates tilt + spotlight feature card.
- (Optional) tiny additions to `src/index.css` for shimmer keyframes if not expressible cleanly with Tailwind.

### Out of scope

- No copy rewrites beyond the testimonial names/locations.
- No new assets — reuses `portrait-1/2/3.png` and existing icons.
- No changes to auth, dashboard, or backend.