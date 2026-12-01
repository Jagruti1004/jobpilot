import { Typography } from 'antd';
import { AppstoreOutlined, LinkOutlined, LineChartOutlined } from '@ant-design/icons';
import { Brand } from './Brand.jsx';

const FEATURES = [
  { icon: <AppstoreOutlined />, title: 'One board for every application', text: 'Drag roles from Saved to Offer and never lose track.' },
  { icon: <LinkOutlined />, title: 'Paste a link, skip the typing', text: 'AI pulls company, role and skills from the job post.' },
  { icon: <LineChartOutlined />, title: 'Know what to fix', text: 'Resume-vs-job match and a 7-day action plan.' },
];

const PREVIEW = [
  { title: 'Applied', color: '#60a5fa', cards: [['Frontend Engineer', 'Vercel · 91% match'], ['React Developer', 'Shopify']] },
  { title: 'Interviewing', color: '#fbbf24', cards: [['Product Engineer', 'Linear · Round 2']] },
  { title: 'Offer', color: '#4ade80', cards: [['Frontend Engineer', 'Atlassian 🎉']] },
];

// Split-screen shell for login/register: brand story on the left, form on the right
export const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="auth-shell">
    <aside className="auth-hero" aria-hidden="true">
      <Brand size={36} color="#fff" fontSize={20} />

      <div style={{ maxWidth: 520 }}>
        <h1 style={{ fontSize: 40, lineHeight: 1.15, fontWeight: 700, letterSpacing: -1, margin: '0 0 16px' }}>
          Your job search,
          <br />
          on autopilot.
        </h1>
        <p style={{ fontSize: 16, opacity: 0.85, margin: '0 0 32px', lineHeight: 1.6 }}>
          Track every application, see how your resume stacks up, and get a clear plan for what to do next.
        </p>

        <div className="hero-board">
          {PREVIEW.map((col) => (
            <div key={col.title} className="hero-col">
              <div className="hero-col-title">
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: col.color }} />
                {col.title}
              </div>
              {col.cards.map(([role, sub]) => (
                <div key={role + sub} className="hero-card">
                  <b>{role}</b>
                  <span>{sub}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: 16, maxWidth: 520 }}>
        {FEATURES.map((f) => (
          <div key={f.title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span
              style={{
                flex: '0 0 32px',
                height: 32,
                borderRadius: 8,
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(255,255,255,0.15)',
                fontSize: 15,
              }}
            >
              {f.icon}
            </span>
            <div>
              <div style={{ fontWeight: 600 }}>{f.title}</div>
              <div style={{ opacity: 0.75, fontSize: 13.5 }}>{f.text}</div>
            </div>
          </div>
        ))}
      </div>
    </aside>

    <main className="auth-form-side">
      <div className="auth-form">
        <div className="auth-mobile-brand">
          <Brand />
        </div>
        <Typography.Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: -0.6 }}>
          {title}
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ margin: '6px 0 28px', fontSize: 15 }}>
          {subtitle}
        </Typography.Paragraph>
        {children}
        {footer && (
          <Typography.Paragraph type="secondary" style={{ textAlign: 'center', marginTop: 24, marginBottom: 0 }}>
            {footer}
          </Typography.Paragraph>
        )}
      </div>
    </main>
  </div>
);
