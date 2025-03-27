//frontend/src/pages/ManageAssignments.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageAssignments = () => {
  const [caregivers, setCaregivers] = useState([]);
  const [residents, setResidents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [shiftFilter, setShiftFilter] = useState('All');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [caregiversRes, residentsRes, assignmentsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/caregivers'),
          axios.get('http://localhost:5000/api/residents'),
          axios.get('http://localhost:5000/api/caregiverassignments'),
        ]);
        setCaregivers(caregiversRes.data);
        setResidents(residentsRes.data);
        setAssignments(assignmentsRes.data);
        setFilteredAssignments(assignmentsRes.data);
      } catch (err) {
        setError('Failed to load data: ' + (err.response?.data?.message || err.message));
      }
    };
    fetchData();
  }, []);

  const handleShiftFilterChange = (e) => {
    const selectedShift = e.target.value;
    setShiftFilter(selectedShift);
    if (selectedShift === 'All') {
      setFilteredAssignments(assignments);
    } else {
      setFilteredAssignments(assignments.filter((assignment) => assignment.shift === selectedShift));
    }
  };

  const handleEdit = (assignment) => {
    setEditingId(assignment._id);
    setEditData({
      caregiverId: assignment.caregiverId,
      residentId: assignment.residentId,
      shift: assignment.shift,
      date: assignment.date,
    });
  };

  const handleUpdate = async () => {
    try {
      const selectedCaregiver = caregivers.find(c => c.caregiverId === parseInt(editData.caregiverId));
      const selectedResident = residents.find(r => r.residentId === parseInt(editData.residentId));
      if (!selectedCaregiver || !selectedResident) {
        setError('Invalid caregiver or resident selected');
        return;
      }
      const isoDate = new Date(editData.date).toISOString();
      const response = await axios.put(`http://localhost:5000/api/caregiverassignments/${editingId}`, {
        caregiverId: selectedCaregiver.caregiverId,
        residentId: selectedResident.residentId,
        shift: editData.shift,
        date: isoDate,
      });
      const formattedAssignment = {
        id: response.data.assignment.assignId.toString().padStart(3, '0'),
        caregiverId: selectedCaregiver.caregiverId,
        residentId: selectedResident.residentId,
        date: new Date(response.data.assignment.date).toISOString().split('T')[0],
        shift: response.data.assignment.shift,
        _id: response.data.assignment._id,
      };
      setAssignments(assignments.map(a => (a._id === editingId ? formattedAssignment : a)));
      setFilteredAssignments(filteredAssignments.map(a => (a._id === editingId ? formattedAssignment : a)));
      setEditingId(null);
      setSuccess('Assignment updated successfully');
      setError('');
    } catch (err) {
      setError('Failed to update assignment: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        await axios.delete(`http://localhost:5000/api/caregiverassignments/${id}`);
        const updatedAssignments = assignments.filter(a => a._id !== id);
        setAssignments(updatedAssignments);
        if (shiftFilter === 'All') {
          setFilteredAssignments(updatedAssignments);
        } else {
          setFilteredAssignments(updatedAssignments.filter((assignment) => assignment.shift === shiftFilter));
        }
        setSuccess('Assignment deleted successfully');
        setError('');
      } catch (err) {
        setError('Failed to delete assignment: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-100 via-blue-50 to-indigo-100 p-6 flex items-center justify-center">
      <div className="max-w-6xl w-full mx-auto">
        {/* Title */}
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-8 text-center tracking-tight">
          Manage Caregiver Assignments
        </h2>

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg shadow-md transition-all duration-300 ease-in-out">
            <div className="flex items-center">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}
        {success && (
          <div className="fixed top-4 right-4 z-50 flex items-center bg-green-600 text-white p-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-500 ease-in-out animate-slide-in">
            <svg
              className="w-6 h-6 mr-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span className="text-sm font-medium">{success}</span>
            <button
              onClick={() => setSuccess('')}
              className="ml-4 text-white hover:text-gray-200 focus:outline-none transition-colors duration-200"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Assignments Table */}
        <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 transform transition-all duration-300 hover:shadow-2xl">
          {/* Shift Filter */}
          <div className="flex justify-start items-center mb-6">
            <div className="flex items-center space-x-3">
              <label className="text-sm font-semibold text-gray-700 tracking-wide flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-teal-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                Filter by Shift:
              </label>
              <div className="relative">
                <select
                  value={shiftFilter}
                  onChange={handleShiftFilterChange}
                  className="appearance-none w-48 bg-gray-50 border border-gray-200 text-gray-700 py-2 px-4 pr-8 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-300 hover:border-teal-400"
                >
                  <option value="All">All Shifts</option>
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Night">Night</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="max-h-[500px] overflow-y-auto rounded-lg shadow-inner bg-gray-50">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-teal-600 text-white sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      ID
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      Resident ID
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      Caregiver ID
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      Date
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Shift
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    <div className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Actions
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAssignments.map((assignment, index) => (
                  <tr
                    key={assignment._id}
                    className={`transition-all duration-300 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    } hover:bg-teal-50 hover:shadow-md animate-fade-in`}
                  >
                    {editingId === assignment._id ? (
                      <>
                        <td className="px-4 py-4 text-sm text-gray-900">{assignment.id}</td>
                        <td className="px-4 py-4">
                          <div className="relative">
                            <select
                              value={editData.residentId}
                              onChange={(e) => setEditData({ ...editData, residentId: e.target.value })}
                              className="w-full p-2 pl-8 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 appearance-none text-gray-700"
                            >
                              <option value="">Select Resident</option>
                              {residents.map((resident) => (
                                <option key={resident._id} value={resident.residentId}>
                                  {resident.fullName} (ID: {resident.residentId})
                                </option>
                              ))}
                            </select>
                            <svg
                              className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="relative">
                            <select
                              value={editData.caregiverId}
                              onChange={(e) => setEditData({ ...editData, caregiverId: e.target.value })}
                              className="w-full p-2 pl-8 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 appearance-none text-gray-700"
                            >
                              <option value="">Select Caregiver</option>
                              {caregivers.map((caregiver) => (
                                <option key={caregiver._id} value={caregiver.caregiverId}>
                                  {caregiver.name} (ID: {caregiver.caregiverId})
                                </option>
                              ))}
                            </select>
                            <svg
                              className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="relative">
                            <input
                              type="date"
                              value={editData.date}
                              onChange={(e) => setEditData({ ...editData, date: e.target.value })}
                              className="w-full p-2 pl-8 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 text-gray-700"
                            />
                            <svg
                              className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="relative">
                            <select
                              value={editData.shift}
                              onChange={(e) => setEditData({ ...editData, shift: e.target.value })}
                              className="w-full p-2 pl-8 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 appearance-none text-gray-700"
                            >
                              <option value="">Select Shift</option>
                              <option value="Morning">Morning</option>
                              <option value="Afternoon">Afternoon</option>
                              <option value="Night">Night</option>
                            </select>
                            <svg
                              className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                        </td>
                        <td className="px-4 py-4 flex gap-2">
                          <button
                            onClick={handleUpdate}
                            className="bg-teal-600 text-white px-3 py-1 rounded-lg hover:bg-teal-700 focus:ring-2 focus:ring-teal-300 transition-all duration-200 flex items-center gap-1 shadow-md hover:shadow-lg transform hover:-translate-y-1"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="bg-gray-500 text-white px-3 py-1 rounded-lg hover:bg-gray-600 focus:ring-2 focus:ring-gray-300 transition-all duration-200 flex items-center gap-1 shadow-md hover:shadow-lg transform hover:-translate-y-1"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                            Cancel
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-4 text-sm text-gray-900">{assignment.id}</td>
                        <td className="px-4 py-4 text-sm text-gray-900">{assignment.residentId}</td>
                        <td className="px-4 py-4 text-sm text-gray-900">{assignment.caregiverId}</td>
                        <td className="px-4 py-4 text-sm text-gray-900">{assignment.date}</td>
                        <td className="px-4 py-4 text-sm text-gray-900">{assignment.shift}</td>
                        <td className="px-4 py-4 flex gap-2">
                          <button
                            onClick={() => handleEdit(assignment)}
                            className="bg-teal-600 text-white px-3 py-1 rounded-lg hover:bg-teal-700 focus:ring-2 focus:ring-teal-300 transition-all duration-200 flex items-center gap-1 shadow-md hover:shadow-lg transform hover:-translate-y-1"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H8a2 2 0 01-2-2v-2.414a2 2 0 01.586-1.414l6.828-6.828z"
                              />
                            </svg>
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(assignment._id)}
                            className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-300 transition-all duration-200 flex items-center gap-1 shadow-md hover:shadow-lg transform hover:-translate-y-1"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5-4h4a1 1 0 011 1v1H9V4a1 1 0 011-1z"
                              />
                            </svg>
                            Delete
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Custom Animation Styles */}
      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in {
          animation: slideIn 0.5s ease-out forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ManageAssignments;