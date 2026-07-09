# DESIGN.md — ProPrompt Home Page

## 1. Objective

A landing page that converts visitors into users by showing, not telling. Bold hero → features that explain the product → real content as proof → final CTA. Two modes: visitors get the full landing experience; logged-in users get a streamlined dashboard.

## 2. Product Context

- **What:** An AI prompt sharing platform — create, fork, rate, and discover prompts for LLMs.
- **Who:** Persian-speaking developers, AI power users, and content creators who need structured prompt management.
- **Adjacent brands:** GitHub (collaboration UX), PromptBase (prompt marketplace), Vercel (dark UI aesthetic).
- **Cultural register:** Technical, confident, community-oriented.

## 3. Visual Foundations

### 3a. Color
- Background: `#0a0a0a`
- Cards: `#111111` with `#1a1a1a` borders
- Accent: `#6366f1` (primary), gradient `#6366f1 → #8b5cf6` for hero elements
- Text: `#ededed` (primary), `#a1a1a1` (secondary), `#666` (muted)

### 3b. Typography
- Font: Vazirmatn (RTL)
- Hero headline: 28-40px font-black
- Section headers: 18-24px font-bold
- Body: 14px regular
- Metadata: 11-12px

### 3c. Spacing
- Hero: full viewport height minus nav
- Section gaps: 48-64px
- Card gaps: 12-16px
- Inner padding: 16-24px mobile, 32px+ desktop

### 3d. Components
- Reuse existing PromptCard, Button, Badge, Avatar
- No new component abstractions

## 4. Accessibility
- Keyboard-focusable interactive elements
- 4.5:1+ contrast on dark backgrounds
- Reduced motion support
- Semantic HTML

## 5. Voice & Tone
- **Register:** Direct, technical. No fluff.
- **Words:** "ایجاد", "فورک", "کاوش", "امتیاز"
- **Avoid:** "seamlessly", "unlock", "journey", "elevate"
- **Address:** "شما" (you)

## 6. Implementation
- Tokens from globals.css
- framer-motion for scroll-triggered reveals
- Tailwind grid for layouts
- Existing shadcn/ui components

## 7. Anti-Patterns
- **No emoji in headers.** Typography does the work.
- **No stat-card trios.** Integrate stats inline or skip.
- **No "How it works" filler.** Show the product directly.
- **No CTA overload.** One primary CTA per section.

## 8. Decision-Making
1. **Show, don't tell.** Real prompts are the hero, not marketing copy.
2. **Mobile-first.** Every decision starts at 375px.
3. **Two modes.** Visitor = full landing. User = dashboard.
4. **Reuse components.** Don't build new ones for one page.

## 9. Workflow
1. Auth state → choose view mode
2. Visitor: Hero → Features → Trending → CTA
3. User: Welcome → Quick actions → Trending
4. Apply tokens, anti-slop check, ship
