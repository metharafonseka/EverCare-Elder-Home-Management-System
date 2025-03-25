import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function MedicalRecordEdit() {
  const { recordId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    residentId: '',
    diagnosis: [],
    allergies: [],
    treatmentPlan: '',
    doctor: '',
    pastMedicalHistory: '',
    additionalNotes: '',
  });
  const [initialData, setInitialData] = useState(null);
  const [residents, setResidents] = useState([]);
  const [customDiagnosis, setCustomDiagnosis] = useState('');
  const [customAllergy, setCustomAllergy] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const residentsResponse = await fetch('http://localhost:5000/api/residents', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        const residentsResult = await residentsResponse.json();
        if (!residentsResponse.ok) throw new Error(residentsResult.error || 'Failed to fetch residents');
        setResidents(residentsResult);

        const recordResponse = await fetch(`http://localhost:5000/api/medicalrecords`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        const records = await recordResponse.json();
        if (!recordResponse.ok) throw new Error(records.error || 'Failed to fetch record');

        const record = records.find(r => r.recordId === parseInt(recordId));
        if (!record) throw new Error('Record not found');

        const recordData = {
          residentId: record.residentId.toString(),
          diagnosis: Array.isArray(record.diagnosis) ? record.diagnosis : (record.diagnosis ? record.diagnosis.split(', ') : []),
          allergies: Array.isArray(record.allergies) ? record.allergies : (record.allergies ? record.allergies.split(', ') : []),
          treatmentPlan: record.treatmentPlan || '',
          doctor: record.doctor || '',
          pastMedicalHistory: record.pastMedicalHistory || '',
          additionalNotes: record.additionalNotes || '',
        };

        setFormData(recordData);
        setInitialData(recordData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchData();
  }, [recordId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMultiSelectChange = (e, fieldName) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setFormData((prev) => ({ ...prev, [fieldName]: selectedOptions }));
  };

  const addCustomDiagnosis = () => {
    if (customDiagnosis.trim() && !formData.diagnosis.includes(customDiagnosis.trim())) {
      setFormData((prev) => ({
        ...prev,
        diagnosis: [...prev.diagnosis, customDiagnosis.trim()],
      }));
      setCustomDiagnosis('');
    }
  };

  const addCustomAllergy = () => {
    if (customAllergy.trim() && !formData.allergies.includes(customAllergy.trim())) {
      setFormData((prev) => ({
        ...prev,
        allergies: [...prev.allergies, customAllergy.trim()],
      }));
      setCustomAllergy('');
    }
  };

  const resetForm = () => {
    if (initialData) {
      setFormData(initialData);
      setCustomDiagnosis('');
      setCustomAllergy('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.residentId || !formData.treatmentPlan || !formData.doctor) {
      alert('Please fill in all required fields: Resident ID, Treatment Plan, and Doctor');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/medicalrecords/${recordId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to update record');

      setSuccessMessage("Medical record updated successfully!");
      window.scrollTo(0, 0);

      setTimeout(() => {
        setSuccessMessage("");
        navigate('/medicalRecordViewAdmin');
      }, 2000);
    } catch (error) {
      console.error('Error updating medical record:', error);
      alert(`Failed to update medical record: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
      {successMessage && (
        <div className="bg-green-200 text-green-700 text-center py-3 rounded-md mb-6">
          {successMessage}
        </div>
      )}
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-md p-8">
      
        <h2 className="text-3xl font-semibold text-gray-800 mb-8 text-center">Edit Medical Record</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 mb-1">
              Resident ID <span className="text-red-500">*</span>
            </label>
            {loading ? (
              <p className="text-gray-500">Loading residents...</p>
            ) : error ? (
              <p className="text-red-500">Error: {error}</p>
            ) : (
              <select
                name="residentId"
                value={formData.residentId}
                onChange={handleChange}
                required
                disabled
                className="w-full p-2 border border-gray-300 bg-gray-50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="" disabled>Select a resident</option>
                {residents.map((resident) => (
                  <option key={resident.residentId} value={resident.residentId}>
                    ID: {resident.residentId} ({resident.fullName})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 mb-1">
              Diagnosis (Select or Type Custom)
            </label>
            <div className="flex space-x-2">
              <select
                multiple
                name="diagnosis"
                value={formData.diagnosis}
                onChange={(e) => handleMultiSelectChange(e, 'diagnosis')}
                className="w-2/3 p-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                size="3"
              >
                <option value="Diabetes">Diabetes</option>
                <option value="Hypertension">Hypertension</option>
                <option value="Asthma">Asthma</option>
                <option value="Heart Disease">Heart Disease</option>
                <option value="Alzheimers">Alzheimers</option>
                <option value="Parkinson’s Disease">Parkinson’s Disease</option>
              </select>
              <div className="w-1/3 flex flex-col space-y-2">
                <input
                  type="text"
                  value={customDiagnosis}
                  onChange={(e) => setCustomDiagnosis(e.target.value)}
                  placeholder="Add custom diagnosis"
                  className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={addCustomDiagnosis}
                  className="bg-green-500 text-white py-1 px-2 rounded-md hover:bg-green-400"
                >
                  Add
                </button>
              </div>
            </div>
            {formData.diagnosis.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">Selected: {formData.diagnosis.join(', ')}</p>
            )}
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 mb-1">
              Allergies (Select or Type Custom)
            </label>
            <div className="flex space-x-2">
              <select
                multiple
                name="allergies"
                value={formData.allergies}
                onChange={(e) => handleMultiSelectChange(e, 'allergies')}
                className="w-2/3 p-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                size="3"
              >
                <option value="Penicillin">Penicillin</option>
                <option value="Peanuts">Peanuts</option>
                <option value="Pollen">Pollen</option>
                <option value="Shellfish">Shellfish</option>
                <option value="Latex">Latex</option>
              </select>
              <div className="w-1/3 flex flex-col space-y-2">
                <input
                  type="text"
                  value={customAllergy}
                  onChange={(e) => setCustomAllergy(e.target.value)}
                  placeholder="Add custom allergy"
                  className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={addCustomAllergy}
                  className="bg-green-500 text-white py-1 px-2 rounded-md hover:bg-green-400"
                >
                  Add
                </button>
              </div>
            </div>
            {formData.allergies.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">Selected: {formData.allergies.join(', ')}</p>
            )}
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 mb-1">
              Treatment Plan <span className="text-red-500">*</span>
            </label>
            <textarea
              name="treatmentPlan"
              value={formData.treatmentPlan}
              onChange={handleChange}
              required
              className="w-full p-2 border border-gray-300 bg-gray-50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter treatment plan"
              rows="2"
            />
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 mb-1">
              Doctor <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="doctor"
              value={formData.doctor}
              onChange={handleChange}
              required
              className="w-full p-2 border border-gray-300 bg-gray-50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter doctor name"
            />
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 mb-1">Past Medical History</label>
            <textarea
              name="pastMedicalHistory"
              value={formData.pastMedicalHistory}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 bg-gray-50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter past medical history"
              rows="2"
            />
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
            <textarea
              name="additionalNotes"
              value={formData.additionalNotes}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 bg-gray-50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter additional notes"
              rows="2"
            />
          </div>

          <div className="flex justify-between space-x-4">
            <button
              type="button"
              onClick={resetForm}
              className="w-1/2 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Update
            </button>
          </div>
        </form>
      </div>
      </div>
    </div>
  );
}

export default MedicalRecordEdit;