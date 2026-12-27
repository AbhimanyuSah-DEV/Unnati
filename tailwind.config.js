/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#176B50',
        'primary-hover': '#11563F',
        'light-green': '#DDF2E7',
        'on-light-green': '#003827',
        background: '#F7F8F4',
        surface: '#FFFFFF',
        'surface-low': '#FAFBFA',
        'text-primary': '#263B35',
        'text-secondary': '#78847D',
        border: '#E6EBE6',
        amber: {
          accent: '#F4B860',
          soft: '#FFEEDC',
          dark: '#6B4200',
        },
        'light-blue': '#E8F1FF',
        'light-purple': '#F2EAFE',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        btn: '12px',
        input: '12px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(38, 59, 53, 0.04), 0 4px 16px rgba(38, 59, 53, 0.03)',
        'card-hover': '0 4px 12px rgba(38, 59, 53, 0.06), 0 12px 28px rgba(23, 107, 80, 0.08)',
        elevated: '0 12px 32px rgba(23, 107, 80, 0.12)',
      },
    },
  },
  plugins: [],
};
