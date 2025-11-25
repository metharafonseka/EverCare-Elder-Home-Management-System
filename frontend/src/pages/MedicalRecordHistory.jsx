import { useState, useEffect } from 'react';
import { FaTrash } from 'react-icons/fa';

const MedicalRecordHistoryTable = () => {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [diagnosisFilter, setDiagnosisFilter] = useState('');
  const [allergyFilter, setAllergyFilter] = useState('');
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [allergyOptions, setAllergyOptions] = useState([]);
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

        // Extract unique diagnoses and allergies
        const diagnoses = new Set();
        const allergies = new Set();
        result.forEach((record) => {
          if (record.diagnosis) {
            if (Array.isArray(record.diagnosis)) {
              record.diagnosis.forEach((diag) => diagnoses.add(diag));
            } else {
              diagnoses.add(record.diagnosis);
            }
          }
          if (record.allergies) {
            if (Array.isArray(record.allergies)) {
              record.allergies.forEach((allergy) => allergies.add(allergy));
            } else {
              allergies.add(record.allergies);
            }
          }
        });

        setDiagnosisOptions([...diagnoses].sort());
        setAllergyOptions([...allergies].sort());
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
      filtered = filtered.filter((record) => {
        const searchableFields = [
          record.residentId?.toString(),
          record.doctor?.toString(),
          record.diagnosis?.toString(),
          record.allergies?.toString(),
        ].filter(Boolean);

        return searchableFields.some((value) =>
          value.toLowerCase().includes(search.toLowerCase())
        );
      });
    }

    if (diagnosisFilter) {
      filtered = filtered.filter((record) =>
        record.diagnosis
          ? Array.isArray(record.diagnosis)
            ? record.diagnosis.some((diag) =>
                diag.toLowerCase().includes(diagnosisFilter.toLowerCase())
              )
            : String(record.diagnosis).toLowerCase().includes(diagnosisFilter.toLowerCase())
          : false
      );
    }

    if (allergyFilter) {
      filtered = filtered.filter((record) =>
        record.allergies
          ? Array.isArray(record.allergies)
            ? record.allergies.some((allergy) =>
                allergy.toLowerCase().includes(allergyFilter.toLowerCase())
              )
            : String(record.allergies).toLowerCase().includes(allergyFilter.toLowerCase())
          : false
      );
    }

    setFilteredRecords(filtered);
  }, [search, diagnosisFilter, allergyFilter, records]);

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

      // Update diagnosis and allergy options after deletion
      const diagnoses = new Set();
      const allergies = new Set();
      const updatedRecords = records.filter(record => record.historyId !== historyId);
      updatedRecords.forEach((record) => {
        if (record.diagnosis) {
          if (Array.isArray(record.diagnosis)) {
            record.diagnosis.forEach((diag) => diagnoses.add(diag));
          } else {
            diagnoses.add(record.diagnosis);
          }
        }
        if (record.allergies) {
          if (Array.isArray(record.allergies)) {
            record.allergies.forEach((allergy) => allergies.add(allergy));
          } else {
            allergies.add(record.allergies);
          }
        }
      });

      setDiagnosisOptions([...diagnoses].sort());
      setAllergyOptions([...allergies].sort());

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
      return value.length > 0 ? value.join(', ') : 'N/A';
    }
    return value || 'N/A';
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-green-600 text-xl font-medium animate-pulse">Loading...</div>
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-red-500 text-xl font-medium">{error}</div>
    </div>
  );

  return (
    <div className="h-full w-full max-w-6xl mx-auto bg-gray-50 flex flex-col">
      <div className="flex-1 bg-white rounded-xl shadow-lg p-6 border border-green-100">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-green-800 mt-4">Medical Record History</h2>
          <p className="mt-2 text-sm text-green-600">Review historical medical records</p>
        </div>

        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 w-full text-center">
            {successMessage}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by Resident ID / Doctor name"
              className="w-full p-3 pl-10 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 placeholder-gray-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <select
            value={diagnosisFilter}
            onChange={(e) => setDiagnosisFilter(e.target.value)}
            className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
          >
            <option value="">All Diagnoses</option>
            {diagnosisOptions.map((diagnosis, idx) => (
              <option key={idx} value={diagnosis}>
                {diagnosis}
              </option>
            ))}
          </select>
          <select
            value={allergyFilter}
            onChange={(e) => setAllergyFilter(e.target.value)}
            className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
          >
            <option value="">All Allergies</option>
            {allergyOptions.map((allergy, idx) => (
              <option key={idx} value={allergy}>
                {allergy}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto overflow-y-auto rounded-lg border border-green-100" style={{ maxHeight: '60vh' }}>
          <table className="w-full text-left min-w-[1200px]">
            <thead className="sticky top-0 bg-green-600 text-white text-xs uppercase tracking-wider">
              <tr>
                {[
                  'History ID',
                  'Record ID',
                  'Resident ID',
                  'Diagnosis',
                  'Allergies',
                  'Treatment Plan',
                  'Doctor',
                  'Past Medical History',
                  'Additional Notes',
                  'Date Created',
                  'Date Updated',
                  'Actions'
                ].map((header, idx) => (
                  <th key={idx} className="p-4 font-semibold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr key={record.historyId} className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700">
                    <td className="p-4 border border-green-200">{record.historyId}</td>
                    <td className="p-4 border border-green-200">{record.recordId}</td>
                    <td className="p-4 border border-green-200">{record.residentId}</td>
                    <td className="p-4 border border-green-200">{formatWithLineBreaks(record.diagnosis)}</td>
                    <td className="p-4 border border-green-200">{formatWithLineBreaks(record.allergies)}</td>
                    <td className="p-4 border border-green-200">{record.treatmentPlan || 'N/A'}</td>
                    <td className="p-4 border border-green-200">{record.doctor || 'N/A'}</td>
                    <td className="p-4 border border-green-200">{formatWithLineBreaks(record.pastMedicalHistory)}</td>
                    <td className="p-4 border border-green-200">{formatWithLineBreaks(record.additionalNotes)}</td>
                    <td className="p-4 border border-green-200">
                      {new Date(record.dateCreated).toLocaleDateString()}
                    </td>
                    <td className="p-4 border border-green-200">
                      {record.dateUpdated ? new Date(record.dateUpdated).toLocaleDateString() : '-'}
                    </td>
                    <td className="p-4 flex space-x-4 items-center justify-center">
                      <button
                        onClick={() => handleDelete(record.historyId)}
                        className="text-red-500 hover:text-red-600 hover:bg-green-50 focus:outline-none bg-transparent p-2 transition-colors duration-200 items-center justify-center"
                        aria-label="Delete record"
                      >
                        <FaTrash className="text-lg" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="12" className="p-6 text-center text-gray-500 text-sm">
                    No Medical Record History Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MedicalRecordHistoryTable;