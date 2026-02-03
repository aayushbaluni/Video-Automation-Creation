# UI Redesign Technical Plan

## Phase 1: Foundation & Tokens
- [ ] Update `tailwind.config.ts`:
  - Define semantic color tokens (primary, background, foreground, muted, etc.).
  - Define typography tokens (sans, display, mono).
  - Define spacing and border-radius tokens.
- [ ] Update `globals.css`:
  - Implement CSS variables for all tokens.
  - Define base styles for body, scrollbars, and focus states.
  - Add core animation keyframes (fadeIn, slideUp, etc.).

## Phase 2: Core UI Components
- [ ] Refactor `Button`:
  - Use `class-variance-authority` (cva) for variant management.
  - Standardize sizes and icon placements.
- [ ] Refactor `Card`:
  - Implement Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter.
  - Use consistent padding and borders.
- [ ] Refactor `Input`, `Textarea`, `Select`:
  - Standardize focus states, error states, and icon support.
- [ ] Add `Badge`, `Progress`, `Alert` components if missing or outdated.

## Phase 3: Layout & Navigation
- [ ] Redesign `Sidebar`:
  - Implement collapsible/mobile-responsive navigation.
  - Add distinct user profile and logout sections.
- [ ] Redesign Dashboard Main Layout:
  - Standardize container widths and page headers.

## Phase 4: Page Implementation
- [ ] Redesign `HomePage` (Landing):
  - Hero section with bold typography.
  - Feature cards with Streamline-inspired icons.
  - CTA sections.
- [ ] Redesign `DashboardPage`:
  - Stats grid with cards.
  - Quick actions section.
  - Status summary.
- [ ] Redesign `GeneratePage`:
  - Form layout with advanced options.
  - Progress indicator during generation.
  - Completion view with video preview and details.
- [ ] Redesign `VideoPage`:
  - Detailed view of generated video.
  - Metrics and cost breakdown.
- [ ] Redesign Auth Pages (`Login`, `Register`, etc.):
  - Focused, minimalist auth forms.

## Phase 5: Polish & Verification
- [ ] Accessibility audit (contrast, aria-labels, touch targets).
- [ ] Responsive testing across mobile, tablet, and desktop.
- [ ] Final visual polish (spacing, consistency).
