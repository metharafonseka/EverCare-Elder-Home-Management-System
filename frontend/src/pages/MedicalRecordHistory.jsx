import { useState, useEffect } from 'react';
import { FaTrash } from 'react-icons/fa';

const MedicalRecordHistoryTable = () => {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [diagnosisFilter, setDiagnosisFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    const fetchHistoryRecords = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/api/medicalrecordhistory', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Failed to fetch history records');
        }
        
        setRecords(result);
        setFilteredRecords(result);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching history records:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchHistoryRecords();
  }, []);

  useEffect(() => {
    let filtered = [...records]; 

    if (search) {
      filtered = filtered.filter((record) =>
        Object.values(record).some((value) =>
          value
            ? String(value).toLowerCase().includes(search.toLowerCase())
            : false
        )
      );
    }

    setFilteredRecords(filtered);
  }, [search, diagnosisFilter, records]);

  const handleDelete = async (historyId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this record?");
    if (!confirmDelete) return;
  
    try {
      const response = await fetch(`http://localhost:5000/api/medicalrecordhistory/${historyId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
  
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || `Failed to delete (Status: ${response.status})`);
      }
  
      const result = await response.json();
      console.log('Delete successful:', result);
  
      setRecords(records.filter(record => record.historyId !== historyId));
      setFilteredRecords(filteredRecords.filter(record => record.historyId !== historyId));
      setError(null);
      setSuccessMessage('Record successfully deleted!');
      window.scrollTo(0, 0);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Error deleting record:', error);
      setError(error.message);
    }
  };


  const formatWithLineBreaks = (value) => {
    if (Array.isArray(value)) {
      return value.length > 0 ? value.map((item, index) => (
        <div key={index}>{item}</div>
      )) : 'N/A';
    }
    return value || 'N/A';
  };

  return (
    <div className="min-h-screen bg-blue-50 p-6">
      <h1 className="text-2xl font-bold mb-6">Medical Record History</h1>
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="flex justify-start space-x-4 mb-4">
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border p-2 rounded-lg w-64"
          />
        </div>

        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 w-full text-center">
            {successMessage}
          </div>
        )}

        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center text-gray-500 p-4">Loading history records...</p>
          ) : error ? (
            <p className="text-center text-red-500 p-4">Error: {error}</p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-100">
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">History ID</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Record ID</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Resident ID</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Diagnosis</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Allergies</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Treatment Plan</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Doctor</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Past Medical History</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Additional Notes</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Date Created</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Date Updated</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Operations</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.historyId} className="hover:bg-blue-50">
                      <td className="border p-2">{record.historyId}</td>
                      <td className="border p-2">{record.recordId}</td>
                      <td className="border p-2">{record.residentId}</td>
                      <td className="border p-2">{formatWithLineBreaks(record.diagnosis)}</td>
                      <td className="border p-2">{formatWithLineBreaks(record.allergies)}</td>
                      <td className="border p-2">{record.treatmentPlan}</td>
                      <td className="border p-2">{record.doctor}</td>
                      <td className="border p-2">{formatWithLineBreaks(record.pastMedicalHistory)}</td>
                      <td className="border p-2">{formatWithLineBreaks(record.additionalNotes)}</td>
                      <td className="border p-2">
                        {new Date(record.dateCreated).toLocaleDateString()}
                      </td>
                      <td className="border p-2">
                        {record.dateUpdated ? new Date(record.dateUpdated).toLocaleDateString() : '-'}
                      </td>
                      <td className="border p-2 text-center">
                        <div className="flex space-x-2 justify-center">
                          <button
                            onClick={() => handleDelete(record.historyId)}
                            className="text-red-500 hover:text-red-600 hover:bg-gray-100 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="12" className="text-center text-gray-500 p-2">
                      No Medical Record History Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicalRecordHistoryTable;