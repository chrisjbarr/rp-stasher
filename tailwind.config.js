/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm parchment surface + ink text.
        parchment: '#f5f1e8',
        ink: '#3a3026',
        // Coin tints (border/accent per denomination).
        platinum: '#8ea3b0',
        gold: '#c9a227',
        silver: '#9aa3ab',
        copper: '#b06a3b',
      },
    },
  },
  plugins: [],
};
