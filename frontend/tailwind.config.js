/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        lavender: {
          50: '#F8F6FF',
          100: '#F0ECFE',
          200: '#E2DAFD',
          300: '#CBBDFB',
          400: '#AC94F7',
          500: '#8B68F0',
          600: '#7246E3',
          700: '#6034CA',
          800: '#4F2CA5',
          900: '#422686',
        },
        civic: {
          bg: '#F8F7FC',
          card: '#FFFFFF',
          accent: '#5B3CC4',
          mutedBlue: '#4A6FA5',
          text: '#1E1B2E',
          subtext: '#645E7A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(91, 60, 196, 0.08)',
        'card': '0 2px 12px -1px rgba(30, 27, 46, 0.06)',
      }
    },
  },
  plugins: [],
}
