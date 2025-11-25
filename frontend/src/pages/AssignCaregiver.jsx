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
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-md p-10 w-full max-w-4xl border border-gray-200">
        <h2 className="text-3xl font-semibold text-gray-800 text-center mb-8 border-b pb-3">
          ASSIGN CAREGIVER FORM
        </h2>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded">
            {success}
          </div>
        )}

        <div className="mb-8">
          <h3 className="text-xl font-medium text-gray-700 mb-4">ASSIGNMENT INFORMATION</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Caregiver *
              </label>
              <select
                value={caregiverId}
                onChange={(e) => setCaregiverId(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              >
                <option value="">Select a Caregiver</option>
                {caregivers.map((caregiver) => (
                  <option key={caregiver._id} value={caregiver.caregiverId}>
                    {caregiver.name} (ID: {caregiver.caregiverId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Resident *
              </label>
              <select
                value={residentId}
                onChange={(e) => setResidentId(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              >
                <option value="">Select a Resident</option>
                {residents.map((resident) => (
                  <option key={resident._id} value={resident.residentId}>
                    {resident.fullName} (ID: {resident.residentId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Shift *
              </label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              >
                <option value="">Select Shift</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Night">Night</option>
              </select>
            </div>

            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => {
              setCaregiverId('');
              setResidentId('');
              setShift('');
              setDate('');
            }}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 text-base"
          >
            CANCEL
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
          >
            ASSIGN CAREGIVER
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignCaregiver;