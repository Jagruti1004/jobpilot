import { Navigate, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from '../contexts/AuthContext.jsx';
import { BrandMark } from './Brand.jsx';

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Branded splash while we verify the stored token on app load
  if (loading) {
    return (
      <div
        style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', alignContent: 'center', gap: 20 }}
        aria-busy="true"
      >
        <BrandMark size={44} />
        <Spin />
      </div>
    );
  }

  // No user — redirect to login, remembering where they were trying to go
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};
