

# Clean Branded Auth UI + Magic Link Email Template

## Changes

### 1. Rebuild `src/pages/Auth.tsx`
- Remove Google and Apple OAuth buttons and their handler functions
- Remove the `lovable` import (no longer needed)
- Add inline error message state (`errorMsg`) displayed below the form instead of only using toasts
- Keep: email/password sign-in, sign-up with full name, magic link toggle
- Add Rydpen branding header: "Rydpen AI" title + "CBC-Aligned Grading & Feedback" subtitle
- Style the form with the existing Rydpen navy primary color (`hsl(221, 39%, 25%)`) and Inter font
- Remove the "or" divider that separated social buttons from the email form
- Keep `ScrollReveal` wrapper and `glass-card` styling

### 2. Update magic link email template (`supabase/functions/_shared/email-templates/magic-link.tsx`)
- Restyle to match the user's provided HTML design:
  - "Rydpen AI" heading with "CBC-Aligned Grading & Feedback" subtitle
  - "Hello," greeting
  - Updated copy about 24-hour expiry and single use
  - Black (`#111111`) button instead of navy
  - Footer with "Rydpen AI · Nairobi, Kenya" and tagline
  - Horizontal rule separator before footer
- Keep using React Email components (no raw HTML)
- Redeploy `auth-email-hook` edge function

### Files to edit
| File | Change |
|------|--------|
| `src/pages/Auth.tsx` | Remove social auth, add inline errors, branded header |
| `supabase/functions/_shared/email-templates/magic-link.tsx` | Restyle to match provided design |
| Deploy `auth-email-hook` | Apply email template changes |

