import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const ProtectedRouteFamily = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/familyLogin" />;
  }

  try {
    const decoded = jwtDecode(token);
    if (decoded.userType !== 'resident/family') {
      return <Navigate to="/familyLogin" />;
    }
    return children;
  } catch (error) {
    localStorage.removeItem('token');
    return <Navigate to="/familyLogin" />;
  }
};

export default ProtectedRouteFamily;