import { useCallback, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, loginUser } from '../api/authApi';
import AuthContext from './contextStore';
import { clearAuthToken, getAuthToken, setAuthToken } from '../utils/authStorage';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getAuthToken());
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      if (!token) {
        if (active) {
          setUser(null);
          setIsInitializing(false);
        }

        return;
      }

      try {
        const currentUser = await getCurrentUser();

        if (active) {
          setUser(currentUser);
        }
      } catch {
        clearAuthToken();

        if (active) {
          setToken('');
          setUser(null);
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    };

    loadUser();

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async ({ email, password }) => {
    const authResponse = await loginUser({ email, password });
    setAuthToken(authResponse.token);
    setToken(authResponse.token);
    setUser(authResponse.user);
    return authResponse.user;
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    setToken('');
    setUser(null);
  }, []);

  const hasRole = useCallback((...roles) => {
    if (!user) {
      return false;
    }

    return roles.includes(user.role);
  }, [user]);

  const value = useMemo(
    () => ({
      token,
      user,
      isInitializing,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      hasRole,
    }),
    [token, user, isInitializing, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
