
# Smaller Navbar + Cal.com Embed

## 1. Shrink Navbar (`src/components/Navbar.tsx`)
- Reduce padding from `px-6 py-3` to `px-4 py-2`
- Reduce max-width from `max-w-5xl` to `max-w-3xl`
- Shrink logo text from `text-xl` to `text-base`
- Reduce link gaps from `gap-8` to `gap-6`
- Reduce CTA button padding from `px-5 py-2` to `px-4 py-1.5`
- Shrink rounded corners from `rounded-2xl` to `rounded-xl`
- All links and content remain — just more compact

## 2. Embed Cal.com in Book a Demo section (`src/pages/Contact.tsx`)
- Replace the "Book a Demo" text block + "Schedule a Call" button with a Cal.com inline embed
- Use an `<iframe>` pointing to `https://cal.com/rydpen/30min` (placeholder — user will update later)
- Style the iframe: full width, ~500px height, rounded corners, dark theme via `?theme=dark` query param
- Keep the contact info (email, location, response time) below the embed

## Technical Details
- Cal.com supports iframe embedding with `?theme=dark` for dark mode matching
- No dependencies needed — standard iframe embed
- Two files changed: `Navbar.tsx`, `Contact.tsx`
