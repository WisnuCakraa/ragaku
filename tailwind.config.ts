import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {

      // ============================================================
      // 🎨 PRIMITIVE TOKENS — jangan pakai langsung di komponen!
      // ============================================================
      colors: {

        blue: {
          50:  '#EBF3FB',
          100: '#D6E8F7',
          200: '#ADD1EF',
          300: '#85BAE7',
          400: '#5CA3DF',
          500: '#2E75B6',
          600: '#245E92',
          700: '#1B476D',
          800: '#122F49',
          900: '#1F3864',
          950: '#0D1F37',
        },

        navy: {
          50:  '#E8EBF0',
          100: '#D1D7E1',
          200: '#A3AFBF',
          300: '#7588A1',
          400: '#476083',
          500: '#1F3864',
          600: '#192D50',
          700: '#13223C',
          800: '#0C1628',
          900: '#060B14',
          950: '#03060A',
        },

        green: {
          50:  '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
          950: '#022C22',
        },

        yellow: {
          50:  '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          950: '#451A03',
        },

        red: {
          50:  '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
          950: '#450A0A',
        },

        gray: {
          0:   '#FFFFFF',
          50:  '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
          950: '#030712',
        },

        orange: {
          50:  '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
          950: '#431407',
        },

        // ============================================================
        // 🧩 SEMANTIC TOKENS — ini yang dipakai di komponen!
        // ============================================================

        brand: {
          primary:           '#2E75B6',
          'primary-hover':   '#245E92',
          'primary-light':   '#EBF3FB',
          dark:              '#1F3864',
          'dark-hover':      '#192D50',
        },

        bg: {
          base:              '#FFFFFF',
          subtle:            '#F9FAFB',
          muted:             '#F3F4F6',
          inverse:           '#111827',
          'brand-subtle':    '#EBF3FB',
        },

        text: {
          primary:           '#111827',
          secondary:         '#4B5563',
          muted:             '#9CA3AF',
          inverse:           '#FFFFFF',
          brand:             '#2E75B6',
          'brand-dark':      '#1F3864',
        },

        border: {
          base:              '#E5E7EB',
          subtle:            '#F3F4F6',
          strong:            '#D1D5DB',
          brand:             '#2E75B6',
          'brand-light':     '#ADD1EF',
        },

        success: {
          DEFAULT:           '#10B981',
          light:             '#ECFDF5',
          medium:            '#A7F3D0',
          dark:              '#047857',
          border:            '#6EE7B7',
        },

        warning: {
          DEFAULT:           '#F59E0B',
          light:             '#FFFBEB',
          medium:            '#FDE68A',
          dark:              '#B45309',
          border:            '#FCD34D',
        },

        danger: {
          DEFAULT:           '#EF4444',
          light:             '#FEF2F2',
          medium:            '#FECACA',
          dark:              '#B91C1C',
          border:            '#FCA5A5',
        },

        info: {
          DEFAULT:           '#2E75B6',
          light:             '#EBF3FB',
          medium:            '#ADD1EF',
          dark:              '#1B476D',
          border:            '#85BAE7',
        },

        level: {
          'beginner':              '#10B981',
          'beginner-light':        '#ECFDF5',
          'beginner-border':       '#6EE7B7',
          'beginner-text':         '#047857',
          'intermediate':          '#F59E0B',
          'intermediate-light':    '#FFFBEB',
          'intermediate-border':   '#FCD34D',
          'intermediate-text':     '#B45309',
          'advanced':              '#EF4444',
          'advanced-light':        '#FEF2F2',
          'advanced-border':       '#FCA5A5',
          'advanced-text':         '#B91C1C',
        },

        game: {
          streak:            '#F97316',
          'streak-light':    '#FFF7ED',
          badge:             '#2E75B6',
          gold:              '#F59E0B',
          silver:            '#9CA3AF',
          bronze:            '#EA580C',
        },

      },

      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        mono: ['JetBrains Mono', 'ui-monospace'],
      },

      borderRadius: {
        'sm':   '6px',
        'md':   '8px',
        'lg':   '12px',
        'xl':   '16px',
        '2xl':  '20px',
        'full': '9999px',
      },

      boxShadow: {
        'sm':    '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'md':    '0 4px 6px -1px rgb(0 0 0 / 0.1)',
        'lg':    '0 10px 15px -3px rgb(0 0 0 / 0.1)',
        'brand': '0 4px 14px 0 rgb(46 117 182 / 0.3)',
        'card':  '0 2px 8px 0 rgb(31 56 100 / 0.08)',
      },
    },
  },
  plugins: [],
}

export default config
