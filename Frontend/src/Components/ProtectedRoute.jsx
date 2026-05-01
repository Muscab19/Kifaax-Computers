import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00453C] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect to sign in with return URL
    return <Navigate to="/signIn" state={{ from: location }} replace />;
  }

  // Check role requirements
  if (requiredRole) {
    let hasAccess = false;
    
    switch (requiredRole) {
      case 'superadmin':
        hasAccess = user.role === 'superadmin';
        break;
      case 'admin':
        // admin includes both admin and superadmin
        hasAccess = user.role === 'admin' || user.role === 'superadmin';
        break;
      default:
        hasAccess = user.role === requiredRole;
    }

    if (!hasAccess) {
      // Redirect to home page or show access denied
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;