// frontend/src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // ✅ FIXED

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/ownerLogin" />;
  }

  try {
    const decoded = jwtDecode(token);
    if (decoded.userType !== 'admin') {
      return <Navigate to="/ownerLogin" />;
    }
    return children;
  } catch (error) {
    localStorage.removeItem('token');
    return <Navigate to="/ownerLogin" />;
  }
};


export default ProtectedRoute;