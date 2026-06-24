/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        dark: {
          bg: '#0b0f19',
          card: '#111827',
          border: '#1f2937',
          accent: '#3b82f6',
          text: '#f9fafb'
        }
      }
    },
  },
  plugins: [],
}
