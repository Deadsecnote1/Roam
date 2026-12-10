import { useAppSelector } from '../../store/hooks';

export const tokens = {
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 },
  radius: { sm: 10, md: 16, lg: 24, pill: 999 },
  type: {
    fine: 10,
    label: 11,
    caption: 12,
    helper: 13,
    input: 14,
    body: 15,
    subtitle: 18,
    section: 20,
    cardTitle: 21,
    banner: 23,
    brandSmall: 25,
    title: 26,
    brand: 30,
    brandLarge: 32,
    display: 38,
    heroWide: 52,
  },
  touch: 48,
  maxWidth: 1120,
};
const light = {
  background: '#FAF9F6',
  surface: '#FFFFFF',
  text: '#20221F',
  muted: '#6B706A',
  border: '#E7E8E1',
  accent: '#B8420B',
  accentFill: '#F56B2A',
  accentSoft: '#FFF0E6',
  soft: '#F0F2EB',
  green: '#28654B',
  greenSoft: '#E9F3ED',
  danger: '#B3261E',
  warning: '#765215',
  warningSoft: '#FFF3D6',
  hero: '#20392E',
  onAccent: '#FFFFFF',
};
const dark: typeof light = {
  background: '#121915',
  surface: '#1C2520',
  text: '#F4F4EB',
  muted: '#B0BAB1',
  border: '#344139',
  accent: '#FFAA7D',
  accentFill: '#F56B2A',
  accentSoft: '#38291E',
  soft: '#26332B',
  green: '#A5D5B6',
  greenSoft: '#263F31',
  danger: '#FFB4AB',
  warning: '#F4D28E',
  warningSoft: '#3A3222',
  hero: '#20392E',
  onAccent: '#FFFFFF',
};
export type Palette = typeof light;
export function useTheme() {
  const mode = useAppSelector((state) => state.settings.theme);
  return { colors: mode === 'dark' ? dark : light, mode, ...tokens };
}
