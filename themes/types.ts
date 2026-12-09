export type ThemeId =
  | 'royal-maroon-gold'
  | 'ivory-minimal'
  | 'midnight-luxe'
  | 'emerald-heritage'
  | 'rose-blush'
  | 'saffron-festive'
  | 'ocean-navy'
  | 'monochrome-editorial';

export interface ThemeColorTokens {
  background: string;
  surface: string;
  surfaceAlt: string;
  foreground: string;
  muted: string;
  border: string;
  primary: string;
  primaryForeground: string;
  accent: string;
  success: string;
  warning: string;
  danger: string;
  ring: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  subtitle: string;
  defaultColorMode: 'light' | 'dark';
  fonts: {
    heading: string;
    body: string;
    headingLabel: string;
    bodyLabel: string;
  };
  radius: {
    sm: string;
    md: string;
    lg: string;
    button: string;
  };
  shadows: {
    card: string;
    elevated: string;
  };
  buttonStyle: {
    borderWidth: string;
    letterSpacing: string;
    fontWeight: string;
  };
  light: ThemeColorTokens;
  dark: ThemeColorTokens;
}
