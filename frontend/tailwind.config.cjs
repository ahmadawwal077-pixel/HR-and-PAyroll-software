module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"] ,
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563eb',
          dark: '#1d4ed8',
          light: '#3b82f6'
        },
        secondary: {
          DEFAULT: '#059669',
          dark: '#047857'
        },
        accent: '#f59e0b',
        neutral: {
          light: '#f8fafc',
          DEFAULT: '#64748b',
          dark: '#1e293b'
        }
      }
    }
  },
  plugins: []
};
