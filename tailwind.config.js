/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        lavender: {
          50: '#F5F0FF',
          100: '#EDE5FF',
          200: '#D9CCFF',
          300: '#C4B0FF',
          400: '#A88FFF',
        },
        mint: {
          50: '#F0FFF8',
          100: '#D8F8EA',
          200: '#B8EDD6',
          300: '#8EDDB8',
        },
        blush: {
          50: '#FFF5F7',
          100: '#FFE4EA',
          200: '#FFC8D4',
          300: '#FFA3B8',
        },
        cream: {
          50: '#FFFBF5',
          100: '#FFF5E6',
          200: '#FFEACC',
        },
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(168, 143, 255, 0.15)',
        card: '0 2px 16px -2px rgba(0, 0, 0, 0.06)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'bounce-soft': 'bounceSoft 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounceSoft: {
          '0%': { transform: 'scale(0.95)' },
          '50%': { transform: 'scale(1.02)' },
          '100%': { transform: 'scale(1)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
