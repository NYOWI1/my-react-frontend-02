import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

// The assignment keeps the context and provider together in this module.
// eslint-disable-next-line react-refresh/only-export-components
export const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginErrorMsg, setLoginErrorMsg] = useState('');
  const [isLogInError, setIsLoginError] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const me = useCallback(async () => {
    try {
      const result = await fetch(`${API_URL}/api/me`, {
        credentials: 'include'
      });

      if (!result.ok) {
        setUser(null);
        setIsLoggedIn(false);
        return false;
      }

      const data = await result.json();
      setUser(data.user ?? data);
      setIsLoggedIn(true);
      return true;
    } catch {
      setUser(null);
      setIsLoggedIn(false);
      return false;
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    const request = window.setTimeout(me, 0);
    return () => window.clearTimeout(request);
  }, [me]);

  const login = useCallback(async (email, password) => {
    setIsLoginError(false);
    setLoginErrorMsg('');

    try {
      const result = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!result.ok) {
        const errorData = await result.json().catch(() => ({}));
        setUser(null);
        setIsLoggedIn(false);
        setIsLoginError(true);
        setLoginErrorMsg(errorData.message || 'Unable to log in.');
        return false;
      }

      return me();
    } catch {
      setUser(null);
      setIsLoggedIn(false);
      setIsLoginError(true);
      setLoginErrorMsg('Could not connect to the authentication service.');
      return false;
    }
  }, [me]);

  const logout = useCallback(async () => {
    try {
      const result = await fetch(`${API_URL}/api/auth/logout`, {
        method: 'GET',
        credentials: 'include'
      });

      if (!result.ok) return false;

      setUser(null);
      setIsLoggedIn(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isLoggedIn,
      isLogInError,
      loginErrorMsg,
      isInitializing
    }),
    [user, login, logout, isLoggedIn, isLogInError, loginErrorMsg, isInitializing]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
