import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const medicationOptions = ["Glipizide", "Metformin", "Amlodipmie", "Lisinopril","Losartan","Montelukast","Aspirin", "Atrovastin","Donepezil","Memantine","Pramipexole"];

const MedicationAdd = () => {
  const [formData, setFormData] = useState({
    residentId: "",
    medication: "",
    dosage: "",
    startDate: new Date(),
    endDate: null,
    time: "",
  });
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateError, setDateError] = useState("");
  const [successMessage, setSuccessMessage] = useState(""); 

  useEffect(() => {
    const fetchData = async () => {
      try {
        const residentsResponse = await fetch('http://localhost:5000/api/residents', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        const residentsData = await residentsResponse.json();
        if (!residentsResponse.ok) {
          throw new Error(residentsData.error || 'Failed to fetch residents');
        }

        const medicalRecordsResponse = await fetch('http://localhost:5000/api/medicalrecords', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        const medicalRecordsData = await medicalRecordsResponse.json();
        if (!medicalRecordsResponse.ok) {
          throw new Error(medicalRecordsData.error || 'Failed to fetch medical records');
        }

        const recordedResidentIds = new Set(medicalRecordsData.map(record => record.residentId));
        const validResidents = residentsData.filter(resident => recordedResidentIds.has(resident.residentId));

        setResidents(validResidents);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateDates = (start, end) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start && start < today) {
      return "Start date cannot be before today's date";
    }

    if (start && end && end < start) {
      return "End date cannot be before start date";
    }

    return "";
  };

  const handleDateChange = (date, field) => {
    const newFormData = { ...formData, [field]: date };
    setFormData(newFormData);
    
    const errorMessage = validateDates(newFormData.startDate, newFormData.endDate);
    setDateError(errorMessage);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.residentId || !formData.medication || !formData.dosage || 
        !formData.startDate || !formData.endDate || !formData.time) {
      alert('Please fill in all required fields');
      return;
    }

    const dateValidationError = validateDates(formData.startDate, formData.endDate);
    if (dateValidationError) {
      alert(dateValidationError);
      return;
    }

    try {
      const medicationData = {
        residentId: formData.residentId,
        medication: formData.medication,
        dosage: formData.dosage,
        startDate: formData.startDate.toISOString(),
        endDate: formData.endDate.toISOString(),
        time: formData.time,
      };

      const response = await fetch('http://localhost:5000/api/medications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(medicationData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit medication');
      }

      console.log('Success:', result);
      setSuccessMessage("Medication schedule added successfully!"); 
      resetForm();
      window.scrollTo(0, 0); 

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000); 
    } catch (error) {
      console.error('Error submitting medication:', error);
      alert(`Failed to submit medication: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      residentId: "",
      medication: "",
      dosage: "",
      startDate: new Date(),
      endDate: null,
      time: "",
    });
    setDateError("");
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {successMessage && (
          <div className="bg-green-200 text-green-800 text-center py-2 rounded-lg mb-4">
            {successMessage}
          </div>
        )}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-10 text-center">New Medication Schedule</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
                Resident ID <span className="text-red-500">*</span>
              </label>
              {loading ? (
                <p>Loading residents...</p>
              ) : error ? (
                <p className="text-red-500">Error: {error}</p>
              ) : (
                <select
                  name="residentId"
                  value={formData.residentId}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3"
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
              <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
                Medication <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="medication"
                value={formData.medication}
                list="medicationOptions"
                onChange={handleChange}
                required
                className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3"
                placeholder="Select or type medication"
              />
              <datalist id="medicationOptions">
                {medicationOptions.map((med) => (
                  <option key={med} value={med} />
                ))}
              </datalist>
            </div>

            <div>
              <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
                Dosage <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="dosage"
                value={formData.dosage}
                onChange={handleChange}
                required
                className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3"
                placeholder="Enter Dosage"
              />
            </div>

            <div className="flex space-x-4">
              <div className="flex-1">
                <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
                  Starting Date <span className="text-red-500">*</span>
                </label>
                <DatePicker
                  selected={formData.startDate}
                  onChange={(date) => handleDateChange(date, 'startDate')}
                  minDate={new Date()}
                  required
                  placeholderText="Starting Date"
                  className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3"
                />
              </div>
              <div className="flex-1">
                <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
                  Ending Date <span className="text-red-500">*</span>
                </label>
                <DatePicker
                  selected={formData.endDate}
                  onChange={(date) => handleDateChange(date, 'endDate')}
                  minDate={formData.startDate}
                  required
                  placeholderText="Ending Date"
                  className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3"
                />
              </div>
            </div>

            {dateError && (
              <div className="text-red-500 text-sm text-left">{dateError}</div>
            )}

            <div>
              <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
                Administration Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className="block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3"
              />
            </div>

            <div className="flex justify-between space-x-4 w-full">
              <button
                type="button"
                onClick={resetForm}
                className="w-1/2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MedicationAdd;