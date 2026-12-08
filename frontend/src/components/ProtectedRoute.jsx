import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ requiredRole }) {
  const { token, role } = useAuth();
  // Send signed-out visitors to login and check the role before rendering the page.
  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/my-parcels" replace />;
  return <Outlet />;
}
