import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from "../components/HeaderMain";
import { UserGroupIcon, UserIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

const ChooseUserPage = () => {
  const navigate = useNavigate();

  const handleUserTypeSelect = (userType) => {
    navigate(`/${userType}Login`)
  };

  const cardStyles = "w-64 h-64 max-sm:w-44 max-sm:h-44 bg-white text-gray-800 rounded-3xl shadow-lg flex flex-col items-center justify-center gap-6 p-6 hover:bg-green-50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-in-out cursor-pointer";

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
        <h1 className="text-5xl font-bold text-gray-800 mb-12 max-sm:text-3xl text-center">
          Select Your Role
        </h1>
        <div className="flex justify-center gap-10 max-sm:gap-5 flex-wrap">
          <div onClick={() => handleUserTypeSelect('family')} className={cardStyles}>
            <UserGroupIcon className="h-16 w-16 text-green-600" />
            <span className="text-xl font-semibold text-center">Login as Family</span>
          </div>
          <div onClick={() => handleUserTypeSelect('caregiver')} className={cardStyles}>
            <UserIcon className="h-16 w-16 text-green-600" />
            <span className="text-xl font-semibold text-center">Login as Caregiver</span>
          </div>
          <div onClick={() => handleUserTypeSelect('owner')} className={cardStyles}>
            <ShieldCheckIcon className="h-16 w-16 text-green-600" />
            <span className="text-xl font-semibold text-center">Login as Owner</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChooseUserPage;