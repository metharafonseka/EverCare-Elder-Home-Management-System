import { useState, useEffect } from 'react';
import { FaEdit } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const MedicalRecordsTable = () => {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [diagnosisFilter, setDiagnosisFilter] = useState('');
  const [allergyFilter, setAllergyFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMedicalRecords = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/api/medicalrecords', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to fetch medical records');

        setRecords(result);
        setFilteredRecords(result);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching medical records:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchMedicalRecords();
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

    if (diagnosisFilter) {
      filtered = filtered.filter((record) =>
        record.diagnosis
          ? String(record.diagnosis).toLowerCase().includes(diagnosisFilter.toLowerCase())
          : false
      );
    }

    if (allergyFilter) {
      filtered = filtered.filter((record) =>
        record.allergies
          ? String(record.allergies).toLowerCase().includes(allergyFilter.toLowerCase())
          : false
      );
    }

    setFilteredRecords(filtered);

    console.log({ search, diagnosisFilter, allergyFilter, filteredRecords });
  }, [search, diagnosisFilter, allergyFilter, records]);

  const handleAddNewRecord = () => {
    navigate('/medicalRecordAdd');
  };

  const handleEditRecord = (recordId) => {
    navigate(`/medicalRecordEdit/${recordId}`);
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
      <h1 className="text-2xl font-bold mb-6">Medical Records</h1>
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="flex space-x-4 mb-4">
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border p-2 rounded-lg flex-1"
          />
          <select
            value={diagnosisFilter}
            onChange={(e) => setDiagnosisFilter(e.target.value)}
            className="border p-2 rounded-lg"
          >
            <option value="">Diagnosis</option>
            <option value="Diabetes">Diabetes</option>
            <option value="Hypertension">Hypertension</option>
            <option value="Asthma">Asthma</option>
            <option value="Heart Disease">Heart Disease</option>
            <option value="Alzheimers">Alzheimers</option>
            <option value="Parkinson’s Disease">Parkinson’s Disease</option>
          </select>
          <select
            value={allergyFilter}
            onChange={(e) => setAllergyFilter(e.target.value)}
            className="border p-2 rounded-lg"
          >
            <option value="">Allergies</option>
            <option value="Penicillin">Penicillin</option>
            <option value="Peanuts">Peanuts</option>
            <option value="Pollen">Pollen</option>
            <option value="Shellfish">Shellfish</option>
            <option value="Latex">Latex</option>
          </select>
          <button onClick={handleAddNewRecord} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg">
            Add New Record
          </button>
          <button className="bg-blue-500 text-white px-4 py-2 rounded-lg">
            Generate Report
          </button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center text-gray-500 p-4">Loading medical records...</p>
          ) : error ? (
            <p className="text-center text-red-500 p-4">Error: {error}</p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-100">
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Record ID</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Resident ID</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Diagnosis</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Allergies</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Treatment Plan</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Doctor</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Past Medical History</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Additional Notes</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Date Created</th>
                  <th className="border-blue-200 p-2 text-blue-700 font-semibold text-left">Operations</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.recordId} className="hover:bg-blue-50">
                      <td className="border p-2">{record.recordId}</td>
                      <td className="border p-2">{record.residentId}</td>
                      <td className="border p-2">{formatWithLineBreaks(record.diagnosis)}</td>
                      <td className="border p-2">{formatWithLineBreaks(record.allergies)}</td>
                      <td className="border p-2">{record.treatmentPlan}</td>
                      <td className="border p-2">{record.doctor}</td>
                      <td className="border p-2">{record.pastMedicalHistory || 'N/A'}</td>
                      <td className="border p-2">{record.additionalNotes || 'N/A'}</td>
                      <td className="border p-2">
                        {new Date(record.dateCreated).toLocaleDateString()}
                      </td>
                      <td className="border p-2 text-center">
                        <div className="flex space-x-2 justify-center">
                          <button
                            onClick={() => handleEditRecord(record.recordId)}
                            className="text-blue-500 hover:text-blue-600 hover:bg-gray-100 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                          >
                            <FaEdit />
                          </button>
                        </div>
                      </td>  
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="11" className="text-center text-gray-500 p-2">
                      No Medical Records Found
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

export default MedicalRecordsTable;