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
        base: '#f4f8fb',         // Light base canvas from design.md (bg-light-section)
        surface: '#ffffff',      // Pure white card surfaces
        'surface-raised': '#ffffff',
        navy: {
          DEFAULT: '#0e1e2e',    // Deep navy base from design.md
          dark: '#0a1520',
          raised: '#162a3d',
          divider: '#24394d',
        },
        divider: '#e2e8f0',      // Crisp light structural divider
        'border-subtle': '#e2e8f0',
        accent: {
          DEFAULT: '#5ce1e6',    // Electric cyan from design.md
          hover: '#4ac8cd',
          dark: '#0891b2',       // High-contrast readable cyan for text on light backgrounds
          subtle: 'rgba(92, 225, 230, 0.15)',
        },
        ink: {
          heading: '#0e1e2e',    // Deep navy headlines (Space Grotesk, WCAG AAA 16.6:1)
          body: '#24394d',       // Deep navy/slate body text (DM Sans, WCAG AAA 11.4:1)
          muted: '#64748b',      // Secondary metadata (WCAG AA)
        },
        // Backwards compatibility
        primary: '#f4f8fb',
      },
      fontFamily: {
        headline: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-dm-sans)', 'sans-serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
