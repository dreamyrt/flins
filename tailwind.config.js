/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Світла тема: Теплий льон (Beige Linen). Кольори через CSS-змінні —
        // «festive»-тема (src/services/festive) переозначує їх одним блоком без правок компонентів.
        cozy: {
          bg: 'rgb(var(--c-bg) / <alpha-value>)',
          surface: 'rgb(var(--c-surface) / <alpha-value>)',
          card: 'rgb(var(--c-card) / <alpha-value>)',
          border: 'rgb(var(--c-border) / <alpha-value>)',
          text: 'rgb(var(--c-text) / <alpha-value>)',
          muted: 'rgb(var(--c-muted) / <alpha-value>)',
          accent: 'rgb(var(--c-accent) / <alpha-value>)',
        },
        // Темна тема: Пастельна ніч (Pastel Night)
        night: {
          bg: '#181920',        // Глибокий нічний серпанок
          surface: '#20222C',   // Сайдбар
          card: '#272A37',      // Темний пастельний аркуш
          border: '#323646',    // Делікатні межі
          text: '#E2E4E9',      // М'який білий
          muted: '#8B90A0',     // Лавандово-сірий
          accent: '#A78BFA',    // Пастельний бузковий
        }
      },
      fontFamily: {
        serif: ['New York', 'Georgia', 'serif'],
        sans: ['SF Pro Text', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
