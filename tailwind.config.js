/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html", // Skanuje główny plik HTML
    "./*.{js,ts,jsx,tsx}", // Skanuje pliki tylko w głównym folderze (omija node_modules!)
    "./src/**/*.{js,ts,jsx,tsx}", // Skanuje pliki w folderze src (na przyszłość)
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'sans-serif'], // Czysta, nowoczesna czcionka w stylu Apple
      },
    },
  },
  plugins: [],
}