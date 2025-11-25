import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const medicationOptions = [
  "Glipizide",
  "Metformin",
  "Amlodipmie",
  "Lisinopril",
  "Losartan",
  "Montelukast",
  "Aspirin",
  "Atrovastin",
  "Donepezil",
  "Memantine",
  "Pramipexole",
];

const MedicationEdit = () => {
  const { medicationId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    residentId: "",
    medication: "",
    dosage: "",
    startDate: new Date(),
    endDate: null,
    time: "",
    administration: "",
    status: "active",
  });
  const [initialData, setInitialData] = useState(null); // Store initial form data
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateError, setDateError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const medicationResponse = await fetch(`http://localhost:5000/api/medications/${medicationId}`);
        const medicationData = await medicationResponse.json();
        if (!medicationResponse.ok) {
          throw new Error(medicationData.error || "Failed to fetch medication");
        }

        if (medicationData.administration !== "upcoming" && medicationData.status !== "pending") {
          alert("Only medications with 'upcoming' administration or 'pending' status can be edited.");
          navigate("/medicationViewAdmin");
          return;
        }
        if (medicationData.status === "completed") {
          alert("Medications with 'completed' status cannot be edited.");
          navigate("/medicationViewAdmin");
          return;
        }

        const residentsResponse = await fetch("http://localhost:5000/api/residents");
        const residentsData = await residentsResponse.json();
        if (!residentsResponse.ok) {
          throw new Error(residentsData.error || "Failed to fetch residents");
        }

        const medicalRecordsResponse = await fetch("http://localhost:5000/api/medicalrecords");
        const medicalRecordsData = await medicalRecordsResponse.json();
        if (!medicalRecordsResponse.ok) {
          throw new Error(medicalRecordsData.error || "Failed to fetch medical records");
        }

        const recordedResidentIds = new Set(medicalRecordsData.map((record) => record.residentId));
        const validResidents = residentsData.filter((resident) =>
          recordedResidentIds.has(resident.residentId)
        );

        const medicationFormData = {
          residentId: medicationData.residentId.toString(),
          medication: medicationData.medication,
          dosage: medicationData.dosage,
          startDate: new Date(medicationData.startDate),
          endDate: medicationData.endDate ? new Date(medicationData.endDate) : null,
          time: medicationData.time,
          administration: medicationData.administration,
          status: medicationData.status || "active",
        };

        setResidents(validResidents);
        setFormData(medicationFormData);
        setInitialData(medicationFormData); // Save initial data
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchData();
  }, [medicationId, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      console.log("Form data updated:", newData);
      return newData;
    });
  };

  const validateDates = (start, end, status) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (status === "active") {
      if (end && end < today) {
        return "End date cannot be before today's date for active medications";
      }
    } else if (status === "pending") {
      if (start && start < today) {
        return "Start date cannot be before today's date for pending medications";
      }
      if (start && end && end < start) {
        return "End date cannot be before start date for pending medications";
      }
    }

    return "";
  };

  const handleDateChange = (date, field) => {
    const newFormData = { ...formData, [field]: date };
    setFormData(newFormData);

    const errorMessage = validateDates(newFormData.startDate, newFormData.endDate, newFormData.status);
    setDateError(errorMessage);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.residentId ||
      !formData.medication ||
      !formData.dosage ||
      !formData.startDate ||
      !formData.endDate ||
      !formData.time
    ) {
      alert("Please fill in all required fields");
      return;
    }

    const dateValidationError = validateDates(formData.startDate, formData.endDate, formData.status);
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
        administration: formData.administration,
        status: formData.status,
      };

      const response = await fetch(`http://localhost:5000/api/medications/${medicationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(medicationData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update medication");
      }

      setSuccessMessage("Medication schedule updated successfully!");
      setTimeout(() => {
        navigate("/admin/medications");
      }, 2000);
    } catch (error) {
      console.error("Error updating medication:", error);
      alert(`Failed to update medication: ${error.message}`);
    }
  };

  const resetForm = () => {
    if (initialData) {
      setFormData(initialData); 
      setDateError(""); 
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  const isStartDateDisabled = formData.status === "active";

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
          Update Medication Schedule
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-7">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resident ID <span className="text-red-600">*</span>
              </label>
              <select
                name="residentId"
                value={formData.residentId}
                onChange={handleChange}
                required
                disabled
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition bg-gray-100"
              >
                <option value="" disabled>
                  Select a resident
                </option>
                {residents.map((resident) => (
                  <option key={resident.residentId} value={resident.residentId}>
                    ID: {resident.residentId} ({resident.fullName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Starting Date <span className="text-red-600">*</span>
                </label>
                <DatePicker
                  selected={formData.startDate}
                  onChange={(date) => handleDateChange(date, "startDate")}
                  minDate={new Date()}
                  required
                  disabled={isStartDateDisabled}
                  placeholderText="Starting Date"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition disabled:bg-gray-100"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ending Date <span className="text-red-600">*</span>
                </label>
                <DatePicker
                  selected={formData.endDate}
                  onChange={(date) => handleDateChange(date, "endDate")}
                  minDate={formData.status === "active" ? new Date() : formData.startDate}
                  required
                  placeholderText="Ending Date"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                />
              </div>
            </div>

            {dateError && <div className="text-sm text-red-600">{dateError}</div>}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
              className="w-32 bg-green-600 text-white rounded-lg py-2 hover:bg-green-700 transition text-sm font-medium uppercase tracking-wider"
            >
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MedicationEdit;