# CSSC Redesign System Specification

Design tokens, color hierarchy, typography rules, accessibility verifications, and implementation guidelines for the Computer Science Students Club (CSSC) light-theme single-page redesign.

---

## 1. Color Palette & Semantic Tokens (Light Theme Architecture)

The interface is engineered around an eye-friendly, crisp light canvas (`#f8fafc`), elevated pure-white surfaces (`#ffffff`), structural slate dividers (`#e2e8f0`), deep brand navy primary text (`#0e1e2e`), and electric cyan highlights (`#5ce1e6` on buttons, `#0e7490` on text/icons).

### 1.1 Palette Matrix

| Token Name | Hex Code | RGB | Role / Semantic Usage |
| :--- | :--- | :--- | :--- |
| **`bg-base` / `base`** | `#f8fafc` | `rgb(248, 250, 252)` | Canvas background for main page foundation (slate-50). |
| **`surface-raised` / `surface`** | `#ffffff` | `rgb(255, 255, 255)` | Pure white elevated cards, bento cells, containers, input surfaces. |
| **`border-subtle` / `divider`** | `#e2e8f0` | `rgb(226, 232, 240)` | Structural dividers, card borders, form outlines, nav separators (slate-200). |
| **`navy-primary` / `navy`** | `#0e1e2e` | `rgb(14, 30, 46)` | Deep brand navy foundation & high-emphasis headings. |
| **`accent-primary` / `accent`** | `#5ce1e6` | `rgb(92, 225, 230)` | Electric cyan for high-priority CTA button backgrounds and badge fills. |
| **`accent-text` / `accent.dark`** | `#0e7490` | `rgb(14, 116, 144)` | Deep readable cyan/teal for text highlights, link hovers, and icon accents on light. |
| **`accent.light`** | `#ecfeff` | `rgb(236, 254, 255)` | Soft cyan background tint for badges and status chips (cyan-50). |
| **`text-heading` / `ink.heading`** | `#0e1e2e` | `rgb(14, 30, 46)` | Headlines (H1, H2, H3), section titles, stat numbers (Space Grotesk). |
| **`text-body` / `ink.body`** | `#334155` | `rgb(51, 65, 85)` | High-contrast slate-700 body paragraphs, event descriptions, member bios. |
| **`text-muted` / `ink.muted`** | `#64748b` | `rgb(100, 116, 139)` | High-contrast slate-500 secondary metadata, dates, durations, helper text. |
| **`ink.subtle`** | `#94a3b8` | `rgb(148, 163, 184)` | Slate-400 placeholder text and inactive borders. |

---

### 1.2 Contrast & Accessibility (WCAG AA & AAA Compliance)

All foreground-to-background combinations meet or exceed standard WCAG AA (4.5:1 for normal text, 3.0:1 for large text) and WCAG AAA thresholds:

| Foreground | Background | Contrast Ratio | WCAG Compliance |
| :--- | :--- | :--- | :--- |
| **`text-heading`** (`#0e1e2e`) | `surface-raised` (`#ffffff`) | **16.71:1** | Pass (AAA) |
| **`text-heading`** (`#0e1e2e`) | `bg-base` (`#f8fafc`) | **15.87:1** | Pass (AAA) |
| **`text-body`** (`#334155`) | `surface-raised` (`#ffffff`) | **10.23:1** | Pass (AAA) |
| **`text-body`** (`#334155`) | `bg-base` (`#f8fafc`) | **9.71:1** | Pass (AAA) |
| **`accent-text`** (`#0e7490`) | `surface-raised` (`#ffffff`) | **5.30:1** | Pass (AA, exceeds 4.5:1) |
| **`accent-text`** (`#0e7490`) | `bg-base` (`#f8fafc`) | **5.03:1** | Pass (AA, exceeds 4.5:1) |
| **`text-muted`** (`#64748b`) | `surface-raised` (`#ffffff`) | **4.62:1** | Pass (AA, exceeds 4.5:1) |
| **`text-muted`** (`#64748b`) | `bg-base` (`#f8fafc`) | **4.39:1** | Pass (AA for large text / UI elements) |
| **`text-dark`** (`#0e1e2e`) | `accent-primary` (`#5ce1e6`) | **11.33:1** | Pass (AAA for primary button text) |

---

## 2. Typography System

Both fonts are loaded via `next/font/google` for zero-CLS, self-hosted font delivery with `display: swap`.

### 2.1 Font Family Roles

* **Display / Headlines Font:** **Space Grotesk** (`Space_Grotesk`)
  * Character: Distinct, tech-forward geometric sans with proportional curves.
  * Usage: H1, H2, H3, section headers, numeric stat highlights, card titles.
  * Weights: `500` (Medium), `600` (SemiBold), `700` (Bold).
  * Letter-Spacing: `tracking-tight` (-0.025em) to `tracking-tighter` (-0.05em).
* **Body / Interface Font:** **DM Sans** (`DM_Sans`)
  * Character: Modern, highly legible humanist-geometric hybrid optimized for screens.
  * Usage: Body copy, navigation links, form labels, buttons, metadata pills, footers.
  * Weights: `400` (Regular), `500` (Medium), `700` (Bold).
  * Line-Height: `leading-relaxed` (1.625) for high readability.

### 2.2 Scale & Hierarchy

| Element | Font Family | Size (Mobile -> Desktop) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero H1** | Space Grotesk | `text-4xl sm:text-5xl lg:text-6xl` | Bold (700) | `leading-[1.08]` | `tracking-tight` |
| **Section H2** | Space Grotesk | `text-3xl sm:text-4xl md:text-5xl` | Bold (700) | `leading-tight` | `tracking-tight` |
| **Card H3** | Space Grotesk | `text-lg sm:text-xl md:text-2xl` | Bold (700) | `leading-snug` | `tracking-normal` |
| **Eyebrows / Badges**| DM Sans | `text-xs` | SemiBold (600) | `leading-none` | `tracking-wider uppercase` |
| **Body (Lead)** | DM Sans | `text-base sm:text-lg` | Regular (400) | `leading-relaxed`| `tracking-normal` |
| **Body (Default)** | DM Sans | `text-sm sm:text-base` | Regular (400) | `leading-relaxed`| `tracking-normal` |
| **Muted Metadata** | DM Sans | `text-xs sm:text-sm` | Medium (500) | `leading-normal` | `tracking-normal` |
| **CTAs / Buttons** | DM Sans | `text-xs sm:text-sm` | Bold (700) | `leading-none` | `tracking-wide uppercase` |

---

## 3. Surface & Component Guidelines

### 3.1 Elevation Hierarchy

1. **Level 0 (Canvas Base):** `bg-[#f8fafc]`
   * Section backgrounds and foundational canvas.
2. **Level 1 (Raised Surface):** `bg-[#ffffff]` + `border border-[#e2e8f0]` + `shadow-[0_4px_20px_rgba(14,30,46,0.05)]`
   * Bento cards, event cards, team member tiles, feedback bubbles, forms.
3. **Level 2 (Interactive Overlays & Nav):** `bg-[#ffffff]/95` + `backdrop-blur-md` + `border border-[#e2e8f0]` + `shadow-[0_4px_20px_rgba(14,30,46,0.06)]`
   * Sticky navbar, modal dialogs, lightbox overlays.

### 3.2 Button & CTA Rules

* **Primary Action (`.btn-primary-action`):**
  * Background: `#5ce1e6` (`bg-accent`)
  * Label Color: `#0e1e2e` (`text-navy`, font-bold, single-line text only)
  * Hover: `hover:bg-[#4ac8cd]` with `hover:shadow-[0_4px_18px_rgba(92,225,230,0.5)]`
  * Active/Tap: `active:scale-[0.98]`
* **Secondary / Outline Action (`.btn-secondary-action`):**
  * Background: `#ffffff`
  * Border: `border border-[#cbd5e1] hover:border-[#0e1e2e]`
  * Label Color: `#0e1e2e` hover `#0e1e2e`
  * Hover: `hover:bg-[#f8fafc]` with `shadow-[0_4px_12px_rgba(14,30,46,0.08)]`

### 3.3 Form Inputs & Interactive Controls

* **Input Container:** `bg-[#ffffff]`
* **Input Border:** `border border-[#e2e8f0]` (hover: `border-[#cbd5e1]`)
* **Text Color:** `#0e1e2e`
* **Placeholder:** `#94a3b8`
* **Focus State:** `focus:border-[#0e7490]` and `focus:ring-2 focus:ring-[#5ce1e6]/20`
* **Labels:** Placed above inputs using `#0e1e2e`, size `text-sm`, font-semibold.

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
        base: '#f8fafc',         // Light base canvas (slate-50, crisp & eye-friendly)
        surface: '#ffffff',      // Pure white card surfaces
        'surface-raised': '#ffffff',
        navy: {
          DEFAULT: '#0e1e2e',    // Deep navy brand primary from design.md
          dark: '#08131e',
          raised: '#162a3d',
          divider: '#24394d',
        },
        divider: '#e2e8f0',      // Crisp light structural divider (slate-200)
        'border-subtle': '#e2e8f0',
        accent: {
          DEFAULT: '#5ce1e6',    // Electric cyan from design.md (buttons, badges)
          hover: '#4ac8cd',
          dark: '#0e7490',       // High-contrast readable cyan/teal for text & icons on light (> 4.8:1 WCAG AA)
          light: '#ecfeff',      // Soft cyan background tint
          subtle: 'rgba(92, 225, 230, 0.15)',
        },
        ink: {
          heading: '#0e1e2e',    // Deep navy headlines (Space Grotesk, WCAG AAA 16.6:1)
          body: '#334155',       // High-contrast slate-700 body text (DM Sans, WCAG AAA 9.5:1)
          muted: '#64748b',      // High-contrast slate-500 secondary text (WCAG AA 4.6:1)
          subtle: '#94a3b8',
        },
        lightSection: '#ffffff',
        primary: '#0e1e2e',
      },
      fontFamily: {
        headline: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-dm-sans)', 'sans-serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
      borderColor: {
        subtle: '#e2e8f0',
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
  weight: ['500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['400', '500', '700'],
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSans.variable} scroll-smooth`}>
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
  --bg-base: #f8fafc;
  --surface-raised: #ffffff;
  --border-subtle: #e2e8f0;
  --accent-primary: #5ce1e6;
  --accent-text: #0e7490;
  --text-heading: #0e1e2e;
  --text-body: #334155;
  --text-muted: #64748b;
}

body {
  background-color: var(--bg-base);
  color: var(--text-body);
  font-family: var(--font-dm-sans), sans-serif;
  overflow-x: hidden;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-space-grotesk), sans-serif;
  color: var(--text-heading);
}

.surface-card,
.card-surface {
  background-color: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 0.875rem;
  box-shadow: 0 4px 20px rgba(14, 30, 46, 0.05);
}
```
