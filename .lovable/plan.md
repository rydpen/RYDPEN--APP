

## Plan: Adjust Hero Readability for Bright Cloud Background

The overlay gradient currently uses `from-background/70 via-background/50 to-background` which is semi-transparent dark. With a bright/light cloud image, we need to either let the clouds show through more clearly or darken the overlay enough for white text to remain readable.

### Changes (single file: `src/pages/Index.tsx`)

1. **Reduce overlay opacity at top** so the clouds are more visible, but keep enough contrast for text:
   - Change gradient to `from-background/40 via-background/60 to-background` — lighter at top to show clouds, darkening toward bottom for content below

2. **Add text shadow to hero heading and subtext** for readability against any light patches:
   - Add `drop-shadow-lg` or inline `textShadow` style to the h1 and paragraph

3. **Strengthen the glass pill badge** background so it's readable against bright sky:
   - Increase glass opacity slightly

### Changes (single file: `src/index.css`)

4. **Update `.glass` utility** to have slightly stronger background for bright contexts

These are minimal, targeted changes — just enough to ensure all hero text pops against the bright cloud image.

