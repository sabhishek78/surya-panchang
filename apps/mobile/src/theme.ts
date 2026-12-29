export type MobileThemeMode = 'parchment' | 'night';

export interface Palette {
  bg: string;
  bgSubtle: string;
  card: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  accentSoft: string;
  gold: string;
  goldSoft: string;
  good: string;
  goodSoft: string;
  bad: string;
  badSoft: string;
}

export const PARCHMENT_PALETTE: Palette = {
  bg: '#FAF6EE',
  bgSubtle: '#F2EBE0',
  card: '#FFFDF8',
  border: '#E6D9C6',
  ink: '#241914',
  muted: '#6E5849',
  accent: '#C2410C',
  accentSoft: '#FDECE4',
  gold: '#A9771E',
  goldSoft: '#FBF1DC',
  good: '#15803D',
  goodSoft: '#E5F5EB',
  bad: '#B91C1C',
  badSoft: '#FDE8E8',
};

export const NIGHT_PALETTE: Palette = {
  bg: '#0B0F1A',
  bgSubtle: '#111829',
  card: '#151D31',
  border: '#26324E',
  ink: '#F5EFE4',
  muted: '#A3B0CC',
  accent: '#F59E0B',
  accentSoft: 'rgba(245, 158, 11, 0.16)',
  gold: '#FBBF24',
  goldSoft: 'rgba(251, 191, 36, 0.14)',
  good: '#4ADE80',
  goodSoft: 'rgba(74, 222, 128, 0.14)',
  bad: '#F87171',
  badSoft: 'rgba(248, 113, 113, 0.14)',
};
