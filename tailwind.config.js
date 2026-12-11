/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Academic Dark palette
        academic: {
          dark: {
            DEFAULT: '#0b0f19',
            50: '#f8fafc',
            100: '#f1f5f9',
            200: '#e2e8f0',
            300: '#cbd5e1',
            400: '#94a3b8',
            500: '#64748b',
            600: '#475569',
            700: '#334155',
            800: '#1e293b',
            900: '#0f172a',
            950: '#020617',
          },
          gold: {
            50: '#fffbeb',
            100: '#fef3c7',
            200: '#fde68a',
            300: '#fcd34d',
            400: '#fbbf24',
            500: '#f59e0b',
            600: '#d97706',
            700: '#b45309',
            800: '#92400e',
            900: '#78350f',
            950: '#451a03',
            DEFAULT: '#d97706',
          },
          exegetical: {
            lemma: '#38bdf8',       // sky-400
            morphology: '#a78bfa',  // violet-400
            highlight: '#fbbf24',   // amber-400
            accent: '#f59e0b',      // amber-500
            strongs: '#34d399',     // emerald-400
            crossref: '#fb7185',    // rose-400
            surface: '#131b2e',
            surfaceLight: '#1e293b',
            border: '#1e293b',
            borderGlow: '#d97706',
          }
        }
      },
      fontFamily: {
        scripture: [
          'Merriweather',
          'Lora',
          'Georgia',
          'Cambria',
          '"Times New Roman"',
          'Times',
          'serif',
        ],
        serif: [
          'Merriweather',
          'Lora',
          'Georgia',
          'Cambria',
          'serif',
        ],
        sans: [
          '"Noto Sans"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        display: [
          '"Inknut Antiqua"',
          'Georgia',
          'serif',
        ],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
