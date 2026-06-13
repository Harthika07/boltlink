/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: "#0a0a0a",
        cardBg: "#111111",
        electricBlue: "#00b4ff",
        hotPink: "#ff0066",
      },
      fontFamily: {
        spaceGrotesk: ["'Space Grotesk'", "sans-serif"],
      },
      boxShadow: {
        neonBlue: "0 0 15px rgba(0, 180, 255, 0.5)",
        neonPink: "0 0 15px rgba(255, 0, 102, 0.5)",
      }
    },
  },
  plugins: [],
}
