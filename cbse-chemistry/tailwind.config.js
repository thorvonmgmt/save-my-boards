/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          950: "#071D0F",
          900: "#0B2B17",
          800: "#113A20",
          700: "#194D2B",
        },
        cream: {
          50: "#F7F6F2",
          100: "#F2F1EA",
          200: "#E5E3D8",
        },
        lime: {
          400: "#C5F329",
          500: "#B8EB14",
          600: "#A1D40B",
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', "sans-serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};
