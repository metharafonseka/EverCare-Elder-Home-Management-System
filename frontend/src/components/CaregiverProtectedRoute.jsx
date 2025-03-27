// frontend/src/components/CaregiverProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const CaregiverProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  // If no token exists, redirect to login
  if (!token) {
    return <Navigate to="/ownerLogin" />;
  }

  try {
    const decoded = jwtDecode(token);
    // Check if the user is a caregiver
    if (decoded.userType !== 'caregiver') {
      return <Navigate to="/ownerLogin" />;
    }
    // If the user is a caregiver, render the children components
    return children;
  } catch (error) {
    // If token is invalid or decoding fails, clear storage and redirect to login
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    return <Navigate to="/ownerLogin" />;
  }
};

export default CaregiverProtectedRoute;