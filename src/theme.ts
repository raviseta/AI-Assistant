// Dark glass style: charcoal ground, near-invisible cards, gold for actions.
export const colors = {
  background: '#0E1116',
  card: 'rgba(255, 255, 255, 0.05)',
  // Opaque, for a card that sits on top of a gradient rim.
  cardSolid: '#151920',
  border: 'rgba(255, 255, 255, 0.10)',
  // A brighter line along the top edge of a card, like light on glass.
  glassEdge: 'rgba(255, 255, 255, 0.10)',
  text: '#E7ECF2',
  secondaryText: 'rgba(255, 255, 255, 0.72)',
  mutedText: '#94A3B8',
  brand: '#C9A227',
  onBrand: '#1A1205',
  keyPoints: '#5FC3B8',
  actionItems: '#84CC16',
  summary: '#B49BFF',
  info: '#4FA8D8',
  error: '#F87171',
};

// Adds transparency to a '#RRGGBB' color.
export function withAlpha(color: string, alpha: number): string {
  const value = parseInt(color.slice(1), 16);
  return `rgba(${value >> 16}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

// Each weight is its own font family, so styles set fontFamily and not fontWeight.
export const fonts = {
  title: 'Montserrat_700Bold',
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
};

// How far headings and button labels grow with the system text size, so that words do not
// break in the middle. Body text has no limit.
export const MAX_LABEL_SCALE = 1.6;

export const radius = { banner: 12, button: 16, card: 18, pill: 999 };

// The rim that marks content written by the AI.
export const AI_RIM = 'linear-gradient(135deg, #8B5CF6, #EC4899, #22D3EE, #3B82F6, #34D399)';

// Faint gold and violet light at the top of the screen.
export const BACKDROP = `radial-gradient(ellipse at 20% 0%, ${withAlpha(colors.brand, 0.1)} 0%, ${withAlpha(colors.brand, 0)} 45%), radial-gradient(ellipse at 90% 10%, ${withAlpha('#8B5CF6', 0.14)} 0%, ${withAlpha('#8B5CF6', 0)} 45%)`;
