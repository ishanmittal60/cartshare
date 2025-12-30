/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Poppins"', '"Inter"', '"Sora"', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: '#eef6fb',
        mist: {
          50: '#fdfcf9',
          100: '#f7f3ed',
          200: '#eee6d9',
        },
        tide: {
          50: '#eef6fb',
          100: '#d5eaf7',
          200: '#a7d2ec',
          400: '#6aafd6',
          500: '#4c91bd',
        },
        sage: {
          50: '#f3f8f5',
          100: '#e0f0e6',
          200: '#c6e5d1',
          400: '#7ec4a3',
        },
        lavender: {
          50: '#f5f1fb',
          100: '#e8ddf8',
          300: '#c9b2ec',
        },
        glow: {
          50: '#fffbe8',
          100: '#fdf3c8',
        },
        ink: {
          400: '#5f6572',
          600: '#303646',
        },
      },
      boxShadow: {
        card: '0 20px 45px -30px rgba(55, 84, 170, 0.4)',
        soft: '0 10px 30px -20px rgba(19, 36, 54, 0.4)',
      },
      borderRadius: {
        gentle: '1.5rem',
        pill: '999px',
      },
    },
  },
  plugins: [],
};
