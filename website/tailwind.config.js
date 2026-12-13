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
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        // Design direction E "Workbench"
        sg: {
          bg: '#F3F4F1',       // page background
          surface: '#FFFFFF',  // modules, fields
          soft: '#FAFAF8',     // hover / quiet areas
          ink: '#14161A',      // text
          body: '#2E3238',     // long text
          muted: '#5B6069',    // secondary text
          line: '#DADDD6',     // borders
          hair: '#ECEDE9',     // thin separators
          chip: '#E7E9E4',     // neutral chips, Free badge, hover
          teal: '#0F766E',     // primary: buttons, links
          'teal-dark': '#0B5A54',
          'teal-soft': '#ECF8F6',
          mint: '#2DD4BF',     // button on dark band
          signal: '#F97316',   // marks only, never text
          ai: '#7C3AED',
          'ai-soft': '#EFEAFD',
          'ai-text': '#5B21B6',
          browser: '#16A34A',
          'browser-soft': '#E3F4EA',
          'browser-text': '#166534',
        },
      },
      fontFamily: {
        sans: ['var(--font-plex-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        mod: '14px',
      },
      boxShadow: {
        mod: '0 30px 60px -44px rgba(20,22,26,.5)',
        menu: '0 24px 40px -24px rgba(20,22,26,.35)',
      },
      transitionTimingFunction: {
        'out-quad': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      },
      // Blog articles: class "prose prose-sugesto"
      typography: {
        sugesto: {
          css: {
            '--tw-prose-body': '#2E3238',
            '--tw-prose-headings': '#14161A',
            '--tw-prose-lead': '#5B6069',
            '--tw-prose-links': '#0F766E',
            '--tw-prose-bold': '#14161A',
            '--tw-prose-counters': '#5B6069',
            '--tw-prose-bullets': '#0F766E',
            '--tw-prose-hr': '#DADDD6',
            '--tw-prose-quotes': '#14161A',
            '--tw-prose-quote-borders': '#0F766E',
            '--tw-prose-captions': '#5B6069',
            '--tw-prose-code': '#14161A',
            '--tw-prose-pre-code': '#ECEDE9',
            '--tw-prose-pre-bg': '#14161A',
            '--tw-prose-th-borders': '#DADDD6',
            '--tw-prose-td-borders': '#ECEDE9',
            a: { textUnderlineOffset: '3px', '&:hover': { color: '#0B5A54' } },
            blockquote: { fontStyle: 'normal', backgroundColor: '#FFFFFF', padding: '0.75em 1em' },
            'blockquote p:first-of-type::before': { content: 'none' },
            'blockquote p:last-of-type::after': { content: 'none' },
            table: { display: 'block', overflowX: 'auto' },
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
