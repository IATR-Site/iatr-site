/** @type {import('tailwindcss').Config} */
const config = {
  theme: {
    extend: {
      typography: {
        DEFAULT: {
          css: [
            {
              '--tw-prose-body': 'var(--color-slate)',
              '--tw-prose-headings': 'var(--color-navy-900)',
              '--tw-prose-links': 'var(--color-navy-700)',
              '--tw-prose-bold': 'var(--color-ink)',
              '--tw-prose-bullets': 'var(--color-gold-600)',
              '--tw-prose-counters': 'var(--color-navy-700)',
              '--tw-prose-quotes': 'var(--color-navy-900)',
              '--tw-prose-quote-borders': 'var(--color-gold-500)',
              '--tw-prose-hr': 'var(--color-line)',
              maxWidth: '72ch',
              lineHeight: '1.75',
              a: {
                textDecorationColor: 'var(--color-gold-500)',
                textDecorationThickness: '2px',
                textUnderlineOffset: '3px',
                fontWeight: '600',
              },
              'h1, h2, h3, h4': {
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.015em',
              },
              h1: { fontWeight: '700', marginBottom: '0.4em' },
              h2: { fontWeight: '700' },
              h3: { fontWeight: '700' },
            },
          ],
        },
        base: {
          css: [
            {
              h1: { fontSize: '2.25rem' },
              h2: { fontSize: '1.6rem' },
              h3: { fontSize: '1.25rem' },
            },
          ],
        },
        md: {
          css: [
            {
              fontSize: '1.0625rem',
              h1: { fontSize: '3rem' },
              h2: { fontSize: '1.875rem' },
              h3: { fontSize: '1.375rem' },
            },
          ],
        },
      },
    },
  },
}

export default config
