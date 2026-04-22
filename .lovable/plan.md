## Restructure Pricing: Schools-First, Teachers Self-Serve

Rework the pricing page to reflect the real Kenyan market: institutions are the primary buyers (with activation codes, no corporate email required), and individual teachers get a lighter self-serve tier so they're never locked out.

### New pricing structure (5 → 4 tiers, reordered)

The page reframes around **two clear audiences**: Teachers (self-serve, top of page) and Schools (institutional, emphasized as primary).

**Teacher tiers — self-serve, individual signup**

1. **Free Trial** (was "Explorer") ( make that after 2 submission that account is lock out and not able to use again again until next month ) 
  - KES 0 · 2 submissions/month · no card
  - Basic feedback, 1 classroom, AI chat 10 msgs/mo
  - CTA: "Start free" → `/auth`
2. **Teacher** (replaces "Credits" + "Pro Teacher" — simpler)
  - KES 300 / month · ~$ USD · 100 submissions included
  - Tagline: "For individual teachers whose school hasn't joined yet"
  - All grading types, OCR, full AI feedback, unlimited assistant, analytics + export, up to 5 classrooms
  - Extra submissions: KES 50 each
  - Optional credit packs (kept, collapsed under "Need fewer? Buy credits"): 10/50/100/250 packs at the existing prices — credits never expire
  - CTA: "Get Teacher" → `/auth`

**School tiers — primary target, highlighted**

3. **School** (replaces "Department") — **highlighted as recommended**
  - KES 9,000 / month · ~$70 USD · 1,200 submissions pooled · 5–10 teachers
  - Tagline: "Most schools start here"
  - **NEW: "Activation codes for teachers — no corporate email required"** (called out as a feature bullet)
  - Everything in Teacher, plus: pooled submissions, teacher accounts via activation codes, LMS sync (Canvas/Moodle/Blackboard), CBC/IGCSE/A-Level alignment, multi-course planning, admin analytics
  - Extra submissions: KES 40 each
  - CTA: "Get School license" → `/contact`
4. **Institution** (kept, refined)
  - Custom 
  For enterprise-grade security & controls
  - Universities, colleges, school networks
  - Everything in School, plus: per-seat pricing, SSO + LTI 1.3, audit logs, dedicated onboarding, SLA, FERPA docs, custom curriculum frameworks, **bulk activation codes for entire campuses**
  - Everything in Pro
  - Custom seat limits
  - Data warehouse connections
  - Dedicated support
  - Custom groups
  - CTA: "Contact sales" → `/contact`

### Visual / structural changes to `src/pages/Pricing.tsx`

- **Audience section headers** above the grid:
  - "For Teachers" (2 cards) — muted intro: "Start free, upgrade when you need volume"
  - "For Schools & Institutions" (2 cards) — bolder intro: "Our primary focus. Built for the realities of Kenyan schools — no corporate email needed."
- Grid changes from `xl:grid-cols-5` → `md:grid-cols-2` per audience section (cleaner, more breathing room).
- **Highlight School tier** with the existing `highlighted` treatment (primary border + ring) instead of the Pro Teacher card.
- **"How school activation works" callout band** between the two audience sections — 3 short steps with icons:
  1. School purchases an institutional license
  2. We generate unique activation codes/links for teachers
  3. Teachers activate accounts using the code — any email works (Gmail, Yahoo, personal — all fine)
- Move credit-pack table out of the main card flow into a small **collapsible "Prefer pay-as-you-go credits?" panel** under the Teacher tier so it doesn't compete visually.

### FAQ updates

- **Add**: "Do teachers at our school need corporate email?" → "No. Schools receive activation codes/links that work with any email — Gmail, Yahoo, personal accounts. We built this for the realities of Kenyan schools."
- **Add**: "How do school activation codes work?" → Brief explanation of the purchase → code generation → teacher activation flow.
- **Add**: "What if my school hasn't bought in yet?" → "Use the Teacher plan. When your school joins, we'll migrate your account to the institutional license and credit any unused balance."
- **Keep**: existing FAQs on accuracy, curricula, security, credits, plan switching, Symphony pipeline.

### Copy / hero updates

- Subheadline under "Simple, transparent pricing" changes to: "Built for schools, friendly to teachers. Start free, scale with your institution — no corporate email required."

### Files touched

- `src/pages/Pricing.tsx` — restructure plans array, add audience sections, activation-flow callout, collapsible credits panel, updated FAQs.

### Out of scope

- No backend changes (activation-code system is described as a feature/promise; building it is a separate project).
- No changes to `/auth`, `/contact`, dashboard, or memory files (will update `mem://business/pricing-model` after implementation).
- No new assets or icon additions beyond `lucide-react` icons already in use.

**another thing make sure you also  solve pages are not loading well when user click on a sections it does not load well untill user refresh the page is when pages load well** 