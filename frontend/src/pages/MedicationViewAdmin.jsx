import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

function MedicationViewAdmin() {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [administrationFilter, setAdministrationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [notification, setNotification] = useState({ message: '', visible: false });
  const navigate = useNavigate();

  const formatDateToLocal = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  };

  useEffect(() => {
    const fetchMedications = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/medications');
        const medications = await response.json();

        const currentDateTime = new Date();

        const formattedData = medications.map((item) => {
          const startDateTime = new Date(`${item.startDate.split('T')[0]}T${item.time || '00:00'}:00`);
          const endDateTime = new Date(`${item.endDate.split('T')[0]}T${item.time || '23:59'}:59`);
          const dueTime = new Date(`${currentDateTime.toISOString().split('T')[0]}T${item.time || '00:00'}:00`);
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
            residentId: item.residentId,
            medicationName: item.medication,
            dosage: item.dosage,
            startingDate: formatDateToLocal(item.startDate),
            endingDate: formatDateToLocal(item.endDate),
            time: item.time || 'N/A',
            administration,
            status,
          };
        });

        setData(formattedData);
      } catch (error) {
        console.error('Error fetching medications:', error);
      }
    };

    fetchMedications();
    const interval = setInterval(() => {
      fetchMedications();
      const now = new Date();
      if (now.getHours() === 0 && now.getMinutes() === 0) {
        fetchMedications();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const uniqueAdministrations = [...new Set(data.map(item => item.administration))];
  const uniqueStatuses = [...new Set(data.map(item => item.status))];

  const filteredData = data.filter(item => {
    const matchesSearch = item.medicationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.residentId.toString().includes(searchTerm.toLowerCase());
    const matchesAdministration = administrationFilter ? item.administration === administrationFilter : true;
    const matchesStatus = statusFilter ? item.status === statusFilter : true;
    return matchesSearch && matchesAdministration && matchesStatus;
  });

  const handleDelete = async (medicationId) => {
    const item = data.find(item => item.medicationId === medicationId);
    
    if (item.status === "active") {
      setNotification({ 
        message: "Active medications cannot be deleted!", 
        visible: true 
      });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
      return;
    }

    if (!window.confirm('Are you sure you want to delete this medication schedule?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/medications/${medicationId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete medication');
      setData(data.filter(item => item.medicationId !== medicationId));
      setNotification({ 
        message: 'Medication schedule deleted successfully!', 
        visible: true 
      });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
    } catch (error) {
      console.error('Error deleting medication:', error);
      setNotification({ 
        message: 'Failed to delete medication!', 
        visible: true 
      });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
    }
  };

  const handleEdit = (medicationId) => {
    const item = data.find(item => item.medicationId === medicationId);
    if (item.status === "completed") {
      setNotification({ message: "Medications with 'completed' status cannot be edited!", visible: true });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
      return;
    }
    
    if (item.administration !== "upcoming") {
      setNotification({ message: "Only medications with 'upcoming' administration can be edited!", visible: true });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
      return;
    }
    navigate(`/medicationEdit/${medicationId}`);
  };

  const handleAddMedication = () => {
    navigate('/medicationAdd');
  };

  return (
    <div className="min-h-screen bg-blue-50 p-6">
      <h1 className="text-2xl font-bold mb-6">Medication Schedule</h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4 flex justify-between items-center">
          <div className="flex space-x-4">
            <input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border p-2 rounded"
            />
            <select
              value={administrationFilter}
              onChange={(e) => setAdministrationFilter(e.target.value)}
              className="border p-2 rounded  text-gray-900"
            >
              <option value="">All Administrations</option>
              {uniqueAdministrations.map((admin, index) => (
                <option key={index} value={admin}>{admin}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border p-2 rounded  text-gray-900"
            >
              <option value="">All Statuses</option>
              {uniqueStatuses.map((status, index) => (
                <option key={index} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={handleAddMedication} 
            className="bg-green-500 text-white px-4 py-2 rounded-lg"
          >
            Add Medication
          </button>
        </div>

        {notification.visible && (
          <div
            className={`p-3 mb-4 rounded-lg text-center ${
              notification.message.includes('successfully')
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {notification.message}
          </div>
        )}

        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-100">
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Medication ID</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Resident ID</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Medication Name</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Dosage</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Starting Date</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Ending Date</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Time</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Administration</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Status</th>
              <th className="border border-blue-200 p-3 text-blue-700 font-semibold">Operations</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item) => (
              <tr key={item.medicationId} className="hover:bg-blue-50 text-center">
                <td className="border p-2">{item.medicationId}</td>
                <td className="border p-2">{item.residentId}</td>
                <td className="border p-2">{item.medicationName}</td>
                <td className="border p-2">{item.dosage}</td>
                <td className="border p-2">{item.startingDate}</td>
                <td className="border p-2">{item.endingDate}</td>
                <td className="border p-2">{item.time}</td>
                <td className="border p-2 text-center">
                  <span
                    className={`px-2 py-1 rounded ${
                      item.administration === 'given' ? 'bg-green-200 text-green-800' :
                      item.administration === 'missed' ? 'bg-red-200 text-red-800' :
                      item.administration === 'upcoming' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {item.administration || 'N/A'}
                  </span>
                </td>
                <td className="border p-2 text-center">
                  <span
                    className={`px-2 py-1 rounded ${
                      item.status === 'completed' ? 'bg-purple-200 text-purple-800' :
                      item.status === 'active' ? 'bg-green-200 text-green-800' :
                      item.status === 'pending' ? 'bg-blue-200 text-blue-800' :
                      'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="border p-2 text-center">
                  <div className="flex space-x-2 justify-center">
                    <button
                      onClick={() => handleEdit(item.medicationId)}
                      className="text-blue-500 hover:text-blue-600 hover:bg-gray-100 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                      aria-label={`Edit medication ${item.medicationId}`}
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(item.medicationId)}
                      className="text-red-500 hover:text-red-600 hover:bg-gray-100 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                      aria-label={`Delete medication ${item.medicationId}`}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MedicationViewAdmin;