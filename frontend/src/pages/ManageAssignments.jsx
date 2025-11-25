import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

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
  const navigate = useNavigate();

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
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-green-800">Admin Caregiver Assignment Dashboard</h2>
            <p className="mt-2 text-sm text-green-600">Manage and review all caregiver assignments</p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
            <div className="flex gap-4">
              <button
                onClick={() => navigate("/assignCaregiver")}
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-sm font-medium flex items-center"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Assign Caregiver
              </button>
            </div>
            <div className="w-full lg:w-1/3">
              <select
                value={shiftFilter}
                onChange={handleShiftFilterChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="All">All Shifts</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Night">Night</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-lg">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-lg">
              {success}
            </div>
          )}

          {filteredAssignments.length === 0 ? (
            <div className="text-center text-gray-500 text-sm p-6">
              No assignments found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-green-100">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-green-600 text-white text-xs uppercase tracking-wider">
                    <th className="p-4 font-semibold">ID</th>
                    <th className="p-4 font-semibold">Resident ID</th>
                    <th className="p-4 font-semibold">Caregiver ID</th>
                    <th className="p-4 font-semibold">Date</th>
                    <th className="p-4 font-semibold">Shift</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssignments.map((assignment) => (
                    <tr
                      key={assignment._id}
                      className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700"
                    >
                      {editingId === assignment._id ? (
                        <>
                          <td className="p-4 border border-green-200">{assignment.id}</td>
                          <td className="p-4 border border-green-200">
                            <select
                              value={editData.residentId}
                              onChange={(e) => setEditData({ ...editData, residentId: e.target.value })}
                              className="w-full border rounded p-2 text-sm"
                            >
                              <option value="">Select Resident</option>
                              {residents.map((resident) => (
                                <option key={resident._id} value={resident.residentId}>
                                  {resident.fullName} (ID: {resident.residentId})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4 border border-green-200">
                            <select
                              value={editData.caregiverId}
                              onChange={(e) => setEditData({ ...editData, caregiverId: e.target.value })}
                              className="w-full border rounded p-2 text-sm"
                            >
                              <option value="">Select Caregiver</option>
                              {caregivers.map((caregiver) => (
                                <option key={caregiver._id} value={caregiver.caregiverId}>
                                  {caregiver.name} (ID: {caregiver.caregiverId})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="date"
                              value={editData.date}
                              onChange={(e) => setEditData({ ...editData, date: e.target.value })}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <select
                              value={editData.shift}
                              onChange={(e) => setEditData({ ...editData, shift: e.target.value })}
                              className="w-full border rounded p-2 text-sm"
                            >
                              <option value="">Select Shift</option>
                              <option value="Morning">Morning</option>
                              <option value="Afternoon">Afternoon</option>
                              <option value="Night">Night</option>
                            </select>
                          </td>
                          <td className="p-4 border border-green-200">
                            <div className="flex space-x-3">
                              <button
                                onClick={handleUpdate}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 hover:scale-105"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-gray-500 hover:bg-gray-600 hover:scale-105"
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="p-4 border border-green-200">{assignment.id}</td>
                          <td className="p-4 border border-green-200">{assignment.residentId}</td>
                          <td className="p-4 border border-green-200">{assignment.caregiverId}</td>
                          <td className="p-4 border border-green-200">{assignment.date}</td>
                          <td className="p-4 border border-green-200">{assignment.shift}</td>
                          <td className="p-4 border border-green-200">
                            <div className="flex space-x-3">
                              <button
                                onClick={() => handleEdit(assignment)}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 hover:scale-105"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(assignment._id)}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-red-500 hover:bg-red-600 hover:scale-105"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageAssignments;