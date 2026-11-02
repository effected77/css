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
        // 'canvas' represents the light slate-50 background without colliding with fontSize 'text-base'
        canvas: '#f8fafc',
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
      backgroundColor: {
        base: '#f8fafc',
      },
      borderColor: {
        base: '#f8fafc',
      },
      fontFamily: {
        headline: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-dm-sans)', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
