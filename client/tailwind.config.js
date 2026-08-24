/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f1faf3',
          100: '#dcf3e2',
          200: '#bbe6c8',
          300: '#8dd2a5',
          400: '#5ab67d',
          500: '#369a5f',
          600: '#267b4a',
          700: '#20623d',
          800: '#1c4e33',
          900: '#18402c',
          950: '#0a2418',
        },
        cream: {
          50: '#fdfbf6',
          100: '#faf5e9',
          200: '#f3e9cf',
          300: '#e9d8ab',
        },
        clay: {
          500: '#c96f4a',
          600: '#b25a37',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 10px -2px rgba(24, 64, 44, 0.08), 0 8px 24px -8px rgba(24, 64, 44, 0.10)',
        card: '0 1px 2px rgba(24,64,44,0.06), 0 6px 16px -6px rgba(24,64,44,0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
