# Typography Implementation Plan
**Agent:** Typography Improvement Agents (Batch 2)  
**Date:** 2026-01-29

## Font Selection Recommendations

### Recommended Font Pairing

**Option 1: Modern Tech (Recommended)**
- **Display:** **Geist** or **Satoshi** (distinctive, modern, not overused)
- **Body:** **System font stack** or **Inter** (if keeping, use sparingly)
- **Mono:** **JetBrains Mono** ✅ Keep

**Option 2: Sophisticated Minimal**
- **Display:** **Space Grotesk** (geometric, modern)
- **Body:** **System font stack**
- **Mono:** **JetBrains Mono** ✅ Keep

**Option 3: Keep Current (Minimal Change)**
- **Display:** **Outfit** (keep but fix variable naming)
- **Body:** **System font stack** (reduce Inter usage)
- **Mono:** **JetBrains Mono** ✅ Keep

**RECOMMENDATION:** Option 1 with Geist (if available) or Satoshi for display, system fonts for body.

## Type Scale Implementation (1.333 Scale)

### Scale Definition (16px base)
```css
--text-xs:    0.75rem;   /* 12px */
--text-sm:    0.875rem;  /* 14px */
--text-base:  1rem;      /* 16px */
--text-lg:   1.333rem;   /* 21px */
--text-xl:   1.777rem;   /* 28px */
--text-2xl:  2.369rem;   /* 38px */
--text-3xl:  3.157rem;   /* 50px */
--text-4xl:  4.209rem;   /* 67px */
```

### Typography Hierarchy Levels

**Level 1: Display/Hero**
- Size: `text-4xl` (67px) or `text-3xl` (50px)
- Weight: 700 (bold) or 800 (extrabold)
- Line Height: 1.1 - 1.2
- Letter Spacing: -0.02em (slight negative)
- Font: Display font

**Level 2: H1**
- Size: `text-3xl` (50px)
- Weight: 700 (bold)
- Line Height: 1.2
- Letter Spacing: -0.01em
- Font: Display font

**Level 3: H2**
- Size: `text-2xl` (38px)
- Weight: 700 (bold)
- Line Height: 1.25
- Letter Spacing: 0
- Font: Display font

**Level 4: H3**
- Size: `text-xl` (28px)
- Weight: 700 (bold)
- Line Height: 1.3
- Letter Spacing: 0
- Font: Display font

**Level 5: H4-H6**
- Size: `text-lg` (21px) or `text-base` (16px)
- Weight: 600 (semibold)
- Line Height: 1.4
- Letter Spacing: 0
- Font: Body font

**Level 6: Body**
- Size: `text-base` (16px)
- Weight: 400 (normal)
- Line Height: 1.6 - 1.7
- Letter Spacing: 0
- Font: Body font

**Level 7: Supporting**
- Size: `text-sm` (14px)
- Weight: 500 (medium)
- Line Height: 1.5
- Letter Spacing: 0
- Font: Body font

**Level 8: Micro**
- Size: `text-xs` (12px) - Minimum for accessibility
- Weight: 600 (semibold) or 700 (bold) for emphasis
- Line Height: 1.4
- Letter Spacing: +0.05em (for uppercase)
- Font: Body font

## Line Height Rules

```css
--leading-tight:    1.2;   /* Headings */
--leading-snug:     1.3;   /* Subheadings */
--leading-normal:   1.5;   /* UI elements */
--leading-relaxed:  1.6;   /* Body text */
--leading-loose:    1.7;   /* Long-form content */
```

## Letter Spacing Rules

```css
--tracking-tighter: -0.02em;  /* Large headings */
--tracking-tight:   -0.01em;  /* Medium headings */
--tracking-normal:  0;        /* Body text */
--tracking-wide:    +0.05em;  /* Uppercase labels */
--tracking-wider:   +0.1em;   /* Large uppercase */
```

## Implementation Steps

1. Update `globals.css` with typography tokens
2. Update `tailwind.config.ts` with type scale
3. Update all components to use new scale
4. Fix micro text sizes (minimum 12px)
5. Standardize font weights
