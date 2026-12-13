/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Menambahkan font custom disini
      fontFamily: {
        'jersey': ['"Jersey 10"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}