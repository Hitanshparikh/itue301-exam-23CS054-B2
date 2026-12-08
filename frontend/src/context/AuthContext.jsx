import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'medislot_auth_v1';

const AuthContext = createContext(null);

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    if (!parsed?.token) return { user: null, token: null, role: null };
    return {
      user: parsed.user || null,
      token: parsed.token,
      role: parsed.role || parsed.user?.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  const login = ({ user, token, role }) => {
    const nextAuth = {
      user: user || null,
      token,
      role: role || user?.role || null,
    };
    setAuth(nextAuth);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  };

  const logout = () => {
    const empty = { user: null, token: null, role: null };
    setAuth(empty);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage cleanup errors
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
