import { useState } from 'react';
import { Form, Input, Button, Alert } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onFinish = async ({ email, password }) => {
    setLoading(true);
    setError(null);
    try {
      await login(email.trim(), password);
      // If they were redirected here from a protected page, send them back
      navigate(location.state?.from?.pathname || '/board', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not sign in. Check your connection and try again.');
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={
        <>
          New to JobPilot? <Link to="/register">Create an account</Link>
        </>
      }
    >
      {error && (
        <Alert type="error" showIcon title={error} style={{ marginBottom: 20 }} closable onClose={() => setError(null)} />
      )}
      <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large" disabled={loading}>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Enter your email' },
            { type: 'email', message: 'Enter a valid email address' },
          ]}
        >
          <Input prefix={<MailOutlined style={{ color: '#9ca3af' }} />} placeholder="you@example.com" autoComplete="email" autoFocus />
        </Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Enter your password' }]}>
          <Input.Password prefix={<LockOutlined style={{ color: '#9ca3af' }} />} placeholder="Your password" autoComplete="current-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading} style={{ marginTop: 4 }}>
          Sign in
        </Button>
      </Form>
    </AuthLayout>
  );
};
