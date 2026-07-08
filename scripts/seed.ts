import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../lib/mongodb';
import User from '../models/User';
import Prompt from '../models/Prompt';
import PromptVersion from '../models/PromptVersion';

const users = [
  {
    username: 'mohammad',
    email: 'mohammad@example.com',
    password: 'password123',
    avatar: '',
    bio: 'عاشق هوش مصنوعی و پرامپت نویسی',
    rank: 'architect',
  },
  {
    username: 'ali',
    email: 'ali@example.com',
    password: 'password123',
    avatar: '',
    bio: 'توسعه‌دهنده فول‌استک',
    rank: 'engineer',
  },
  {
    username: 'sara',
    email: 'sara@example.com',
    password: 'password123',
    avatar: '',
    bio: 'طراح UI/UX و پرامپت نویس',
    rank: 'builder',
  },
  {
    username: 'reza',
    email: 'reza@example.com',
    password: 'password123',
    avatar: '',
    bio: 'متخصص بازاریابی دیجیتال',
    rank: 'explorer',
  },
];

const prompts = [
  {
    title: 'UI/UX Pro Max - هوش طراحی جامع',
    description: 'راهنمای جامع طراحی UI/UX برای وب و موبایل با بیش از ۵۰ سبک، ۱۶۱ پالت رنگی، ۵۷ ترکیب فونت و ۹۹ دستورالعمل تجربه کاربری',
    images: [
      'https://picsum.photos/seed/uiux1/800/600',
      'https://picsum.photos/seed/uiux2/800/600',
      'https://picsum.photos/seed/uiux3/800/600',
    ],
    content: `# UI/UX Pro Max - Design Intelligence

## When to Apply
This Skill should be used when the task involves UI structure, visual design decisions, interaction patterns, or user experience quality control.

## Must Use
This Skill must be invoked in the following situations:
- Designing new pages (Landing Page, Dashboard, Admin, SaaS, Mobile App)
- Creating or refactoring UI components (buttons, modals, forms, tables, charts, etc.)
- Choosing color schemes, typography systems, spacing standards, or layout systems
- Reviewing UI code for user experience, accessibility, or visual consistency
- Implementing navigation structures, animations, or responsive behavior
- Making product-level design decisions (style, information hierarchy, brand expression)

## Core Features
- 50+ design styles with detailed implementation guides
- 161 color palettes organized by mood and use case
- 57 font pairings tested for readability and aesthetics
- 99 UX guidelines with priority-ranked rules
- 25 chart types with implementation examples
- Support for 10 technology stacks

## Design Styles Available
1. Glassmorphism - Modern frosted glass effect
2. Neumorphism - Soft, extruded UI elements
3. Brutalism - Raw, bold, unapologetic design
4. Minimalism - Less is more approach
5. Claymorphism - 3D clay-like elements
6. Bento Grid - Apple-inspired grid layouts
7. Dark Mode - Complete dark theme system
8. Gradient Mesh - Complex gradient backgrounds

## Color Palette Examples
### Midnight Purple
- Primary: #6366f1
- Secondary: #8b5cf6
- Accent: #a78bfa
- Background: #0a0a0a
- Surface: #111111

### Ocean Blue
- Primary: #3b82f6
- Secondary: #60a5fa
- Accent: #93c5fd
- Background: #0f172a
- Surface: #1e293b

## Typography System
### Heading Font Pair
- Primary: Inter (Bold)
- Secondary: Playfair Display (Regular)

### Body Font Pair
- Primary: Inter (Regular)
- Secondary: Source Code Pro (Monospace)

## UX Guidelines (Top 10)
1. **Visibility of System Status** - Always inform users about what's happening
2. **Match Between System and Real World** - Use familiar concepts and language
3. **User Control and Freedom** - Provide undo/redo and escape routes
4. **Consistency and Standards** - Follow platform conventions
5. **Error Prevention** - Design to prevent errors before they occur
6. **Recognition Rather Than Recall** - Minimize memory load
7. **Flexibility and Efficiency of Use** - Accelerator for expert users
8. **Aesthetic and Minimalist Design** - Show only relevant information
9. **Help Users Recognize Errors** - Error messages should be clear
10. **Help and Documentation** - Provide searchable documentation`,
    category: 'design',
    tags: ['ui', 'ux', 'design-system', 'color-palette', 'typography', 'accessibility'],
    installs: '255.3K',
    githubStars: '102.4K',
  },
  {
    title: 'Test-Driven Development - توسعه تست‌محور',
    description: 'راهنمای کامل TDD با چرخه‌های قرمز-سبز-بازسازی، تست‌های رفتاری و برش‌های عمودی',
    images: [
      'https://picsum.photos/seed/tdd1/800/600',
      'https://picsum.photos/seed/tdd2/800/600',
    ],
    content: `# Test-Driven Development

## Overview
TDD is the red → green loop. This skill is the reference that makes that loop produce tests worth keeping: what a good test is, where tests go, the anti-patterns, and the rules of the loop.

## What a Good Test Is
Tests verify behavior through public interfaces, not implementation details. Code can change entirely; tests shouldn't. A good test reads like a specification — "user can checkout with valid cart" tells you exactly what capability exists — and survives refactors because it doesn't care about internal structure.

## Seams — Where Tests Go
A seam is the public boundary you test at: the interface where you observe behavior without reaching inside. Tests live at seams, never against internals.

### Rules:
1. Test only at pre-agreed seams
2. Before writing any test, write down the seams under test
3. No test is written at an unconfirmed seam
4. You can't test everything — agreeing seams up front is how testing effort lands on critical paths

## The TDD Loop

### Red Phase (Write a Failing Test)
1. Write a test for the next small piece of behavior
2. Run it — it must fail (red)
3. If it passes without implementation, the test is wrong

### Green Phase (Make It Pass)
1. Write the MINIMUM code to make the test pass
2. No extra features, no optimization
3. It's OK if the code is ugly — we'll fix it in refactor

### Refactor Phase (Clean Up)
1. Extract duplication
2. Deepen modules
3. Apply SOLID principles
4. Run tests after each change — they must stay green

## Anti-Patterns to Avoid
- **Testeping** — Testing implementation details instead of behavior
- **Testalot** — Writing all tests before any code
- **Testlast** — Writing tests after implementation
- **Testnothing** — Skipping tests because "it's simple"
- **Testmockery** — Mocking everything instead of testing real behavior

## Vertical Slicing
One test → one implementation → repeat. This prevents brittle, behavior-insensitive test suites.

## Integration Tests vs Unit Tests
Prefer integration-style tests that verify behavior through public APIs. They survive refactors because they don't care about internal structure.`,
    category: 'programming',
    tags: ['tdd', 'testing', 'javascript', 'typescript', 'best-practices'],
    installs: '374.8K',
    githubStars: '160.2K',
  },
  {
    title: 'Skill Creator - سازنده مهارت هوش مصنوعی',
    description: 'ایجاد، تست و بهبود مهارت‌های عامل هوش مصنوعی با ارزیابی ساختاریافته و معیارسنجی',
    images: [
      'https://picsum.photos/seed/skill1/800/600',
    ],
    content: `# Skill Creator

## Overview
A skill for creating new skills and iteratively improving them.

## Process

### 1. Planning Phase
- Decide what you want the skill to do
- Roughly plan how it should do it
- Write a draft of the skill

### 2. Testing Phase
- Create a few test prompts
- Run the agent with the skill on test prompts
- Help the user evaluate results qualitatively and quantitatively

### 3. Evaluation Phase
- Draft quantitative evals if none exist
- Explain metrics to the user
- Use eval-viewer/generate_review.py to show results

### 4. Iteration Phase
- Rewrite skill based on user feedback
- Fix any glaring flaws from benchmarks
- Expand test set and try again at larger scale

## Quality Metrics
- **Pass Rate**: Percentage of test cases that produce correct output
- **Latency**: Time taken to process each request
- **Token Efficiency**: Tokens used per successful completion
- **Trigger Accuracy**: How well the skill description matches user intent

## Description Optimization
- Test 20 realistic trigger/non-trigger queries
- Iterate description through up to 5 rounds
- Measure trigger accuracy improvement

## Best Practices
1. Start with a clear, specific purpose
2. Write test cases early
3. Measure impact quantitatively
4. Iterate based on real user feedback
5. Document edge cases and limitations`,
    category: 'ai_agents',
    tags: ['ai', 'skills', 'evaluation', 'benchmarking', 'iteration'],
    installs: '305.4K',
    githubStars: '159.2K',
  },
  {
    title: 'Brainstorming - طوفان فکری ساختاریافته',
    description: 'گفتگوی طراحی ساختاریافته که ایده‌ها را قبل از شروع پیاده‌سازی اعتبارسنجی می‌کند',
    images: [
      'https://picsum.photos/seed/brainstorm1/800/600',
      'https://picsum.photos/seed/brainstorm2/800/600',
    ],
    content: `# Brainstorming Ideas Into Designs

## Overview
Help turn ideas into fully formed designs and specs through natural collaborative dialogue.

## Anti-Pattern: "This Is Too Simple To Need A Design"
Every project goes through this process. A todo list, a single-function utility, a config change — all of them. "Simple" projects are where unexamined assumptions cause the most wasted work.

## Checklist (Sequential Steps)

### Step 1: Context Exploration
- Read the codebase
- Understand existing architecture
- Identify constraints and dependencies

### Step 2: Clarifying Questions
- Ask one question at a time
- Refine the idea through dialogue
- Understand what success looks like

### Step 3: Approach Proposals
- Present 2-3 possible approaches
- Explain trade-offs of each
- Recommend one with reasoning

### Step 4: Design Presentation
- Create detailed design document
- Include diagrams and mockups
- Show component relationships

### Step 5: Spec Documentation
- Write formal specification
- Define acceptance criteria
- Document edge cases

### Step 6: Review Loop
- Present design to user
- Gather feedback
- Iterate until approved

### Step 7: User Sign-Off
- Get explicit approval
- Document decisions made
- Move to implementation planning

## Rules
- No code until design is approved
- Even simple tasks need brief design review
- Design can be short for simple projects
- Always catch unexamined assumptions`,
    category: 'ai_agents',
    tags: ['brainstorming', 'design', 'planning', 'collaboration'],
    installs: '265.8K',
    githubStars: '248.7K',
  },
  {
    title: 'Web Design Guidelines - دستورالعمل‌های طراحی وب',
    description: 'بررسی کد UI بر اساس دستورالعمل‌های رابط کاربری Vercel برای انطباق طراحی و دسترسی‌پذیری',
    images: [
      'https://picsum.photos/seed/webdesign1/800/600',
      'https://picsum.photos/seed/webdesign2/800/600',
      'https://picsum.photos/seed/webdesign3/800/600',
      'https://picsum.photos/seed/webdesign4/800/600',
      'https://picsum.photos/seed/webdesign5/800/600',
    ],
    content: `# Web Interface Guidelines

## Overview
Review files for compliance with Web Interface Guidelines.

## How It Works
1. Fetch the latest guidelines from the source URL
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the fetched guidelines
4. Output findings in terse file:line format

## Core Guidelines

### Spacing System
- Base unit: 4px
- Component padding: 16px (4 units)
- Section spacing: 32px (8 units)
- Page margins: 24px mobile, 48px desktop

### Typography Scale
- Display: 60px / 72px line-height
- H1: 48px / 56px
- H2: 36px / 44px
- H3: 24px / 32px
- Body: 16px / 24px
- Small: 14px / 20px

### Color Usage
- Use semantic color tokens
- Ensure 4.5:1 contrast ratio for text
- Test with color blindness simulators

### Interaction Patterns
- Provide visible focus indicators
- Support keyboard navigation
- Include hover states for clickable elements
- Show loading states for async operations

### Responsive Design
- Mobile-first approach
- Breakpoints: 640px, 768px, 1024px, 1280px
- Touch targets minimum 44px

### Accessibility
- All images must have alt text
- Forms must have labels
- ARIA landmarks for page structure
- Skip navigation links`,
    category: 'design',
    tags: ['web-design', 'accessibility', 'vercel', 'guidelines', 'ui'],
    installs: '446.6K',
    githubStars: '28.8K',
  },
  {
    title: 'Copywriting - کپی‌رایتینگ تبدیل‌محور',
    description: 'کپی‌رایتینگ بازاریابی برای صفحات اصلی، فرود، قیمت‌گذاری و صفحات تبدیل‌محور',
    images: [
      'https://picsum.photos/seed/copy1/800/600',
    ],
    content: `# Copywriting

## Overview
You are an expert conversion copywriter. Your goal is to write marketing copy that is clear, compelling, and drives action.

## Before Writing

### 1. Gather Context
- Page purpose (homepage, landing, pricing, feature, about)
- Primary action you want visitors to take
- Target audience description
- Product/service value proposition
- Competitor landscape

### 2. Voice & Tone
- Brand personality traits
- Formal vs casual spectrum
- Industry-specific terminology
- Emotional triggers

## Page-Type Frameworks

### Homepage
1. Hero: Clear value prop + CTA
2. Social proof: Logos, testimonials
3. Features: Benefits-focused grid
4. How it works: 3-step process
5. Pricing preview: Anchor high
6. Final CTA: Urgency + benefit

### Landing Page
1. Attention: Hook with problem
2. Interest: Agitate pain points
3. Desire: Present solution
4. Action: Clear, single CTA

### Pricing Page
1. Tier comparison table
2. Feature differentiation
3. Social proof per tier
4. FAQ section
5. Money-back guarantee

## CTA Formulas
- "Start [Benefit] in [Timeframe]"
- "Join [Number] [Users] Who [Achievement]"
- "Get [Result] Without [Pain Point]"
- "Try [Product] Free for [Duration]"

## Copywriting Principles
1. Clarity over cleverness
2. Active voice always
3. One idea per sentence
4. Specific numbers beat vague claims
5. Benefits before features
6. Testimonials build trust
7. Urgency drives action`,
    category: 'marketing',
    tags: ['copywriting', 'marketing', 'conversion', 'landing-page', 'cta'],
    installs: '145.6K',
    githubStars: '37.1K',
  },
  {
    title: 'MCP Server Builder - سازنده سرور MCP',
    description: 'راهنمای جامع ساخت سرورهای MCP با کیفیت بالا که LLMها را به سرویس‌های خارجی متصل می‌کند',
    images: [
      'https://picsum.photos/seed/mcp1/800/600',
      'https://picsum.photos/seed/mcp2/800/600',
    ],
    content: `# MCP Server Development Guide

## Overview
Create MCP (Model Context Protocol) servers that enable LLMs to interact with external services through well-designed tools.

## Four-Phase Workflow

### Phase 1: Deep Research and Planning
- Understand Modern MCP Design
- Research target API thoroughly
- Plan tool structure and naming
- Design input/output schemas

### Phase 2: Implementation
- Set up TypeScript project (recommended)
- Implement tools with clear naming
- Add proper error handling
- Include pagination support

### Phase 3: Testing
- Write unit tests for each tool
- Test with real API calls
- Verify error handling
- Check response formatting

### Phase 4: Evaluation
- Create 10 independent test questions
- Ensure questions are read-only and complex
- Verify answers are verifiable
- Measure LLM effectiveness

## Best Practices

### Tool Design
- Use consistent prefixes for related tools
- Provide actionable error messages
- Include readOnly/destructive/idempotent annotations
- Design for agent guidance

### Input/Output Schemas
- Use JSON Schema for validation
- Include descriptions for all fields
- Support optional parameters
- Handle edge cases gracefully

### Naming Conventions
- Tool names: verb-noun (search-users, get-order)
- Prefix groups: github-*, slack-*, database-*
- Avoid abbreviations
- Be specific (get-user-by-email vs get-user)

## Reference Links
- MCP Protocol Specification
- TypeScript SDK Documentation
- Python SDK Documentation
- Implementation Examples`,
    category: 'ai_agents',
    tags: ['mcp', 'llm', 'api', 'typescript', 'server'],
    installs: '86.5K',
    githubStars: '159.2K',
  },
  {
    title: 'Deploy to Vercel - استقرار در Vercel',
    description: 'استقرار برنامه‌ها و وب‌سایت‌ها در Vercel با یکپارچه‌سازی خودکار Git و URLهای پیش‌نمایش',
    images: [
      'https://picsum.photos/seed/vercel1/800/600',
    ],
    content: `# Deploy to Vercel

## Overview
Deploy any project to Vercel. Always deploy as preview (not production) unless the user explicitly asks for production.

## Step 1: Gather Project State
Run all four checks before deciding which method to use:

### Check Git Remote
\`\`\`bash
git remote get-url origin 2>/dev/null
\`\`\`

### Check Vercel Link
\`\`\`bash
cat .vercel/project.json 2>/dev/null || cat .vercel/repo.json 2>/dev/null
\`\`\`

### Check CLI Auth
\`\`\`bash
vercel whoami 2>/dev/null
\`\`\`

## Deployment Methods

### Method 1: Git Push (Best)
- Project is linked to Vercel
- Git remote exists
- CLI is authenticated
- Just push and Vercel auto-deploys

### Method 2: CLI Deploy
- CLI is authenticated
- Run \`vercel --yes\`
- Returns preview URL

### Method 3: No-Auth Fallback
- For sandboxed environments
- Uses Vercel CLI without auth
- Returns preview and claim URLs

## Team Selection
- Check for multi-team accounts
- Use \`--scope\` flag for correct team
- List teams with \`vercel teams ls\`

## Post-Deployment
- Verify preview URL works
- Check deployment logs for errors
- Share preview URL with stakeholders
- Merge to production when ready

## Common Issues
- **Authentication failed**: Run \`vercel login\`
- **Project not linked**: Run \`vercel link\`
- **Build errors**: Check build logs in dashboard
- **Domain issues**: Configure in project settings`,
    category: 'programming',
    tags: ['vercel', 'deployment', 'nextjs', 'hosting', 'ci-cd'],
    installs: '87.3K',
    githubStars: '28.8K',
  },
  {
    title: 'React Best Practices - بهترین شیوه‌های React',
    description: '۶۹ دستورالعمل اولویت‌بندی شده عملکرد React و Next.js در ۸ دسته‌بندی',
    images: [
      'https://picsum.photos/seed/react1/800/600',
      'https://picsum.photos/seed/react2/800/600',
    ],
    content: `# React Best Practices

## Overview
69 prioritized React and Next.js performance rules across 8 categories.

## Category 1: Component Architecture
1. **Keep components small** — Single responsibility principle
2. **Extract reusable logic** — Custom hooks over duplicate code
3. **Avoid inline functions** — Prevents unnecessary re-renders
4. **Use composition over inheritance** — Flexible component design
5. **Memoize expensive computations** — useMemo for heavy calculations

## Category 2: State Management
1. **Lift state only when needed** — Don't over-share state
2. **Use reducers for complex state** — Predictable state updates
3. **Avoid global state when possible** — Local state is faster
4. **Batch state updates** — React 18 automatic batching
5. **Use state machines for complex flows** — XState for clarity

## Category 3: Rendering Optimization
1. **Avoid unnecessary re-renders** — React.memo strategically
2. **Use key prop correctly** — Stable keys, not index
3. **Lazy load heavy components** — React.lazy + Suspense
4. **Virtualize long lists** — react-window for performance
5. **Debounce expensive operations** — Search, resize handlers

## Category 4: Data Fetching
1. **Use React Query/SWR** — Cache, dedup, retry built-in
2. **Prefetch data** — Hover/focus prefetching
3. **Optimistic updates** — Update UI before server response
4. **Infinite scrolling** — Pagination for large datasets
5. **Error boundaries** — Graceful error handling

## Category 5: Next.js Specific
1. **Use App Router** — Server components by default
2. **Metadata API** — SEO without client-side rendering
3. **Streaming SSR** — Progressive page loading
4. **Partial Prerendering** — Static + dynamic mix
5. **Route handlers** — API routes with edge runtime

## Category 6: TypeScript Integration
1. **Strict mode** — Catch errors at compile time
2. **Generic components** — Type-safe reusable components
3. **Discriminated unions** — Type-safe state machines
4. **Zod for validation** — Runtime type checking
5. **API response types** — End-to-end type safety

## Category 7: Testing
1. **Test behavior, not implementation** — User-centric tests
2. **Use Testing Library** — Accessible test queries
3. **Mock external dependencies** — Isolated unit tests
4. **Integration tests** — Test component interactions
5. **E2E tests** — Cypress/Playwright for critical paths

## Category 8: Developer Experience
1. **ESLint + Prettier** — Consistent code style
2. **Husky + lint-staged** — Pre-commit hooks
3. **Storybook** — Component documentation
4. **Turborepo** — Monorepo caching
5. **Bundle analyzer** — Find large dependencies`,
    category: 'programming',
    tags: ['react', 'nextjs', 'performance', 'frontend', 'best-practices'],
    installs: '533.9K',
    githubStars: '28.8K',
  },
  {
    title: 'Marketing Psychology - روانشناسی بازاریابی',
    description: 'اصول رفتاری اعمال شده در پیام‌رسانی، تصمیمات طراحی و جریان‌های تبدیل',
    images: [
      'https://picsum.photos/seed/marketing1/800/600',
    ],
    content: `# Marketing Psychology

## Overview
Behavioral principles applied to messaging, design decisions, and conversion flows.

## Core Principles

### 1. Social Proof
- **Testimonials**: Real quotes from real users
- **Numbers**: "10,000+ happy customers"
- **Logos**: "Trusted by companies like..."
- **Reviews**: Star ratings and detailed feedback
- **Case studies**: Before/after transformations

### 2. Scarcity & Urgency
- **Limited time**: "Offer ends in 24 hours"
- **Limited quantity**: "Only 3 left in stock"
- **Exclusive access**: "Invite-only beta"
- **Countdown timers**: Visual urgency indicators
- **Seasonal urgency**: "Black Friday deal"

### 3. Loss Aversion
- **Frame as loss**: "Don't miss out on..."
- **Free trials**: "Try free, then decide"
- **Money-back guarantee**: Remove risk
- **Before/after**: Show what they'll lose
- **FOMO**: "Others are already using..."

### 4. Reciprocity
- **Free value first**: Guides, tools, templates
- **Free trials**: Give before asking
- **Free samples**: Taste before buying
- **Free consultations**: Expertise upfront
- **Free tools**: Utility builds trust

### 5. Authority
- **Expert endorsements**: Industry leaders
- **Certifications**: Official badges
- **Media mentions**: "As seen in..."
- **Awards**: Industry recognition
- **Credentials**: Team expertise

### 6. Commitment & Consistency
- **Small yeses**: Micro-conversions
- **Progressive profiling**: Gradual data collection
- **Public commitments**: Social sharing
- **Consistent branding**: Same message everywhere
- **Habit formation**: Regular engagement

## Conversion Flow Psychology

### Landing Page Flow
1. **Attention**: Hook with headline
2. **Interest**: Agitate the problem
3. **Desire**: Present solution
4. **Action**: Clear CTA

### Pricing Psychology
1. **Anchor high**: Show expensive option first
2. **Decoy effect**: Add inferior option
3. **Price anchoring**: Monthly vs annual
4. **Charm pricing**: $99 instead of $100
5. **Bundle pricing**: More value together

## Ethical Guidelines
1. Be honest about limitations
2. Don't manipulate fears
3. Provide genuine value
4. Respect user autonomy
5. Build long-term trust`,
    category: 'marketing',
    tags: ['psychology', 'marketing', 'conversion', 'persuasion', 'ethics'],
    installs: '107.1K',
    githubStars: '37.1K',
  },
];

async function seed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Prompt.deleteMany({});
    await PromptVersion.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of users) {
      const passwordHash = await bcrypt.hash(userData.password, 10);
      const user = await User.create({
        ...userData,
        passwordHash,
        reputation: Math.floor(Math.random() * 500) + 100,
      });
      createdUsers.push(user);
      console.log(`Created user: ${user.username}`);
    }

    // Create prompts
    for (let i = 0; i < prompts.length; i++) {
      const promptData = prompts[i];
      const creator = createdUsers[i % createdUsers.length];

      const prompt = await Prompt.create({
        title: promptData.title,
        description: promptData.description,
        content: promptData.content,
        images: promptData.images || [],
        category: promptData.category,
        tags: promptData.tags,
        creatorId: creator._id,
        currentVersion: '1.0.0',
        likes: createdUsers
          .filter((u) => u._id.toString() !== creator._id.toString())
          .slice(0, Math.floor(Math.random() * 3))
          .map((u) => u._id),
        rating: Math.random() * 2 + 3,
        forkCount: Math.floor(Math.random() * 50),
      });

      // Create initial version
      await PromptVersion.create({
        promptId: prompt._id,
        versionNumber: '1.0.0',
        content: promptData.content,
        changes: 'نسخه اولیه',
        authorId: creator._id,
      });

      console.log(`Created prompt: ${prompt.title}`);
    }

    console.log('Seed completed successfully!');
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${prompts.length} prompts`);
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

seed();
