export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0d1117',
        panel: '#161b22',
        'panel-2': '#21262d',
        'panel-3': '#30363d',
        line: '#30363d',
        accent: '#58a6ff',
        frost1: '#58a6ff',
        frost2: '#79c0ff',
        frost3: '#1f6feb',
        frost4: '#1158c7',
        nord0: '#0d1117',
        nord1: '#161b22',
        nord2: '#21262d',
        nord3: '#30363d',
        nord4: '#8b949e',
        nord5: '#c9d1d9',
        nord6: '#f0f6fc',
        green: '#3fb950',
        amber: '#d29922',
        rose: '#f85149',
        orange: '#db6d28',
        purple: '#a371f7',
        violet: '#a371f7'
      },
      boxShadow: {
        glow: '0 20px 60px rgba(31, 111, 235, 0.18)',
        panel: '0 18px 80px rgba(1, 4, 9, 0.45)'
      },
      borderRadius: {
        '4xl': '2rem'
      }
    }
  },
  plugins: []
};
