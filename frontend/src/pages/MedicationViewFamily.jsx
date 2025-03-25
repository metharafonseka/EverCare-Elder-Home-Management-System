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

        const residentMedications = allMedications
          .filter((med) => med.residentId === resident.residentId)
          .map((item) => {
            const startDateTime = new Date(`${item.startDate.split('T')[0]}T${item.time || '00:00'}:00`);
            const endDateTime = new Date(`${item.endDate.split('T')[0]}T${item.time || '00:00'}:00`);
            const currentDateTime = new Date();

            let status;
            if (startDateTime > currentDateTime) {
              status = 'pending'; // Medication hasn't started yet
            } else if (endDateTime < currentDateTime) {
              status = 'completed'; // Medication has ended
            } else {
              status = (item.status || 'active').toLowerCase(); // Active if ongoing
            }

            return {
              medicationId: item.medicationId || item._id,
              medicationName: item.medication,
              dosage: item.dosage,
              startingDate: item.startDate.split('T')[0],
              endingDate: item.endDate.split('T')[0],
              time: item.time || 'N/A',
              administration: (item.administration || 'upcoming').toLowerCase(),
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
    return <p className="text-center text-blue-600 font-semibold">Loading your medications...</p>;
  if (error) return <p className="text-center text-red-600 font-semibold">Error: {error}</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-200 to-blue-300 p-6">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-5xl mx-auto">
        <h1 className="text-2xl font-extrabold mb-10 text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">
          Medications for {residentName}
        </h1>

        <div className="mb-6 flex items-center gap-6">
          <div className="w-64">
            <label className="block text-blue-600 font-semibold mb-2 text-left">Filter by Administration</label>
            <select
              value={adminFilter}
              onChange={(e) => setAdminFilter(e.target.value)}
              className="w-full p-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-left bg-blue-50"
            >
              <option value="all">All</option>
              <option value="given">Given</option>
              <option value="missed">Missed</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </div>
          <div className="w-64">
            <label className="block text-blue-600 font-semibold mb-2 text-left">Filter by Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-left bg-blue-50"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        {filteredMedications.length === 0 ? (
          <p className="text-center text-blue-500 text-lg">No medications match the current filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-100">
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Medication ID</th>
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Medication Name</th>
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Dosage</th>
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Starting Date</th>
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Ending Date</th>
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Time</th>
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Administration</th>
                  <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedications.map((item) => (
                  <tr key={item.medicationId} className="hover:bg-blue-50 text-center">
                    <td className="border border-blue-200 p-3">{item.medicationId}</td>
                    <td className="border border-blue-200 p-3">{item.medicationName}</td>
                    <td className="border border-blue-200 p-3">{item.dosage}</td>
                    <td className="border border-blue-200 p-3">{item.startingDate}</td>
                    <td className="border border-blue-200 p-3">{item.endingDate}</td>
                    <td className="border border-blue-200 p-3">{item.time}</td>
                    <td className="border border-blue-200 p-3">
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
                    <td className="border border-blue-200 p-3">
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MedicationViewFamily;