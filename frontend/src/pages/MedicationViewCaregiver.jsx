import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import beepSound from '../audio/beep-01a.mp3';

function MedicationViewCaregiver() {
  const navigate = useNavigate();
  const [medications, setMedications] = useState([]);
  const [filteredMedications, setFilteredMedications] = useState([]);
  const [caregiverId, setCaregiverId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('active');
  const [reminders, setReminders] = useState([]);
  const [dismissedReminders, setDismissedReminders] = useState(new Set());

  const [audio] = useState(new Audio(beepSound));

  const formatDateToLocal = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  };

  const fetchCaregiverMedications = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found. Please log in.');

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

      const caregiverResponse = await fetch(
        `http://localhost:5000/api/caregiver?email=${encodeURIComponent(userEmail)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!caregiverResponse.ok) throw new Error('Failed to fetch caregiver');
      const caregiver = await caregiverResponse.json();
      setCaregiverId(caregiver.caregiverId);

      const medicationsResponse = await fetch(
        `http://localhost:5000/api/caregiver/${caregiver.caregiverId}/medications`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!medicationsResponse.ok) throw new Error('Failed to fetch medications');
      const allMedications = await medicationsResponse.json();

      const currentDateTime = new Date();
      const currentDate = currentDateTime.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });

      const formattedMedications = allMedications.map((item) => {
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

        const administration = item.administration === 'given';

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
          residentName: item.residentName,
          dueTime,
          fiveMinutesAfter,
        };
      });

      return formattedMedications;
    } catch (error) {
      console.error('Error fetching medications:', error);
      setError(error.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const updateMedicationsAndReminders = async () => {
      const formattedMedications = await fetchCaregiverMedications();
      setMedications(formattedMedications);
      setFilteredMedications(formattedMedications);

      const currentDateTime = new Date();
      const timeNow = currentDateTime.toTimeString().slice(0, 5);
      const dueMedications = formattedMedications.filter(
        (item) =>
          !item.administration &&
          item.time === timeNow &&
          item.status === 'active' &&
          !dismissedReminders.has(item.medicationId)
      );

      if (dueMedications.length > 0) {
        const newReminders = dueMedications.map((item) => ({
          residentId: item.residentId,
          medicationName: item.medicationName,
          dosage: item.dosage,
          medicationId: item.medicationId,
          time: item.time,
        }));
        setReminders(newReminders);
        playAlarm();
      } else if (reminders.length > 0) {
        setReminders([]);
        stopAlarm();
      }
    };

    updateMedicationsAndReminders();
    const interval = setInterval(updateMedicationsAndReminders, 30000);

    return () => clearInterval(interval);
  }, [dismissedReminders]);

  useEffect(() => {
    let filtered = [...medications];
    if (statusFilter !== 'all') filtered = filtered.filter((med) => med.status === statusFilter);
    setFilteredMedications(filtered);
  }, [statusFilter, medications]);

  const playAlarm = () => {
    console.log('Attempting to play alarm');
    audio.pause();
    audio.currentTime = 0;
    audio.loop = true;
    audio.play().catch((err) => console.error('Audio play failed:', err));
  };

  const stopAlarm = () => {
    console.log('Stopping alarm');
    audio.pause();
    audio.currentTime = 0;
    audio.loop = false;
  };

  const updateAdministrationInBackend = async (medicationId, isChecked) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');
      const administrationStatus = isChecked ? 'given' : 'missed';

      const response = await fetch(`http://localhost:5000/api/medications/${medicationId}/administration`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ administration: administrationStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Unknown error');
      }

      const updatedMedication = await response.json();

      setMedications((prev) =>
        prev.map((med) =>
          med.medicationId === medicationId
            ? { ...med, administration: updatedMedication.record.administration === 'given' }
            : med
        )
      );
      setFilteredMedications((prev) =>
        prev.map((med) =>
          med.medicationId === medicationId
            ? { ...med, administration: updatedMedication.record.administration === 'given' }
            : med
        )
      );
    } catch (error) {
      console.error('Error updating administration:', error.message);
      setError(`Failed to update administration: ${error.message}`);
    }
  };

  const handleAdministrationChange = (medicationId, isChecked) => {
    updateAdministrationInBackend(medicationId, isChecked);
    setDismissedReminders((prev) => {
      const newSet = new Set(prev);
      newSet.add(medicationId);
      return newSet;
    });
    stopAlarm();
  };

  const closeReminder = () => {
    stopAlarm();
    setReminders((currentReminders) => {
      const newDismissed = new Set(dismissedReminders);
      currentReminders.forEach((reminder) => newDismissed.add(reminder.medicationId));
      setDismissedReminders(newDismissed);
      return [];
    });
  };

  const isCheckboxEnabled = (med) => {
    const now = new Date();
    const buffer = 1000;
    const isWithinWindow = now >= med.dueTime && now <= new Date(med.fiveMinutesAfter.getTime() + buffer);
    const isActive = med.status === 'active';
    console.log(`Medication ${med.medicationId}: now=${now}, dueTime=${med.dueTime}, fiveMinutesAfter=${med.fiveMinutesAfter}, enabled=${isWithinWindow && isActive}`);
    return isWithinWindow && isActive;
  };

  if (loading) return <p className="text-center text-green-600 font-semibold">Loading medications...</p>;
  if (error) return <p className="text-center text-red-600 font-semibold">Error: {error}</p>;

  return (
    <div className="h-full w-full bg-gray-50 flex flex-col">
      <div className="flex-1 bg-white rounded-xl shadow-lg p-6 border border-green-100">
        {reminders.length > 0 && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg text-center max-w-xl w-full">
              <h2 className="text-2xl font-bold text-red-600 mb-4">
                Reminder - {reminders[0].time}
              </h2>
              <div className="mb-4">
                <div className="grid grid-cols-3 gap-4 font-semibold text-gray-700">
                  <p>ResidentId</p>
                  <p>Medication Name</p>
                  <p>Dosage</p>
                </div>
                {reminders.map((reminder, index) => (
                  <div key={index} className="grid grid-cols-3 gap-2 text-gray-800">
                    <p>{reminder.residentId}</p>
                    <p>{reminder.medicationName}</p>
                    <p>{reminder.dosage}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={closeReminder}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-3xl font-bold text-green-800 mt-4">Medication Schedule</h2>
          <p className="mt-2 text-sm text-green-600">Review and administer medications</p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
            >
              <option value="all">All Status</option>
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
                <th className="p-4 font-semibold">Resident ID</th>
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
                  <td colSpan="9" className="p-6 text-center text-gray-500 text-sm">
                    No Medication Schedules Found
                  </td>
                </tr>
              ) : (
                filteredMedications.map((item) => (
                  <tr key={item.medicationId} className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700">
                    <td className="p-4 border border-green-200">{item.medicationId}</td>
                    <td className="p-4 border border-green-200">{item.residentId}</td>
                    <td className="p-4 border border-green-200">{item.medicationName}</td>
                    <td className="p-4 border border-green-200">{item.dosage}</td>
                    <td className="p-4 border border-green-200">{item.startingDate}</td>
                    <td className="p-4 border border-green-200">{item.endingDate}</td>
                    <td className="p-4 border border-green-200">{item.time}</td>
                    <td className="p-4 border border-green-200 text-center">
                      <input
                        type="checkbox"
                        checked={item.administration}
                        onChange={(e) => handleAdministrationChange(item.medicationId, e.target.checked)}
                        disabled={!isCheckboxEnabled(item)}
                        className="mr-1 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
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

export default MedicationViewCaregiver;