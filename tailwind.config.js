/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        surface: '#F8F8F6',
        beige: '#F2EEE8',
        ink: {
          primary: '#242424',
          secondary: '#777777',
          muted: '#9A9A9A',
        },
        line: '#EAEAEA',
        burgundy: {
          DEFAULT: '#812D42',
          dark: '#672133',
          light: '#F7EEF0',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        literary: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        editorial: '0.16em',
        nav: '0.11em',
      },
      maxWidth: {
        catalogue: '1320px',
      },
    },
  },
  plugins: [],
};
