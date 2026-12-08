import React, { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const empty = { customer: null, token: null, role: null };
const storageKey = 'swiftparcel-auth';

function readSession() {
  // Restore sign-in details when the current browser tab reloads.
  try {
    return JSON.parse(sessionStorage.getItem(storageKey)) || empty;
  } catch {
    return empty;
  }
}

export function AuthProvider({ children }) {
  // Share the signed-in customer, token, and role across pages.
  const [auth, setAuth] = useState(readSession);

  const login = useCallback((customer, token) => {
    const session = { customer, token, role: customer.role };
    sessionStorage.setItem(storageKey, JSON.stringify(session));
    setAuth(session);
  }, []);

  // Clear the saved session and update every component using this context.
  const logout = useCallback(() => {
    sessionStorage.removeItem(storageKey);
    setAuth(empty);
  }, []);

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
