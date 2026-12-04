/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ctp: {
          crust: '#11111B',
          mantle: '#181825',
          base: '#1E1E2E',
          surface0: '#313244',
          surface1: '#45475A',
          surface2: '#585B70',
          overlay0: '#6C7086',
          overlay1: '#7F849C',
          subtext0: '#A6ADC8',
          subtext1: '#BAC2DE',
          text: '#CDD6F4',
          mauve: '#CBA6F7',
          lavender: '#B4BEFE',
          sapphire: '#74C7EC',
          green: '#A6E3A1',
          peach: '#FAB387',
          yellow: '#F9E2AF',
          red: '#F38BA8',
        },
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans TC"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
