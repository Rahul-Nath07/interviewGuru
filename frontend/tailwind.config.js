/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        bw: {
          "primary": "#000000", // black
          "secondary": "#ffffff", // white
          "accent": "#000000", // black
          "neutral": "#000000", // black
          "base-100": "#ffffff", // white
          "info": "#000000", // black
          "success": "#000000", // black
          "warning": "#000000", // black
          "error": "#000000", // black
        },
      },
    ],
  },
};
