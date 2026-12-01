import { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Typography } from 'antd';
import {
  FileTextOutlined,
  AppstoreOutlined,
  LineChartOutlined,
  LogoutOutlined,
  EllipsisOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Brand } from './Brand.jsx';
import { BRAND } from '../theme.js';

const { Sider, Content } = Layout;

const NAV_ITEMS = [
  { key: '/board', icon: <AppstoreOutlined />, label: 'Applications' },
  { key: '/resume', icon: <FileTextOutlined />, label: 'Resume' },
  { key: '/analysis', icon: <LineChartOutlined />, label: 'Analysis' },
];

const initials = (user) => {
  const source = user?.name?.trim() || user?.email || '?';
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
};

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const go = ({ key }) => {
    navigate(key);
    if (isMobile) setCollapsed(true); // Close the drawer after navigating on small screens
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        className="app-sider"
        width={240}
        breakpoint="lg"
        collapsedWidth={0}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        onBreakpoint={(broken) => {
          setIsMobile(broken);
          setCollapsed(broken);
        }}
        theme="light"
        zeroWidthTriggerStyle={{ top: 12, borderRadius: '0 8px 8px 0', background: BRAND.primary }}
      >
        <div style={{ height: 68, display: 'flex', alignItems: 'center', padding: '0 22px' }}>
          <Brand />
        </div>

        <Typography.Text
          type="secondary"
          style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', padding: '8px 24px 6px' }}
        >
          Workspace
        </Typography.Text>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={NAV_ITEMS}
          onClick={go}
          style={{ borderInlineEnd: 'none', flex: 1 }}
        />

        {/* User card */}
        <Dropdown
          trigger={['click']}
          placement="topLeft"
          menu={{ items: [{ key: 'logout', icon: <LogoutOutlined />, label: 'Sign out', danger: true, onClick: logout }] }}
        >
          <button
            type="button"
            aria-label="Account menu"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              margin: 12,
              padding: 10,
              border: '1px solid #eceef3',
              borderRadius: 10,
              background: '#fafbfc',
              cursor: 'pointer',
              textAlign: 'left',
              font: 'inherit',
            }}
          >
            <Avatar style={{ background: BRAND.primary, flex: '0 0 auto', fontWeight: 600 }}>{initials(user)}</Avatar>
            <span style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
              <Typography.Text strong ellipsis style={{ display: 'block' }}>
                {user?.name || 'Your account'}
              </Typography.Text>
              <Typography.Text type="secondary" ellipsis style={{ display: 'block', fontSize: 12 }}>
                {user?.email}
              </Typography.Text>
            </span>
            <EllipsisOutlined style={{ color: '#9ca3af' }} />
          </button>
        </Dropdown>
      </Sider>

      <Layout>
        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
