import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AssignCaregiverEvent = () => {
  const [caregivers, setCaregivers] = useState([]);
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState({
    caregiverId: '',
    eventId: '',
    role: '',
    date: '',
    duration: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [caregiversRes, eventsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/caregivers'),
          axios.get('http://localhost:5000/api/events')
        ]);
        setCaregivers(caregiversRes.data);
        setEvents(eventsRes.data);
      } catch (err) {
        setError('Failed to fetch data: ' + (err.response?.data?.message || err.message));
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.caregiverId || !formData.eventId || !formData.role || !formData.date || !formData.duration) {
      setError('All fields are required');
      return;
    }

    const updatedFormData = {
      ...formData,
      caregiverId: parseInt(formData.caregiverId),
      eventId: parseInt(formData.eventId)
    };

    console.log('FormData before POST:', updatedFormData);
    try {
      const response = await axios.post('http://localhost:5000/api/eventassignments/assign', updatedFormData);
      console.log('FormData after POST:', updatedFormData);
      console.log('POST response:', response.data);

      setSuccess('Caregiver assigned successfully');
      setError('');
      setFormData({ caregiverId: '', eventId: '', role: '', date: '', duration: '' });
    } catch (err) {
      console.error('POST error:', err.response?.data || err.message);
      setError('Failed to assign caregiver: ' + (err.response?.data?.message || err.message));
      setSuccess('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-md p-10 w-full max-w-4xl border border-gray-200">
        <h2 className="text-3xl font-semibold text-gray-800 text-center mb-8 border-b pb-3">
          ASSIGN CAREGIVER TO EVENT FORM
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
          <h3 className="text-xl font-medium text-gray-700 mb-4">EVENT ASSIGNMENT INFORMATION</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Caregiver *
              </label>
              <select
                value={formData.caregiverId}
                onChange={(e) => setFormData({ ...formData, caregiverId: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              >
                <option value="">Select a Caregiver</option>
                {Array.isArray(caregivers) && caregivers.map(cg => (
                  <option key={cg._id} value={cg.caregiverId}>
                    {cg.name} (ID: {cg.caregiverId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Event *
              </label>
              <select
                value={formData.eventId}
                onChange={(e) => setFormData({ ...formData, eventId: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              >
                <option value="">Select an Event</option>
                {Array.isArray(events) && events.map(e => (
                  <option key={e._id} value={e.eventId}>
                    {e.title} (ID: {e.eventId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Role *
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              >
                <option value="">Select a Role</option>
                <option value="Coordinator">Coordinator</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Assistant">Assistant</option>
                <option value="Organizer">Organizer</option>
              </select>
            </div>

            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Date *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-600 mb-2">
                Duration *
              </label>
              <input
                type="text"
                placeholder="e.g., 2 hours"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => setFormData({ caregiverId: '', eventId: '', role: '', date: '', duration: '' })}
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

export default AssignCaregiverEvent;