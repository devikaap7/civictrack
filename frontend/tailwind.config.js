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
          50: '#FFF8F0',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#FF9933',
          600: '#EA7B18',
          700: '#C25E0A',
          800: '#9A4808',
          900: '#7C3A08',
        },
        civic: {
          bg: '#FAFAFA',
          card: '#FFFFFF',
          accent: '#EA7B18',
          mutedBlue: '#138808',
          text: '#0A194E',
          subtext: '#475569',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(234, 123, 24, 0.12)',
        'card': '0 2px 12px -1px rgba(10, 25, 78, 0.06)',
      }
    },
  },
  plugins: [],
}
