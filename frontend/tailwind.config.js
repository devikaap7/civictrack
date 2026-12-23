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
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        civic: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          accent: '#4F46E5',
          mutedBlue: '#0D9488',
          text: '#0F172A',
          subtext: '#475569',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(79, 70, 229, 0.10)',
        'card': '0 2px 12px -1px rgba(15, 23, 42, 0.06)',
      }
    },
  },
  plugins: [],
}
