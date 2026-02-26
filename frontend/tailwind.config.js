/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#facc15'
        }
      },
      boxShadow: {
        'soft-xl': '0 24px 60px rgba(0,0,0,0.65)'
      }
    }
  },
  plugins: []
};

