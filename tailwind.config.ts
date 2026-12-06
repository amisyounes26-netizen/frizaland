import type { Config } from 'tailwindcss'
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { brand: { pink: '#FF5FA2', red: '#FF3B4E', cream: '#FFF7FB', leaf: '#3FB36B' }, ink: '#1F1030' },
    borderRadius: { '4xl': '2rem' },
    boxShadow: { soft: '0 8px 30px -8px rgba(255,59,78,.25)' },
    backgroundImage: { candy: 'linear-gradient(135deg,#FF5FA2 0%,#FF3B4E 100%)' },
  } },
  plugins: [],
} satisfies Config
