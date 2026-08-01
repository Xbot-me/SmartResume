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
        appBg: '#0f1115',
        cardBg: '#161920',
        cardHover: '#1c2029',
        borderSubtle: '#242832',
        borderStrong: '#333846',
        sage: {
          300: '#a3baa4',
          400: '#8ea88f',
          500: '#587b5a',
          600: '#4a6b4c',
          700: '#39533a',
          800: '#283c29',
          900: '#182419',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px 0 rgba(0, 0, 0, 0.35)',
      }
    },
  },
  plugins: [],
};
