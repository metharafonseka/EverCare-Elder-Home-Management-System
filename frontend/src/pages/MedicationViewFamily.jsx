import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MedicationViewFamily() {
  const navigate = useNavigate();
  const [medications, setMedications] = useState([]);
  const [filteredMedications, setFilteredMedications] = useState([]);
  const [residentName, setResidentName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminFilter, setAdminFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const formatDateToLocal = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  };

  useEffect(() => {
    const fetchResidentMedications = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No token found. Please log in.');
        }

        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decodedToken = JSON.parse(jsonPayload);
        const userEmail = decodedToken.email;

        const residentsResponse = await fetch('http://localhost:5000/api/residents', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!residentsResponse.ok) {
          throw new Error('Failed to fetch residents');
        }
        const residents = await residentsResponse.json();

        const resident = residents.find((r) => r.familyContactEmail === userEmail);
        if (!resident) {
          throw new Error('No resident found for this email');
        }
        setResidentName(resident.fullName);

        const medicationsResponse = await fetch('http://localhost:5000/api/medications', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!medicationsResponse.ok) {
          throw new Error('Failed to fetch medications');
        }
        const allMedications = await medicationsResponse.json();

        const currentDateTime = new Date();
        const currentDate = currentDateTime.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });

        const residentMedications = allMedications
          .filter((med) => med.residentId === resident.residentId)
          .map((item) => {
            const startDateTime = new Date(`${item.startDate.split('T')[0]}T${item.time || '00:00'}:00`);
            const endDateTime = new Date(`${item.endDate.split('T')[0]}T${item.time || '23:59'}:59`);
            const dueTime = new Date(`${currentDate}T${item.time || '00:00'}:00`);
            const fiveMinutesAfter = new Date(dueTime.getTime() + 5 * 60 * 1000);

            let status;
            if (endDateTime < currentDateTime) {
              status = 'completed';
            } else if (startDateTime > currentDateTime) {
              status = 'pending';
            } else {
              status = 'active';
            }

            let administration = item.administration || 'upcoming';
            if (status === 'pending') {
              administration = 'upcoming';
            } else if (status === 'active' && administration === 'upcoming' && currentDateTime > fiveMinutesAfter) {
              administration = 'missed';
            }

            return {
              medicationId: item.medicationId || item._id,
              medicationName: item.medication,
              dosage: item.dosage,
              startingDate: formatDateToLocal(item.startDate),
              endingDate: formatDateToLocal(item.endDate),
              time: item.time || 'N/A',
              administration,
              status,
            };
          });

        setMedications(residentMedications);
        setFilteredMedications(residentMedications);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching medications:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchResidentMedications();
    const interval = setInterval(fetchResidentMedications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let filtered = [...medications];

    if (adminFilter !== 'all') {
      filtered = filtered.filter((med) => med.administration === adminFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((med) => med.status === statusFilter);
    }

    setFilteredMedications(filtered);
  }, [adminFilter, statusFilter, medications]);

  if (loading)
    return <p className="text-center text-green-600 font-semibold">Loading medications...</p>;
  if (error) return <p className="text-center text-red-600 font-semibold">Error: {error}</p>;

  return (
    <div className="h-full w-full bg-gray-50 flex flex-col">
      <div className="flex-1 bg-white rounded-xl shadow-lg p-6 border border-green-100">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-green-800 mt-4">Medication Schedule</h2>
          <p className="mt-2 text-sm text-green-600">Medications for {residentName}</p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
            <select
              value={adminFilter}
              onChange={(e) => setAdminFilter(e.target.value)}
              className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
            >
              <option value="all">All Administrations</option>
              <option value="given">Given</option>
              <option value="missed">Missed</option>
              <option value="upcoming">Upcoming</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-y-auto rounded-lg border border-green-100" style={{ maxHeight: '60vh' }}>
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-green-600 text-white text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4 font-semibold w-[8%]">Medication ID</th>
                <th className="p-4 font-semibold">Medication Name</th>
                <th className="p-4 font-semibold">Dosage</th>
                <th className="p-4 font-semibold">Starting Date</th>
                <th className="p-4 font-semibold w-[12%]">Ending Date</th>
                <th className="p-4 font-semibold">Time</th>
                <th className="p-4 font-semibold">Administration</th>
                <th className="p-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedications.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-6 text-center text-gray-500 text-sm">
                    No Medication Schedules Found
                  </td>
                </tr>
              ) : (
                filteredMedications.map((item) => (
                  <tr key={item.medicationId} className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700">
                    <td className="p-4 border border-green-200">{item.medicationId}</td>
                    <td className="p-4 border border-green-200">{item.medicationName}</td>
                    <td className="p-4 border border-green-200">{item.dosage}</td>
                    <td className="p-4 border border-green-200">{item.startingDate}</td>
                    <td className="p-4 border border-green-200">{item.endingDate}</td>
                    <td className="p-4 border border-green-200">{item.time}</td>
                    <td className="p-4 border border-green-200 text-center">
                      <span
                        className={`px-2 py-1 rounded ${
                          item.administration === 'given'
                            ? 'bg-green-200 text-green-800'
                            : item.administration === 'missed'
                            ? 'bg-red-200 text-red-800'
                            : item.administration === 'upcoming'
                            ? 'bg-yellow-200 text-yellow-800'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        {item.administration}
                      </span>
                    </td>
                    <td className="p-4 border border-green-200 text-center">
                      <span
                        className={`px-2 py-1 rounded ${
                          item.status === 'completed'
                            ? 'bg-purple-200 text-purple-800'
                            : item.status === 'active'
                            ? 'bg-green-200 text-green-800'
                            : item.status === 'pending'
                            ? 'bg-blue-200 text-blue-800'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MedicationViewFamily;