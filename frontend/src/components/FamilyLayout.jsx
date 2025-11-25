import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { FaUser, FaCalendarAlt, FaList, FaNotesMedical, FaPills, FaSignOutAlt, FaBars, FaArrowRight, FaHome,FaBell } from 'react-icons/fa';

const FamilyLayout = () => {
  const navigate = useNavigate();
  const location = useLocation(); // To highlight the active menu item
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
        <div className="flex items-center justify-center ">
          <FaHome className="text-green-800 text-3xl mr-3" />
          <h1 className="text-3xl font-bold tracking-tight text-center">
          <span className="text-green-800">E</span>verCare
          </h1>
        </div>
        <nav className="space-y-2">
          {/* Profile */}
          <Link
            to="/family/profile"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/family/profile') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaUser className="mr-3" /> Profile
          </Link>

          {/* Request Visit */}
          <Link
            to="/family/request-visit"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/family/request-visit') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaCalendarAlt className="mr-3" /> Request Visit
          </Link>

          {/* Visit List */}
          <Link
            to="/family/visit-list"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/family/visit-list') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaList className="mr-3" /> Visit List
          </Link>

          {/* Resident Medical Record */}
          <Link
            to="/family/resident-medical-record"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/family/resident-medical-record') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaNotesMedical className="mr-3" /> Resident Medical Record
          </Link>

          {/* Resident Medications */}
          <Link
            to="/family/resident-medications"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/family/resident-medications') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaPills className="mr-3" /> Resident Medications
          </Link>

            {/* View Events */}
          <Link
            to="/family/ViewEvents"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/family/ViewEvents') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaBell className="mr-3" /> View Events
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

export default FamilyLayout;