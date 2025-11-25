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
      
      navigate('/caregiver/medical-records');
    } catch (error) {
      console.error('Login failed', error);
      alert('Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 via-gray-50 to-emerald-100">
      <div className="text-center px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 sm:text-5xl">
          Caregiver Login
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Log in to stay connected
        </p>
        <LoginForm handleLogin={handleLogin} buttonText="Login as Caregiver" />
      </div>
    </div>
  );
};

export default LoginCaregiverPage;