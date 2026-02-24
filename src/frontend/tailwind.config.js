/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        ghl: {
          bg: '#0f1117',
          sidebar: '#161923',
          card: '#1e2130',
          border: '#2a2d3e',
          hover: '#252840',
          primary: '#4F46E5',
          'primary-hover': '#4338CA',
          accent: '#0EA5E9',
          text: '#e2e8f0',
          'text-muted': '#94a3b8',
          success: '#22C55E',
          warning: '#F59E0B',
          danger: '#EF4444',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
