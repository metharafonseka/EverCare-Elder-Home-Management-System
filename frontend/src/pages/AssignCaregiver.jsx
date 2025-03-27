import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AssignCaregiver = () => {
  const [caregivers, setCaregivers] = useState([]);
  const [residents, setResidents] = useState([]);
  const [caregiverId, setCaregiverId] = useState('');
  const [residentId, setResidentId] = useState('');
  const [shift, setShift] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch caregivers, residents, and assignments
  const fetchData = async () => {
    try {
      const [caregiversRes, residentsRes, assignmentsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/caregivers'),
        axios.get('http://localhost:5000/api/residents'),
        axios.get('http://localhost:5000/api/caregiverassignments'),
      ]);

      setCaregivers(caregiversRes.data);

      // Extract already assigned resident IDs
      const assignedResidentIds = assignmentsRes.data.map(a => a.residentId);

      // Filter out residents who are already assigned
      const availableResidents = residentsRes.data.filter(
        resident => !assignedResidentIds.includes(resident.residentId)
      );

      setResidents(availableResidents);
    } catch (err) {
      setError('Failed to load data: ' + (err.response?.data?.message || err.message));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caregiverId || !residentId || !shift || !date) {
      setError('All fields are required');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/caregiverassignments/assign', {
        caregiverId: parseInt(caregiverId),
        residentId: parseInt(residentId),
        shift,
        date: new Date(date).toISOString(),
      });

      setSuccess('Caregiver assigned successfully');
      setError('');
      setCaregiverId('');
      setResidentId('');
      setShift('');
      setDate('');

      // Refresh available residents after assignment
      fetchData();
    } catch (err) {
      setError('Failed to assign caregiver: ' + (err.response?.data?.message || err.message));
      setSuccess('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-100 via-blue-50 to-indigo-100 p-6 flex items-center justify-center">
      <div className="max-w-lg w-full mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-8 text-center tracking-tight">
          Assign a Caregiver
        </h2>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg shadow-md">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-lg shadow-md">
            {success}
          </div>
        )}

        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Caregiver Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Caregiver</label>
              <select
                value={caregiverId}
                onChange={(e) => setCaregiverId(e.target.value)}
                required
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">Select a Caregiver</option>
                {caregivers.map((caregiver) => (
                  <option key={caregiver._id} value={caregiver.caregiverId}>
                    {caregiver.name} (ID: {caregiver.caregiverId})
                  </option>
                ))}
              </select>
            </div>

            {/* Resident Dropdown (Filtered Residents Only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Resident</label>
              <select
                value={residentId}
                onChange={(e) => setResidentId(e.target.value)}
                required
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">Select a Resident</option>
                {residents.map((resident) => (
                  <option key={resident._id} value={resident.residentId}>
                    {resident.fullName} (ID: {resident.residentId})
                  </option>
                ))}
              </select>
            </div>

            {/* Shift */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Shift</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                required
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">Select Shift</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Night">Night</option>
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full p-3 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition-all"
            >
              Assign Caregiver
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AssignCaregiver;
