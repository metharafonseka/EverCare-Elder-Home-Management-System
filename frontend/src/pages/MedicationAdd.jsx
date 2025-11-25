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
  const [submitLoading, setSubmitLoading] = useState(false);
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

    setSubmitLoading(true);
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
        setSubmitLoading(false);
      }, 3000); 
    } catch (error) {
      console.error('Error submitting medication:', error);
      alert(`Failed to submit medication: ${error.message}`);
      setSubmitLoading(false);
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
    <div className="min-h-screen bg-gray-200 flex flex-col items-center justify-center p-6">
      {successMessage && (
        <div className="w-full max-w-lg mb-4">
          <div className="p-4 rounded-lg text-center shadow-lg bg-green-100 text-green-900 border border-green-300">
            <p className="text-sm font-medium tracking-wide">{successMessage}</p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 border border-gray-300 w-full max-w-lg shadow-lg">
        <h2 className="text-lg font-bold mb-8 text-center text-navy-800 uppercase tracking-widest border-b border-gray-400 pb-2">
          New Medication Schedule
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-7">
            <div>
              <label className="block text-sm font-meduim text-gray-700 mb-1">
                Resident ID <span className="text-red-600">*</span>
              </label>
              {loading ? (
                <p className="text-sm text-gray-500">Loading residents...</p>
              ) : error ? (
                <p className="text-sm text-red-600">Error: {error}</p>
              ) : (
                <select
                  name="residentId"
                  value={formData.residentId}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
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
              <label className="block text-sm font-meduim text-gray-700 mb-1">
                Medication <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="medication"
                value={formData.medication}
                list="medicationOptions"
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                placeholder="Select or type medication"
              />
              <datalist id="medicationOptions">
                {medicationOptions.map((med) => (
                  <option key={med} value={med} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-sm font-meduim text-gray-700 mb-1">
                Dosage <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="dosage"
                value={formData.dosage}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                placeholder="Enter Dosage"
              />
            </div>

            <div className="flex space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-meduim text-gray-700 mb-1">
                  Starting Date <span className="text-red-600">*</span>
                </label>
                <DatePicker
                  selected={formData.startDate}
                  onChange={(date) => handleDateChange(date, 'startDate')}
                  minDate={new Date()}
                  required
                  placeholderText="Starting Date"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                />
              </div>
              <div className="flex-2">
                <label className="block text-sm font-meduim text-gray-700 mb-1">
                  Ending Date <span className="text-red-600">*</span>
                </label>
                <DatePicker
                  selected={formData.endDate}
                  onChange={(date) => handleDateChange(date, 'endDate')}
                  minDate={formData.startDate}
                  required
                  placeholderText="Ending Date"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                />
              </div>
            </div>

            {dateError && (
              <div className="text-sm text-red-600">{dateError}</div>
            )}

            <div>
              <label className="block text-sm font-meduim text-gray-700 mb-1">
                Administration Time <span className="text-red-600">*</span>
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
              />
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-6">
            <button
              type="button"
              onClick={resetForm}
              className="w-32 bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-700 transition text-sm font-medium uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`w-32 bg-green-600 text-white rounded-lg py-2 hover:bg-green-700 transition text-sm font-medium uppercase tracking-wider flex items-center justify-center ${
                submitLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={submitLoading}
            >
              {submitLoading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Saving...
                </>
              ) : (
                "Submit"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MedicationAdd;