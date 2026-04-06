/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        uno: {
          red: '#FF5555',
          yellow: '#FFAA00',
          green: '#55AA55',
          blue: '#5555FF',
          dark: '#0a0a1a',
          darker: '#050510',
          surface: '#1a1a2e',
          'surface-light': '#252545',
        },
      },
      fontFamily: {
        game: ['Fredoka', 'Nunito', 'system-ui', 'sans-serif'],
        display: ['Fredoka', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'float-slow': 'floatSlow 5s ease-in-out infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'glow-pulse-red': 'glowPulseRed 2s ease-in-out infinite',
        'card-deal': 'cardDeal 0.5s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-in': 'bounceIn 0.5s ease-out',
        'shimmer': 'shimmer 3s linear infinite',
        'spin-slow': 'spinSlow 8s linear infinite',
        'turn-pulse': 'turnPulse 2s ease-in-out infinite',
        'uno-bounce': 'unoBounce 1s ease-in-out infinite',
        'color-cycle': 'colorCycle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%': { transform: 'translateY(-8px) rotate(1deg)' },
          '66%': { transform: 'translateY(-4px) rotate(-1deg)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255,170,0,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(255,170,0,0.6)' },
        },
        glowPulseRed: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255,85,85,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(255,85,85,0.6)' },
        },
        cardDeal: {
          '0%': { transform: 'scale(0) rotate(-180deg)', opacity: '0' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        spinSlow: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        turnPulse: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.02)' },
        },
        unoBounce: {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)' },
          '25%': { transform: 'scale(1.1) rotate(-3deg)' },
          '50%': { transform: 'scale(1.2) rotate(0deg)' },
          '75%': { transform: 'scale(1.1) rotate(3deg)' },
        },
        colorCycle: {
          '0%, 100%': { color: '#FF5555' },
          '25%': { color: '#FFAA00' },
          '50%': { color: '#55AA55' },
          '75%': { color: '#5555FF' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
