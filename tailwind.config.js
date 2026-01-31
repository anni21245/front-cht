/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",       // If using Vite
    "./src/**/*.{js,ts,jsx,tsx}", // All your React files
  ],
  darkMode: 'class', // or 'media' if you want automatic dark mode
  theme: {
    extend: {},
  },
  plugins: [],
}
