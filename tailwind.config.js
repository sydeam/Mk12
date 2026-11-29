/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#D94F3D',
          'red-hover': '#E5604F',
          'red-deep': '#B23828',
          obsidian: '#0A0A0C',
          surface: '#121216',
          paper: '#FAF8F5',
          ink: '#09090B',
        },
      },
      fontFamily: {
        geist: ['Geist', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        display: ['Syne', 'Space Grotesk', 'sans-serif'],
        grotesk: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      keyframes: {
        fadeSlideIn: {
          '0%': {
            opacity: '0',
            transform: 'translateY(24px)',
            filter: 'blur(6px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
            filter: 'blur(0)',
          },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-slide-in': 'fadeSlideIn 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};
