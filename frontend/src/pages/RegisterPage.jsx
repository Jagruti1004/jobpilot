import { useState } from 'react';
import { Form, Input, Button, Alert } from 'antd';
import { MailOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';

const iconStyle = { color: '#9ca3af' };

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onFinish = async ({ name, email, password }) => {
    setLoading(true);
    setError(null);
    try {
      await register(email.trim(), password, name?.trim());
      // New users start by uploading a resume — it powers match scores and analysis
      navigate('/resume', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create your account. Please try again.');
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free, takes 30 seconds. Start tracking in minutes."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      {error && (
        <Alert type="error" showIcon title={error} style={{ marginBottom: 20 }} closable onClose={() => setError(null)} />
      )}
      <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large" disabled={loading}>
        <Form.Item name="name" label="Full name">
          <Input prefix={<UserOutlined style={iconStyle} />} placeholder="Jane Doe" autoComplete="name" autoFocus />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Enter your email' },
            { type: 'email', message: 'Enter a valid email address' },
          ]}
        >
          <Input prefix={<MailOutlined style={iconStyle} />} placeholder="you@example.com" autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          extra="At least 6 characters."
          rules={[
            { required: true, message: 'Choose a password' },
            { min: 6, message: 'Use at least 6 characters' },
          ]}
        >
          <Input.Password prefix={<LockOutlined style={iconStyle} />} placeholder="Create a password" autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading} style={{ marginTop: 4 }}>
          Create account
        </Button>
      </Form>
    </AuthLayout>
  );
};
