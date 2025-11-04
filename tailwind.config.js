/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bolt-blue': {
          50: '#e6f0ff',
          100: '#cce0ff',
          500: '#66aaff',
          600: '#3A8DFF',
          700: '#2a6bbd',
        }
      }
    },
  },
  plugins: [],
};
