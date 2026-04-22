/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        cookierun: ['CookieRun', 'sans-serif'],
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}
