/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Noto Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        // DS Primary: Emerald brand
        primary: {
          DEFAULT: '#059669',
          hover: '#047857',
          active: '#065f46',
          light: '#D1FAE5',
        },
        // DS Secondary: Slate structure
        secondary: {
          DEFAULT: '#475569',
          hover: '#334155',
          active: '#1e293b',
        },
        // DS Semantic
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
        // DS Neutrals
        'bg-app': '#F8FAFC',
        'text-main': '#0F172A',
        'text-muted': '#64748B',
        'border': '#E2E8F0',
        'sidebar-bg': '#0F172A',
      },
      borderRadius: {
        'lg': '8px',
        'xl': '12px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.04)',
        'panel': '0 4px 12px rgba(0,0,0,0.06)',
        'modal': '0 16px 48px rgba(0,0,0,0.2)',
      },
    },
  },
  plugins: [],
};
