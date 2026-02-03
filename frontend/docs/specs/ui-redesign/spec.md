# UI Redesign Specification

## 1. Goal
Redesign the full frontend of the VideoAI platform to be distinctive, memorable, and highly functional, following the established design philosophy and system guidelines.

## 2. Target Audience
- Content creators (YouTube Shorts focus)
- Developers (API users)
- Enterprise users (high volume video generation)

## 3. Design Philosophy
- **Bold Aesthetic**: Move away from generic SaaS aesthetics.
- **Memorable**: Unique icons and distinctive typography.
- **Functional**: Purpose-driven layouts with clear visual hierarchy.
- **Memorable Moments**: Delightful micro-interactions and transitions.

## 4. Visual Standards
- **Typography**: 
  - Display: Cabinet Grotesk (Distinctive, Bold)
  - Body: Inter (Refined, Readable)
- **Color Palette**:
  - Primary: Brand Blue (hsl(220, 90%, 56%))
  - Surface: Neutral Surface (hsl(222, 47%, 11%)) for dark mode, Off-white for light mode
  - Accents: Jade Green for success, Luxury Gold for achievements
- **Motion**:
  - Purposeful transitions (slide-up, fade-in)
  - Timing: 250ms (Normal), 150ms (Fast)
  - Easing: ease-out (cubic-bezier(0, 0, 0.2, 1))

## 5. Core Components Redesign
- **Buttons**: Variant-based (Primary, Secondary, Outline, Ghost, Danger) with distinct hover/active states.
- **Cards**: Minimalist with subtle borders, generous padding, and consistent border-radius (16px).
- **Inputs**: Clean, accessible, with clear focus states and icon support.
- **Badges/Status**: Semantic colors with subtle backgrounds.
- **Loading States**: Shimmer/Skeleton for content, localized spinners for actions.

## 6. Key Screen Redesigns

### 6.1 Landing Page (HomePage)
- **Hero**: High-impact headline with distinctive typography. 
- **Features Grid**: Unique icons for each feature (Streamline icons).
- **CTA Sections**: Bold primary buttons to drive conversions.
- **Interactive Code Block**: Showcasing API usage.

### 6.2 Dashboard Layout
- **Sidebar**: Streamlined, intuitive navigation with distinct user profile section.
- **Content Area**: Card-based stats grid, clear quick actions, and status summaries.

### 6.3 Video Generation Flow
- **Form**: Organized sections, advanced options toggle, clear input labels.
- **Progress**: Multi-step visual progress indicator with status badges for each phase.
- **Preview**: High-quality video preview (9:16 aspect ratio) with S3 storage indicator.

### 6.4 Video Details Page
- **Player**: Prominent vertical player.
- **Metadata**: Organized technical details, cost breakdown, and metrics.
- **Actions**: Download, Share, YouTube links.

### 6.5 Auth Pages
- **Clean Focus**: Minimalist forms centered on the page.
- **Branding**: Consistent logo and typography.

## 7. Technical Implementation
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Icons**: Lucide (Existing) + Streamline (New)
- **Components**: shadcn/ui inspired variant architecture

## 8. Quality Checkpoints
- [ ] Accessibility: WCAG AA compliance (contrast, touch targets).
- [ ] Responsive: Mobile-first approach.
- [ ] Performance: Minimal layout shift, optimized images.
- [ ] States: Loading, Error, Empty, Success, Offline.
