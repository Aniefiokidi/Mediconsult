/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: '#1B6B4A',
          light: '#E8F4EE',
          hover: '#155538',
          50: '#f0faf5',
          100: '#dcf3e8',
          200: '#bbe6d2',
          300: '#8dd4b5',
          400: '#58ba90',
          500: '#339e72',
          600: '#1B6B4A',
          700: '#155538',
          800: '#13472f',
          900: '#0f3a27',
        },
        bg: {
          primary: '#FAFAF8',
          secondary: '#F4F4F0',
          card: '#FFFFFF',
          dark: '#0D1F1A',
        },
        text: {
          primary: '#1A1A18',
          secondary: '#5C5C58',
          muted: '#9C9C96',
          inverted: '#FFFFFF',
        },
        border: {
          DEFAULT: '#E8E8E4',
          strong: '#D0D0C8',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sm: '0 1px 3px rgba(0,0,0,0.06)',
        md: '0 4px 16px rgba(0,0,0,0.08)',
        lg: '0 8px 32px rgba(0,0,0,0.10)',
        xl: '0 16px 48px rgba(0,0,0,0.14)',
        '2xl': '0 24px 64px rgba(0,0,0,0.18)',
        glow: '0 0 40px rgba(27,107,74,0.25)',
        'glow-lg': '0 0 80px rgba(27,107,74,0.35)',
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '20px',
        xl: '28px',
        '2xl': '40px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-left': {
          '0%': { opacity: '0', transform: 'translateX(30px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-right': {
          '0%': { opacity: '0', transform: 'translateX(-30px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(27,107,74,0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(27,107,74,0.5)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-468px 0' },
          '100%': { backgroundPosition: '468px 0' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s ease-out forwards',
        'fade-up-delay': 'fade-up 0.7s ease-out 0.2s forwards',
        'fade-up-delay-2': 'fade-up 0.7s ease-out 0.4s forwards',
        'fade-up-delay-3': 'fade-up 0.7s ease-out 0.6s forwards',
        'fade-in': 'fade-in 0.5s ease-out forwards',
        'slide-left': 'slide-left 0.7s ease-out forwards',
        'slide-right': 'slide-right 0.7s ease-out forwards',
        'scale-in': 'scale-in 0.5s ease-out forwards',
        float: 'float 4s ease-in-out infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.5s ease-in-out infinite',
        shimmer: 'shimmer 1.5s infinite linear',
        'spin-slow': 'spin-slow 20s linear infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-hero': 'linear-gradient(135deg, #0D1F1A 0%, #1B6B4A 50%, #0D1F1A 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
        'gradient-green': 'linear-gradient(135deg, #1B6B4A 0%, #339e72 100%)',
        'gradient-dark': 'linear-gradient(180deg, #0D1F1A 0%, #1a3a2e 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
