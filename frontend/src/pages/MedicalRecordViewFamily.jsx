import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MedicalRecordsViewFamily() {
  const navigate = useNavigate();
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [residentName, setResidentName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResidentMedicalRecords = async () => {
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

        console.log('Full Decoded Token:', decodedToken);
        console.log('User Email from Token:', userEmail);

        const residentsResponse = await fetch('http://localhost:5000/api/residents', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!residentsResponse.ok) {
          const errorText = await residentsResponse.text();
          throw new Error(`Failed to fetch residents: ${residentsResponse.status} - ${errorText}`);
        }
        const residents = await residentsResponse.json();

        console.log('Raw Residents Response:', JSON.stringify(residents, null, 2));

        const normalizedUserEmail = userEmail.trim().toLowerCase();
        const resident = residents.find((r) => {
          const residentEmail = r.familyContactEmail ? r.familyContactEmail.trim().toLowerCase() : '';
          console.log(`Comparing: "${residentEmail}" === "${normalizedUserEmail}"`);
          return residentEmail === normalizedUserEmail;
        });

        if (!resident) {
          console.error('No resident matched with email:', normalizedUserEmail);
          console.log('Available resident emails:', residents.map(r => r.familyContactEmail || 'undefined'));
          throw new Error('No resident found for this email. Please ensure your account is linked to a resident profile.');
        }

        console.log('Found Resident:', resident);
        setResidentName(resident.fullName);

        const recordsResponse = await fetch('http://localhost:5000/api/medicalrecords', {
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
        const allRecords = await recordsResponse.json();

        console.log('All Medical Records:', allRecords);

        const residentRecords = allRecords.filter(
          (record) => record.residentId === resident.residentId
        );
        console.log('Filtered Resident Records:', residentRecords);

        setMedicalRecords(residentRecords);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching medical records:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchResidentMedicalRecords();
  }, []);

  const handleBack = () => {
    navigate('/familyDashboard');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const formatWithLineBreaks = (value) => {
    if (Array.isArray(value)) {
      return value.length > 0 ? value.map((item, index) => (
        <div key={index} className="text-gray-700">{item}</div>
      )) : 'N/A';
    }
    return value || 'N/A';
  };

  if (loading) return <p className="text-center text-green-700 font-medium">Loading medical records...</p>;
  if (error) return <p className="text-center text-red-600 font-medium">Error: {error}</p>;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-4xl">
        <h2 className="text-2xl font-semibold mb-8 text-center text-green-800">
          Medical Record for {residentName}
        </h2>

        {medicalRecords.length === 0 ? (
          <p className="text-center text-gray-600 text-lg">No medical records found for this resident.</p>
        ) : (
          <div className="space-y-6">
            {medicalRecords.map((record) => (
              <div
                key={record.recordId}
                className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gradient-to-r from-green-50 to-green-100 hover:shadow-md transition-shadow"
              >
                <h3 className="text-lg font-bold mb-4 text-green-700">Record ID: {record.recordId}</h3>
                <div className="text-gray-700 mb-3">
                  <div><strong className="text-gray-600">Date Created:</strong></div>
                  <div className="ml-4">{formatDate(record.dateCreated)}</div>
                </div>
                <div className="text-gray-700 mb-3">
                  <div><strong className="text-gray-600">Diagnosis:</strong></div>
                  <div className="ml-4">{formatWithLineBreaks(record.diagnosis)}</div>
                </div>
                <div className="text-gray-700 mb-3">
                  <div><strong className="text-gray-600">Allergies:</strong></div>
                  <div className="ml-4">{formatWithLineBreaks(record.allergies)}</div>
                </div>
                <div className="text-gray-700 mb-3">
                  <div><strong className="text-gray-600">Treatment Plan:</strong></div>
                  <div className="ml-4">{record.treatmentPlan || 'N/A'}</div>
                </div>
                <div className="text-gray-700 mb-3">
                  <div><strong className="text-gray-600">Doctor:</strong></div>
                  <div className="ml-4">{record.doctor || 'N/A'}</div>
                </div>
                <div className="text-gray-700 mb-3">
                  <div><strong className="text-gray-600">Past Medical History:</strong></div>
                  <div className="ml-4">{record.pastMedicalHistory || 'N/A'}</div>
                </div>
                <div className="text-gray-700 mb-3">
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

export default MedicalRecordsViewFamily;