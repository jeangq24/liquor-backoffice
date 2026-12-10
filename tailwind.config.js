/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'primary': '#1f2937',
        'secondary': '#059669',
        'danger': '#dc2626',
        'warning': '#f59e0b',
        'success': '#10b981',
        'info': '#3b82f6',
      },
    },
  },
  plugins: [],
};
