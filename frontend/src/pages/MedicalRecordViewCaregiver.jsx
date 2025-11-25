import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MedicalRecordsViewCaregiver() {
  const navigate = useNavigate();
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [caregiverId, setCaregiverId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCaregiverMedicalRecords = async () => {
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

        if (!userEmail) {
          throw new Error('No email found in token');
        }

        console.log('User Email from Token:', userEmail);

        const caregiverResponse = await fetch(`http://localhost:5000/api/caregiver?email=${encodeURIComponent(userEmail)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!caregiverResponse.ok) {
          const errorText = await caregiverResponse.text();
          throw new Error(`Failed to fetch caregiver: ${caregiverResponse.status} - ${errorText}`);
        }
        const caregiver = await caregiverResponse.json();
        setCaregiverId(caregiver.caregiverId);

        console.log('Caregiver:', caregiver);

        const recordsResponse = await fetch(`http://localhost:5000/api/caregiver/${caregiver.caregiverId}/medicalrecords`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!recordsResponse.ok) {
          const errorText = await recordsResponse.text();
          throw new Error(`Failed to fetch medical records: ${recordsResponse.status} - ${errorText}`);
        }
        const records = await recordsResponse.json();

        console.log('Assigned Resident Medical Records:', records);
        setMedicalRecords(records);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching caregiver medical records:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchCaregiverMedicalRecords();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const formatWithLineBreaks = (value) => {
    if (Array.isArray(value)) {
      return value.length > 0 ? value.map((item, index) => (
        <div key={index} className="text-gray-800">{item}</div>
      )) : 'N/A';
    }
    return value || 'N/A';
  };

  if (loading) return <p className="text-center text-blue-600 font-semibold">Loading your records...</p>;
  if (error) return <p className="text-center text-red-600 font-semibold">Error: {error}</p>;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-4xl">
        <h2 className="text-2xl font-semibold mb-8 text-center text-green-800">
          Medical Records
        </h2>

        {medicalRecords.length === 0 ? (
          <p className="text-center text-gray-500 text-lg">No medical records found for assigned residents.</p>
        ) : (
          <div className="space-y-8">
            {medicalRecords.map((record) => (
              <div
                key={record.recordId}
                className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gradient-to-r from-green-50 to-green-100 hover:shadow-md transition-shadow"
              >
                <h3 className="text-lg font-semibold mb-3 text-green-700">
                  Resident ID: {record.residentId} 
                  <br />
                   Record ID: {record.recordId}
                </h3>
                <div className="text-gray-800 mb-3">
                  <div><strong className="text-gray-600">Date Created:</strong></div>
                  <div className="ml-4">{formatDate(record.dateCreated)}</div>
                </div>
                <div className="text-gray-800 mb-3">
                  <div><strong className="text-gray-600">Diagnosis:</strong></div>
                  <div className="ml-4">{formatWithLineBreaks(record.diagnosis)}</div>
                </div>
                <div className="text-gray-800 mb-3">
                  <div><strong className="text-gray-600">Allergies:</strong></div>
                  <div className="ml-4">{formatWithLineBreaks(record.allergies)}</div>
                </div>
                <div className="text-gray-800 mb-3">
                  <div><strong className="text-gray-600">Treatment Plan:</strong></div>
                  <div className="ml-4">{record.treatmentPlan || 'N/A'}</div>
                </div>
                <div className="text-gray-800 mb-3">
                  <div><strong className="text-gray-600">Doctor:</strong></div>
                  <div className="ml-4">{record.doctor || 'N/A'}</div>
                </div>
                <div className="text-gray-800 mb-3">
                  <div><strong className="text-gray-600">Past Medical History:</strong></div>
                  <div className="ml-4">{record.pastMedicalHistory || 'N/A'}</div>
                </div>
                <div className="text-gray-800 mb-3">
                  <div><strong className="text-gray-600">Additional Notes:</strong></div>
                  <div className="ml-4">{record.additionalNotes || 'N/A'}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MedicalRecordsViewCaregiver;