import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { FaTachometerAlt, FaHome, FaUsers, FaUserNurse, FaNotesMedical, FaHandHoldingHeart, FaCalendarAlt, FaUserFriends, FaSignOutAlt, FaBars, FaArrowRight, FaStethoscope } from 'react-icons/fa';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation(); // To highlight the active menu item
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [menuState, setMenuState] = useState({
    residents: false,
    caregivers: false,
    medicals: false,
    contributions: false,
    events: false,
    visitors: false,
  });

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleMenu = (menu) => {
    setMenuState((prevState) => ({
      ...prevState,
      [menu]: !prevState[menu],
    }));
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
          {/* Dashboard */}
          <Link
            to="/admin/dashboard"
            className={`flex items-center py-2.5 px-4 rounded transition duration-200 ${
              isActive('/admin/dashboard') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
            }`}
          >
            <FaTachometerAlt className="mr-3" /> Dashboard
          </Link>


          {/* Residents Section */}
          <div>
            <button
              onClick={() => toggleMenu('residents')}
              className="flex items-center w-full py-2.5 px-4 rounded transition duration-200 hover:bg-gray-50 focus:outline-none bg-transparent border-none text-black"
            >
              <FaUsers className="mr-3" /> Residents
              <FaBars className={`ml-auto transform ${menuState.residents ? 'rotate-90' : ''} transition-transform`} />
            </button>
            <div className={`${menuState.residents ? 'block' : 'hidden'} pl-8 space-y-1`}>
              <Link
                to="/admin/addResident"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/addResident') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Add Resident
              </Link>
              <Link
                to="/admin/resident-list"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/resident-list') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Resident List
              </Link>
            </div>
          </div>

          {/* Caregivers Section */}
          <div>
            <button
              onClick={() => toggleMenu('caregivers')}
              className="flex items-center w-full py-2.5 px-4 rounded transition duration-200 hover:bg-gray-50 focus:outline-none bg-transparent border-none text-black"
            >
              <FaUserNurse className="mr-3" /> Caregivers
              <FaBars className={`ml-auto transform ${menuState.caregivers ? 'rotate-90' : ''} transition-transform`} />
            </button>
            <div className={`${menuState.caregivers ? 'block' : 'hidden'} pl-8 space-y-1`}>
              <Link
                to="/admin/add-caregiver"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/add-caregiver') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Add Caregiver
              </Link>
              <Link
                to="/admin/caregiver-list"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/caregiver-list') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Caregiver List
              </Link>
              <Link
                to="/admin/assign-caregiver"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/assign-caregiver') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Assign Caregivers
              </Link>
              <Link
                to="/admin/manage-assignments"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/manage-assignments') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Manage Assignments
              </Link>
              <Link
                to="/admin/assignCaregiverEvent"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/manage-assignments') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Assign Events
              </Link>
              <Link
                to="/admin/ManageEventAssignments"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/manage-assignments') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Manage Event Assignments
              </Link>
            </div>
          </div>

          {/* Medicals Section */}
          <div>
            <button
              onClick={() => toggleMenu('medicals')}
              className="flex items-center w-full py-2.5 px-4 rounded transition duration-200 hover:bg-gray-50 focus:outline-none bg-transparent border-none text-black"
            >
              <FaNotesMedical className="mr-3" /> Medicals
              <FaBars className={`ml-auto transform ${menuState.medicals ? 'rotate-90' : ''} transition-transform`} />
            </button>
            <div className={`${menuState.medicals ? 'block' : 'hidden'} pl-8 space-y-1`}>
              <Link
                to="/admin/medical-records"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/medical-records') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Medical Records
              </Link>
              <Link
                to="/admin/medical-record-history"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/medical-history') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Medical Record History
              </Link>
              <Link
                to="/admin/medications"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/medications') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Medications
              </Link>

            </div>
          </div>

          {/* Contributions Section */}
          <div>
            <button
              onClick={() => toggleMenu('contributions')}
              className="flex items-center w-full py-2.5 px-4 rounded transition duration-200 hover:bg-gray-50 focus:outline-none bg-transparent border-none text-black"
            >
              <FaHandHoldingHeart className="mr-3" /> Contributions
              <FaBars className={`ml-auto transform ${menuState.contributions ? 'rotate-90' : ''} transition-transform`} />
            </button>
            <div className={`${menuState.contributions ? 'block' : 'hidden'} pl-8 space-y-1`}>
              <Link
                to="/admin/non-financial-contributions"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/non-financial-contributions') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Non-Financial Contributions
              </Link>
            </div>
          </div>

          {/* Events Section */}
          <div>
            <button
              onClick={() => toggleMenu('events')}
              className="flex items-center w-full py-2.5 px-4 rounded transition duration-200 hover:bg-gray-50 focus:outline-none bg-transparent border-none text-black"
            >
              <FaCalendarAlt className="mr-3" /> Events
              <FaBars className={`ml-auto transform ${menuState.events ? 'rotate-90' : ''} transition-transform`} />
            </button>
            <div className={`${menuState.events ? 'block' : 'hidden'} pl-8 space-y-1`}>
          
              <Link
                to="/admin/manage-events"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/manage-events') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Manage Events
              </Link>
            </div>
          </div>

          {/* Visitors Section */}
          <div>
            <button
              onClick={() => toggleMenu('visitors')}
              className="flex items-center w-full py-2.5 px-4 rounded transition duration-200 hover:bg-gray-50 focus:outline-none bg-transparent border-none text-black"
            >
              <FaUserFriends className="mr-3" /> Visitors
              <FaBars className={`ml-auto transform ${menuState.visitors ? 'rotate-90' : ''} transition-transform`} />
            </button>
            <div className={`${menuState.visitors ? 'block' : 'hidden'} pl-8 space-y-1`}>
              <Link
                to="/admin/visit-requests"
                className={`block py-1 px-4 text-sm ${
                  isActive('/admin/visit-requests') ? 'bg-gray-100 text-green-800' : 'hover:bg-gray-50'
                } rounded`}
              >
                Visit Requests
              </Link>
            </div>
          </div>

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

export default AdminLayout;