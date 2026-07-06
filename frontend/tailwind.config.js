/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cyber-dark': '#0B0F19',
        'cyber-surface': '#111827',
        'cyber-primary': '#00D084',
        'cyber-secondary': '#3B82F6',
        'cyber-danger': '#EF4444',
      }
    },
  },
  plugins: [],
}
