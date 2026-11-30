/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#1e3a5f',
          900: '#0f2342',
          950: '#091529',
        },
        civic: {
          primary: '#0f2342',
          accent: '#f97316',
          'accent-hover': '#ea580c',
          bg: '#f4f6f9',
          surface: '#ffffff',
          text: '#0f2342',
          muted: '#52606d',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'civic': '0 4px 20px -2px rgba(15, 35, 66, 0.08)',
        'civic-lg': '0 10px 35px -5px rgba(15, 35, 66, 0.12)',
      }
    },
  },
  plugins: [],
}
