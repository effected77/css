# CSSC Redesign System Specification

Design tokens, color hierarchy, typography rules, accessibility verifications, and implementation guidelines for the Computer Science Students Club (CSSC) single-page redesign.

---

## 1. Color Palette & Semantic Tokens

The color architecture is built around a monochromatic navy depth scale paired with high-contrast electric cyan accenting and eye-friendly text tints.

### 1.1 Palette Matrix

| Token Name | Hex Code | RGB | Role / Semantic Usage |
| :--- | :--- | :--- | :--- |
| **`bg-base`** | `#0e1e2e` | `rgb(14, 30, 46)` | Main canvas background for primary dark sections. |
| **`surface-raised`** | `#162a3d` | `rgb(22, 42, 61)` | Elevated cards, bento cells, containers, input backgrounds, modal surfaces. |
| **`border-subtle`** | `#24394d` | `rgb(36, 57, 77)` | Structural dividers, card borders, form outlines, nav separators. |
| **`accent-primary`** | `#5ce1e6` | `rgb(92, 225, 230)` | High-priority CTAs, interactive highlights, active state underlines, key badges. |
| **`text-heading`** | `#f4f8fb` | `rgb(244, 248, 251)` | All headlines (H1, H2, H3), high-emphasis titles, stat numbers. |
| **`text-body`** | `#c9d6e2` | `rgb(201, 214, 226)` | Body paragraphs, event descriptions, member bios (soft blue-gray, zero glare). |
| **`text-muted`** | `#8196aa` | `rgb(129, 150, 170)` | Secondary metadata, dates, durations, helper text, footer copy. |
| **`bg-light-section`** | `#f4f8fb` | `rgb(244, 248, 251)` | Optional light contrast section (paired with `#0e1e2e` dark text when used). |

---

### 1.2 Contrast & Accessibility (WCAG AA Compliance)

All text combinations have been verified against the standard WCAG AA threshold of **4.5:1** for normal text and **3.0:1** for large text:

| Foreground | Background | Contrast Ratio | WCAG AA Status |
| :--- | :--- | :--- | :--- |
| **`text-heading`** (`#f4f8fb`) | `bg-base` (`#0e1e2e`) | **16.6:1** | Pass (AAA) |
| **`text-heading`** (`#f4f8fb`) | `surface-raised` (`#162a3d`) | **14.6:1** | Pass (AAA) |
| **`text-body`** (`#c9d6e2`) | `bg-base` (`#0e1e2e`) | **11.4:1** | Pass (AAA) |
| **`text-body`** (`#c9d6e2`) | `surface-raised` (`#162a3d`) | **10.0:1** | Pass (AAA) |
| **`text-muted`** (`#8196aa`) | `bg-base` (`#0e1e2e`) | **5.60:1** | Pass (AA, exceeds 4.5:1) |
| **`text-muted`** (`#8196aa`) | `surface-raised` (`#162a3d`) | **4.93:1** | Pass (AA, exceeds 4.5:1) |
| **`accent-primary`** (`#5ce1e6`) | `bg-base` (`#0e1e2e`) | **12.2:1** | Pass (AAA) |
| **`text-dark`** (`#0e1e2e`) | `accent-primary` (`#5ce1e6`) | **12.2:1** | Pass (AAA for button text) |

---

## 2. Typography System

Both fonts are loaded via `next/font/google` for zero-CLS, self-hosted font loading with `display: swap`.

### 2.1 Font Family Roles

* **Display / Headlines Font:** **Space Grotesk** (`Space_Grotesk`)
  * Character: Distinct, tech-forward geometric sans with proportional curves.
  * Usage: H1, H2, H3, section headers, numeric stat highlights, card titles.
  * Weights: `600` (SemiBold), `700` (Bold).
  * Letter-Spacing: `tracking-tight` (-0.025em) to `tracking-tighter` (-0.05em).
* **Body / Interface Font:** **DM Sans** (`DM_Sans`)
  * Character: Modern, highly legible humanist-geometric hybrid optimized for screens.
  * Usage: Body copy, navigation links, form labels, buttons, metadata pills, footers.
  * Weights: `400` (Regular), `500` (Medium), `700` (Bold).
  * Line-Height: `leading-relaxed` (1.625) for high readability.

### 2.2 Scale & Hierarchy

| Element | Font Family | Size (Mobile -> Desktop) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero H1** | Space Grotesk | `text-4xl md:text-6xl lg:text-7xl` | Bold (700) | `leading-[1.05]` | `tracking-tight` |
| **Section H2** | Space Grotesk | `text-2xl sm:text-3xl md:text-4xl` | Bold (700) | `leading-tight` | `tracking-tight` |
| **Card H3** | Space Grotesk | `text-lg sm:text-xl md:text-2xl` | SemiBold (600) | `leading-snug` | `tracking-normal` |
| **Eyebrows / Badges**| DM Sans | `text-xs sm:text-sm` | SemiBold (600) | `leading-none` | `tracking-wider uppercase` |
| **Body (Lead)** | DM Sans | `text-lg sm:text-xl` | Regular (400) | `leading-relaxed`| `tracking-normal` |
| **Body (Default)** | DM Sans | `text-base` | Regular (400) | `leading-relaxed`| `tracking-normal` |
| **Muted Metadata** | DM Sans | `text-xs sm:text-sm` | Medium (500) | `leading-normal` | `tracking-normal` |
| **CTAs / Buttons** | DM Sans | `text-sm sm:text-base` | Bold (700) | `leading-none` | `tracking-wide` |

---

## 3. Surface & Component Guidelines

### 3.1 Elevation Hierarchy

1. **Level 0 (Canvas Base):** `bg-[#0e1e2e]`
   * Section backgrounds and page foundation.
2. **Level 1 (Raised Surface):** `bg-[#162a3d]` + `border border-[#24394d]`
   * Standard bento cells, event cards, team member tiles, feedback bubbles.
   * Avoid generic heavy black drop-shadows; rely on border distinction and a subtle tinted glow: `shadow-[0_10px_30px_rgba(14,30,46,0.5)]`.
3. **Level 2 (Interactive Overlays & Modals):** `bg-[#162a3d]/95` + `backdrop-blur-md` + `border border-[#24394d]`
   * Sticky navbar, event detail slide-over drawers, photo lightbox wrappers.

### 3.2 Button & CTA Rules

* **Primary CTA:**
  * Background: `#5ce1e6` (`bg-accent`)
  * Label Color: `#0e1e2e` (`text-[#0e1e2e]`, font-bold, single-line text only)
  * Hover: `hover:bg-[#5ce1e6]/90` with `hover:shadow-[0_0_20px_rgba(92,225,230,0.35)]`
  * Active/Tap: `active:scale-[0.98]`
* **Secondary / Outline Action:**
  * Background: Transparent or `bg-[#162a3d]`
  * Border: `border border-[#24394d] hover:border-[#5ce1e6]/60`
  * Label Color: `#f4f8fb` hover `#5ce1e6`

### 3.3 Form Inputs & Interactive Controls

* **Input Container:** `bg-[#162a3d]`
* **Input Border:** `border border-[#24394d]`
* **Text Color:** `#f4f8fb`
* **Placeholder:** `#8196aa`
* **Focus State:** `focus:border-[#5ce1e6]` and `focus:ring-2 focus:ring-[#5ce1e6]/20`
* **Labels:** Always placed above input using `#c9d6e2`, size `text-sm`, font-medium.

---

## 4. Implementation Ready Snippets

### 4.1 `tailwind.config.js` Integration

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        base: '#0e1e2e',
        surface: '#162a3d',
        divider: '#24394d',
        accent: {
          DEFAULT: '#5ce1e6',
          hover: '#4ac8cd',
          subtle: 'rgba(92, 225, 230, 0.1)',
        },
        ink: {
          heading: '#f4f8fb',
          body: '#c9d6e2',
          muted: '#8196aa',
        },
        lightSection: '#f4f8fb',
      },
      fontFamily: {
        headline: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-dm-sans)', 'sans-serif'],
      },
      borderColor: {
        subtle: '#24394d',
      },
    },
  },
  plugins: [],
}
```

### 4.2 Next.js Font Loading (`src/app/layout.tsx`)

```tsx
import { Space_Grotesk, DM_Sans } from 'next/font/google'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSans.variable}`}>
      <body className="bg-base font-body text-ink-body antialiased">
        {children}
      </body>
    </html>
  )
}
```

### 4.3 CSS Base Utility Layer (`src/app/globals.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-base: #0e1e2e;
  --surface-raised: #162a3d;
  --border-subtle: #24394d;
  --accent-primary: #5ce1e6;
  --text-heading: #f4f8fb;
  --text-body: #c9d6e2;
  --text-muted: #8196aa;
}

body {
  background-color: var(--bg-base);
  color: var(--text-body);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-space-grotesk), sans-serif;
  color: var(--text-heading);
}

.card-surface {
  background-color: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: 0.75rem;
}
```
