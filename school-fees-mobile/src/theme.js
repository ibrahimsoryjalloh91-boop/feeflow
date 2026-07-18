import { Platform } from 'react-native';

export const colors = {
  ink: '#1B3A4B',
  inkSoft: '#2C4F63',
  paper: '#FAF6EE',
  paperLine: '#E4DCC8',
  gold: '#C9A227',
  success: '#2F6F4E',
  rust: '#B5482A',
  muted: '#6B7280',
  white: '#FFFFFF',
};

export const fonts = {
  display: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  body: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  mono: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' }),
};

export const money = (n) => 'Le ' + Number(n || 0).toLocaleString('en-US');
