/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: 'var(--color-forest)',
        'forest-press': 'var(--color-forest-press)',
        'forest-tint': 'var(--color-forest-tint)',
        brass: 'var(--color-brass)',
        'brass-press': 'var(--color-brass-press)',
        'brass-tint': 'var(--color-brass-tint)',
        bone: 'var(--color-bone)',
        paper: 'var(--color-white)',
        charcoal: 'var(--color-charcoal)',
        steel: 'var(--color-steel)',
        'steel-tint': 'var(--color-steel-tint)',
        line: 'var(--color-line)',
        pine: 'var(--color-pine)',
        approve: 'var(--color-approve)',
        'approve-tint': 'var(--color-approve-tint)',
        flag: 'var(--color-flag)',
        'flag-tint': 'var(--color-flag-tint)',
        'on-dark': 'var(--color-on-dark)',
        'on-dark-soft': 'var(--color-on-dark-soft)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        body: 'var(--font-body)',
        mono: 'var(--font-mono)',
      },
      fontSize: {
        caption: 'var(--text-caption)',
        body: 'var(--text-body)',
        'body-lg': 'var(--text-body-lg)',
        section: 'var(--text-section)',
        screen: 'var(--text-screen)',
        display: 'var(--text-display)',
      },
      borderRadius: {
        input: 'var(--radius-input)',
        card: 'var(--radius-card)',
        lg: 'var(--radius-lg)',
        sheet: 'var(--radius-sheet)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        sheet: 'var(--shadow-sheet)',
      },
      minHeight: {
        touch: 'var(--touch-min)',
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.75)', opacity: '0.7' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        sheetUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        printIn: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scrimIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'pulse-ring': 'pulseRing 1.6s var(--ease-out) infinite',
        'sheet-up': 'sheetUp var(--dur-sheet) var(--ease-out)',
        'print-in': 'printIn var(--dur-sheet) var(--ease-out)',
        'scrim-in': 'scrimIn var(--dur-sheet) ease-out',
      },
    },
  },
  plugins: [],
}
