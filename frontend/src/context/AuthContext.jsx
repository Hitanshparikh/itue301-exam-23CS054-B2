import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem('quickbite_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('quickbite_token') || null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Synchronize localStorage
  useEffect(() => {
    if (customer && token) {
      localStorage.setItem('quickbite_customer', JSON.stringify(customer));
      localStorage.setItem('quickbite_token', token);
    } else {
      localStorage.removeItem('quickbite_customer');
      localStorage.removeItem('quickbite_token');
    }
  }, [customer, token]);

  /**
   * Log in customer or create demo session
   */
  const login = async (credentials) => {
    setLoading(true);
    setAuthError('');
    try {
      const response = await api.login(credentials);
      if (response.success && response.token) {
        setCustomer(response.customer);
        setToken(response.token);
        return { success: true, customer: response.customer };
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err) {
      setAuthError(err.message || 'Failed to authenticate');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log out customer
   */
  const logout = () => {
    setCustomer(null);
    setToken(null);
    setAuthError('');
    localStorage.removeItem('quickbite_customer');
    localStorage.removeItem('quickbite_token');
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        token,
        isAuthenticated: !!token && !!customer,
        loading,
        authError,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
