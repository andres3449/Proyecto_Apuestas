// Paleta oscura tipo fintech/apuestas (inspirada en Stake, Bet365, Robinhood, Revolut).
// Cambiar estos valores para adaptar el sistema a otra marca.
export const colors = {
  background: '#0B0E11',
  surface: '#151A21',
  surfaceAlt: '#1E252E',
  border: '#2A323D',

  textPrimary: '#F5F7FA',
  textSecondary: '#8B95A1',
  textMuted: '#5A6472',

  primary: '#00E28A', // verde ganancia / CTA principal
  primaryDark: '#00B871',
  accent: '#FFB020', // ámbar para odds / highlights
  danger: '#FF4757', // pérdidas / bajas
  info: '#3D8BFF',

  gradientPrimary: ['#00E28A', '#00B871'] as const,
  gradientAccent: ['#FFD166', '#FFB020'] as const,
  gradientDanger: ['#FF6B81', '#FF4757'] as const,
  // Gradiente de marca para pantallas de carga / hero: recorre verde -> azul -> ámbar.
  gradientHero: ['#00E28A', '#3D8BFF', '#FFB020'] as const,
  glassOverlay: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.16)',

  // Paleta para avatares de iniciales (equipos/casas de apuestas sin logo real):
  // colores vívidos y variados para que cada nombre se sienta distinto.
  avatarPalette: [
    '#00E28A', '#3D8BFF', '#FFB020', '#FF4757', '#A855F7',
    '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#22D3EE',
  ] as const,
};
