// VegeExpress design tokens — fresh-produce green identity.
export const colors = {
  primary: '#0B7A3B',
  primaryDark: '#095E2E',
  primarySoft: '#E4F3EA',
  accent: '#F5A623',
  bg: '#F6F8F5',
  surface: '#FFFFFF',
  ink: '#16231B',
  muted: '#5C6B60',
  faint: '#9AA79E',
  line: '#E3E9E3',
  danger: '#C2453B',
  dangerSoft: '#FBE9E7',
  success: '#0B7A3B',
  warnSoft: '#FDF3E1',
  business: '#5A3FB0',
  businessSoft: '#EEE9FA',
  white: '#FFFFFF',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

export const font = {
  h1: { fontSize: 24, fontWeight: '700' as const, color: colors.ink },
  h2: { fontSize: 19, fontWeight: '700' as const, color: colors.ink },
  h3: { fontSize: 16, fontWeight: '600' as const, color: colors.ink },
  body: { fontSize: 15, color: colors.ink },
  small: { fontSize: 13, color: colors.muted },
  tiny: { fontSize: 11, color: colors.faint },
};

export const shadow = {
  shadowColor: '#16231B',
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

// Format Indian rupees.
export const rupee = (n: number) => '₹' + (Math.round(n * 100) / 100).toLocaleString('en-IN');
