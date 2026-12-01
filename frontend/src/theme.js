// App-wide design tokens for antd's ConfigProvider
export const BRAND = {
  primary: '#4f46e5',
  primaryDark: '#3730a3',
  accent: '#7c3aed',
  pageBg: '#f5f6fa',
};

export const appTheme = {
  token: {
    colorPrimary: BRAND.primary,
    colorInfo: BRAND.primary,
    colorBgLayout: BRAND.pageBg,
    borderRadius: 8,
    borderRadiusLG: 12,
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    colorTextHeading: '#111827',
    colorText: '#1f2937',
    controlHeight: 36,
  },
  components: {
    Layout: { siderBg: '#ffffff', bodyBg: BRAND.pageBg },
    Menu: {
      itemBorderRadius: 8,
      itemHeight: 40,
      itemMarginInline: 12,
      itemSelectedBg: '#eef2ff',
      itemSelectedColor: BRAND.primary,
      itemColor: '#4b5563',
      iconSize: 16,
    },
    Button: { fontWeight: 500, primaryShadow: 'none', defaultShadow: 'none' },
    Card: { headerFontSize: 15 },
    Typography: { titleMarginBottom: 0 },
  },
};
