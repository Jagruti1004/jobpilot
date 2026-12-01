import { BRAND } from '../theme.js';

// Logo mark: a paper plane in a rounded gradient square
export const BrandMark = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient id="jp-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={BRAND.primary} />
        <stop offset="1" stopColor={BRAND.accent} />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="9" fill="url(#jp-grad)" />
    <path d="M8 15.5 24 8l-5.2 16.4-3.6-6.2L8 15.5Z" fill="#fff" />
    <path d="m15.2 18.2 3.1-4.5" stroke={BRAND.primary} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const Brand = ({ size = 32, color = '#111827', fontSize = 18 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
    <BrandMark size={size} />
    <span style={{ fontWeight: 700, fontSize, letterSpacing: -0.3, color }}>JobPilot</span>
  </span>
);
