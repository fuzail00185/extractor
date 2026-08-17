/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d9ecff',
          200: '#bcdefe',
          300: '#8ec9fd',
          400: '#59aaf9',
          500: '#338af5',
          600: '#1e6bea',
          700: '#1756d8',
          800: '#1947af',
          900: '#1a3f8a',
          950: '#152854'
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};