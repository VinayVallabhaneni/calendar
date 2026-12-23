const v = (n) => `rgb(var(--${n}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'), card: v('card'), ink: v('ink'), mute: v('mute'), line: v('line'),
        krishna: v('krishna'), turmeric: v('turmeric'), kumkum: v('kumkum'), leaf: v('leaf'),
      },
      fontFamily: {
        display: ['"Baloo Tammudu 2"', 'system-ui', 'sans-serif'],
        body: ['"Hind Guntur"', 'system-ui', 'sans-serif'],
      },
    },
  },
}
