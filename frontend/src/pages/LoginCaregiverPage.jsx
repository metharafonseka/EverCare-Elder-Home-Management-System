import React from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import axios from 'axios';

const LoginCaregiverPage = () => {
  const navigate = useNavigate();

  const handleLogin = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });

      if (response.data.user.userType !== 'caregiver') {
        alert('Access denied. You are not a caregiver.');
        return;
      }

      localStorage.setItem("token", response.data.token);

      navigate('/caregiver/medical-records'); // Redirect caregiver to their dashboard

    } catch (error) {
      console.error('Login failed', error);
      alert('Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Caregiver Login</h1>
        <LoginForm handleLogin={handleLogin} buttonText="Login as Caregiver" />
      </div>
    </div>
  );
};

export default LoginCaregiverPage;