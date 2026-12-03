const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        sunken: token('sunken'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        violet: token('violet'),
        'violet-soft': token('violet-soft'),
        cyan: token('cyan'),
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        orbit: { to: { transform: 'rotate(360deg)' } },
        'orbit-rev': { to: { transform: 'rotate(-360deg)' } },
      },
      animation: {
        orbit: 'orbit 28s linear infinite',
        'orbit-slow': 'orbit 60s linear infinite',
        'orbit-rev': 'orbit-rev 40s linear infinite',
        'orbit-fast': 'orbit 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
