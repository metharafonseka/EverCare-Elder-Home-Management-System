import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { FaStethoscope, FaUserNurse, FaNotesMedical, FaPills, FaSignOutAlt, FaBars, FaArrowRight } from 'react-icons/fa';

const CaregiverLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    navigate('/ChooseUserPage');
  };

  // Function to check if a menu item is active
  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <div
        className={`bg-white text-green-900 w-64 space-y-6 py-7 px-2 absolute inset-y-0 left-0 transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 transition duration-200 ease-in-out z-20 shadow-lg`}
      >
        {/* EverCare Logo/Name with Medical Icon */}
        <div className="flex items-center justify-center">
          <FaStethoscope className="text-green-800 mr-2" />
          <h1 className="text-2xl font-bold text-center">
            <span className="text-green-800">E</span>verCare
          </h1>
        </div>
        <nav className="space-y-2">
          {/* Resident Assignments */}
          <Link
            to="/caregiver/assignments"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/caregiver/assignments') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaUserNurse className="mr-3" /> Resident Assignments
          </Link>

          {/* Resident Medical Records */}
          <Link
            to="/caregiver/medical-records"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/caregiver/medical-records') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaNotesMedical className="mr-3" /> Medical Records
          </Link>

          {/* Resident Medications */}
          <Link
            to="/caregiver/medications"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/caregiver/medications') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaPills className="mr-3" /> Medications
          </Link>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center w-full py-2.5 px-4 bg-red-500 text-white rounded transition duration-200 hover:bg-red-600"
          >
            <FaArrowRight className="mr-3" /> Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-10 bg-gray-50">
        <button
          className="md:hidden mb-4 p-2 bg-gray-200 rounded hover:bg-gray-300"
          onClick={toggleSidebar}
        >
          {isSidebarOpen ? 'Close Sidebar' : 'Open Sidebar'}
        </button>
        <Outlet /> {/* This will render the child routes */}
      </div>
    </div>
  );
};

export default CaregiverLayout;