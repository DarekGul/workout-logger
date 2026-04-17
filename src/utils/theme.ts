export const colors = {
  bg: '#121212',
  surface: '#1E1E1E',
  surface2: '#2A2A2A',
  border: '#333',
  text: '#F0F0F5',
  muted: '#888',
  primary: '#82B1FF',
  secondary: '#69F0AE',
  error: '#FF5252',
};

export const typography = {
  title: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 14, color: colors.text },
  small: { fontSize: 12, color: colors.muted },
};
