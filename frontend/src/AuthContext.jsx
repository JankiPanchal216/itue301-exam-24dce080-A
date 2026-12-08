import React, { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const empty = { customer: null, token: null, role: null };
const storageKey = 'swiftparcel-auth';

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey)) || empty;
  } catch {
    return empty;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readSession);

  const login = useCallback((customer, token) => {
    const session = { customer, token, role: customer.role };
    sessionStorage.setItem(storageKey, JSON.stringify(session));
    setAuth(session);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(storageKey);
    setAuth(empty);
  }, []);

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
