import { Platform } from 'react-native';

export const CURRENCY = '₱'; // change to '$' or anything you like

export const colors = {
  bg: '#F1F1F4',
  card: '#FFFFFF',
  ink: '#111111',
  sub: '#6B6B73',
  mute: '#A4A4AD',
  line: '#E6E6EB',
  soft: '#F0F0F3',
  danger: '#E5484D',
  warn: '#F5A524',
  ok: '#2FA865',
};

// Soft floating shadows (web uses boxShadow, phones use shadow*/elevation)
export const shadow = Platform.select({
  web: { boxShadow: '0px 6px 18px rgba(0,0,0,0.10)' },
  default: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
});

export const shadowSm = Platform.select({
  web: { boxShadow: '0px 2px 10px rgba(0,0,0,0.06)' },
  default: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
});

export const CATEGORIES = [
  { key: 'dry', label: 'Dry Food', icon: 'cube-outline' },
  { key: 'wet', label: 'Wet Food', icon: 'water-outline' },
  { key: 'treats', label: 'Treats', icon: 'gift-outline' },
  { key: 'supplements', label: 'Supplements', icon: 'medkit-outline' },
  { key: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

export function categoryOf(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[CATEGORIES.length - 1];
}
