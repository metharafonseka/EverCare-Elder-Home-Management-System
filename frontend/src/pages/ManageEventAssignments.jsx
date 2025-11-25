import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ManageEventAssignments = () => {
  const [caregivers, setCaregivers] = useState([]);
  const [events, setEvents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [roleFilter, setRoleFilter] = useState('All');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [caregiversRes, eventsRes, assignmentsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/caregivers'),
          axios.get('http://localhost:5000/api/events'),
          axios.get('http://localhost:5000/api/eventassignments'),
        ]);
        setCaregivers(caregiversRes.data);
        setEvents(eventsRes.data);
        setAssignments(assignmentsRes.data);
        setFilteredAssignments(assignmentsRes.data);
      } catch (err) {
        setError('Failed to load data: ' + (err.response?.data?.message || err.message));
      }
    };
    fetchData();
  }, []);

  const handleRoleFilterChange = (e) => {
    const selectedRole = e.target.value;
    setRoleFilter(selectedRole);
    if (selectedRole === 'All') {
      setFilteredAssignments(assignments);
    } else {
      setFilteredAssignments(assignments.filter((assignment) => assignment.role === selectedRole));
    }
  };

  const handleEdit = (assignment) => {
    setEditingId(assignment._id);
    setEditData({
      caregiverId: assignment.caregiverId,
      eventId: assignment.eventId,
      role: assignment.role,
      date: assignment.date,
      duration: assignment.duration,
    });
  };

  const handleUpdate = async () => {
    try {
      const selectedCaregiver = caregivers.find((c) => c.caregiverId === parseInt(editData.caregiverId));
      const selectedEvent = events.find((e) => e.eventId === parseInt(editData.eventId));
      if (!selectedCaregiver || !selectedEvent) {
        setError('Invalid caregiver or event selected');
        return;
      }
      const response = await axios.put(`http://localhost:5000/api/eventassignments/${editingId}`, {
        caregiverId: selectedCaregiver.caregiverId,
        eventId: selectedEvent.eventId,
        role: editData.role,
        date: editData.date,
        duration: editData.duration,
      });
      const updatedAssignment = response.data.assignment;
      setAssignments(assignments.map((a) => (a._id === editingId ? updatedAssignment : a)));
      setFilteredAssignments(filteredAssignments.map((a) => (a._id === editingId ? updatedAssignment : a)));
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
        await axios.delete(`http://localhost:5000/api/eventassignments/${id}`);
        const updatedAssignments = assignments.filter((a) => a._id !== id);
        setAssignments(updatedAssignments);
        if (roleFilter === 'All') {
          setFilteredAssignments(updatedAssignments);
        } else {
          setFilteredAssignments(updatedAssignments.filter((assignment) => assignment.role === roleFilter));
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
            <h2 className="text-3xl font-bold text-green-800">Admin Caregiver Event Assignment Dashboard</h2>
            <p className="mt-2 text-sm text-green-600">Manage and review all caregiver event assignments</p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
            <div className="flex gap-4">
              <button
                onClick={() => navigate("/assignCaregiverEvent")}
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
                Assign Caregiver Event
              </button>
            </div>
            <div className="w-full lg:w-1/3">
              <select
                value={roleFilter}
                onChange={handleRoleFilterChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="All">All Roles</option>
                <option value="Coordinator">Coordinator</option>
                <option value="Assistant">Assistant</option>
                <option value="Supervisor">Supervisor</option>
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
                    <th className="p-4 font-semibold">Caregiver ID</th>
                    <th className="p-4 font-semibold">Event ID</th>
                    <th className="p-4 font-semibold">Role</th>
                    <th className="p-4 font-semibold">Date</th>
                    <th className="p-4 font-semibold">Duration</th>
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
                            <select
                              value={editData.eventId}
                              onChange={(e) => setEditData({ ...editData, eventId: e.target.value })}
                              className="w-full border rounded p-2 text-sm"
                            >
                              <option value="">Select Event</option>
                              {events.map((event) => (
                                <option key={event._id} value={event.eventId}>
                                  {event.title} (ID: {event.eventId})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4 border border-green-200">
                            <select
                              value={editData.role}
                              onChange={(e) => setEditData({ ...editData, role: e.target.value })}
                              className="w-full border rounded p-2 text-sm"
                            >
                              <option value="">Select Role</option>
                              <option value="Coordinator">Coordinator</option>
                              <option value="Assistant">Assistant</option>
                              <option value="Supervisor">Supervisor</option>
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
                            <input
                              type="text"
                              value={editData.duration}
                              onChange={(e) => setEditData({ ...editData, duration: e.target.value })}
                              className="w-full border rounded p-2 text-sm"
                              placeholder="e.g., 2 hours"
                            />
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
                          <td className="p-4 border border-green-200">{assignment.caregiverId}</td>
                          <td className="p-4 border border-green-200">{assignment.eventId}</td>
                          <td className="p-4 border border-green-200">{assignment.role}</td>
                          <td className="p-4 border border-green-200">{assignment.date}</td>
                          <td className="p-4 border border-green-200">{assignment.duration}</td>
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

export default ManageEventAssignments;