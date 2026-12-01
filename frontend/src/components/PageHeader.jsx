import { Typography } from 'antd';

// Consistent page title row: title + optional subtitle on the left, actions on the right
export const PageHeader = ({ title, subtitle, actions }) => (
  <div
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: 16,
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: 24,
    }}
  >
    <div style={{ minWidth: 0 }}>
      <Typography.Title level={3} style={{ margin: 0, fontWeight: 650, letterSpacing: -0.4 }}>
        {title}
      </Typography.Title>
      {subtitle && (
        <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
          {subtitle}
        </Typography.Text>
      )}
    </div>
    {actions && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{actions}</div>}
  </div>
);
