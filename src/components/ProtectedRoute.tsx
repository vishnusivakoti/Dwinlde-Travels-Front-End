import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const location = useLocation();
  
  // Authentication logic - replace this with your actual auth implementation
  const isAuthenticated = (): boolean => {
    // Option 1: Check localStorage/sessionStorage for auth token
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        // You can add token validation logic here
        // For example, check if token is expired
        const tokenData = JSON.parse(atob(token.split('.')[1])); // JWT decode
        const currentTime = Date.now() / 1000;
        return tokenData.exp > currentTime; // Check if token is not expired
      } catch (error) {
        console.error('Token validation error:', error);
        return false;
      }
    }
    
    // Option 2: Check session/cookie
    // const sessionAuth = sessionStorage.getItem('isLoggedIn');
    // return sessionAuth === 'true';
    
    // Option 3: For development/testing - always return true
    // return true;
    
    return false; // Not authenticated
  };

  // Optional: Check for specific user roles
  const hasRequiredRole = (): boolean => {
    const userRole = localStorage.getItem('userRole');
    // Add role-based access control if needed
    // return userRole === 'admin' || userRole === 'user';
    return true; // Allow all authenticated users for now
  };

  // If not authenticated, redirect to login with return URL
  if (!isAuthenticated()) {
    return (
      <Navigate 
        to="/login" 
        state={{ from: location }} 
        replace 
      />
    );
  }

  // If authenticated but doesn't have required role
  if (!hasRequiredRole()) {
    return (
      <Navigate 
        to="/unauthorized" 
        replace 
      />
    );
  }

  // If authenticated and has required role, render children
  return <>{children}</>;
};

export default ProtectedRoute;
