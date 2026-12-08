import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route guard component (Tasks 1 & 2):
 * - Redirects unauthenticated users (no token) to /
 * - When requiredRole is set (e.g. 'doctor'), redirects non-matching roles to /my-appointments
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}
