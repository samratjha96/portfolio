/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: "#050816",
        secondary: "#aaa6c3",
        tertiary: "#151030",
        "black-100": "#100d25",
        "black-200": "#090325",
        "white-100": "#f3f3f3",
        "slate-300": "#cbd5e1",
        "blue-600": "#2563eb",
        "blue-800": "#1e40af",
        "purple-600": "#9333ea",
      },
      boxShadow: {
        card: "0px 35px 120px -15px #211e35",
      },
      screens: {
        xs: "28.125rem",
      },
    },
  },
};
