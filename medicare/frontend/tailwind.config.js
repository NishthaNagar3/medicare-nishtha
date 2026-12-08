export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        primary: '#0F766E',
        accent: '#14B8A6',
        tint: '#F0FDFA',
        navy: '#0F2A3D',
        surface: '#EAF4F2'
      }
    }
  },
  plugins: []
};
