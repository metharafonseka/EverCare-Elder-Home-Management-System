import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const medicationOptions = ["Glipizide", "Metformin", "Amlodipmie", "Lisinopril","Losartan","Montelukast","Aspirin", "Atrovastin","Donepezil","Memantine","Pramipexole"];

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

        setResidents(validResidents);
        setFormData({
          residentId: medicationData.residentId.toString(),
          medication: medicationData.medication,
          dosage: medicationData.dosage,
          startDate: new Date(medicationData.startDate),
          endDate: medicationData.endDate ? new Date(medicationData.endDate) : null,
          time: medicationData.time,
          administration: medicationData.administration,
          status: medicationData.status || "active",
        });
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
        navigate("/medicationViewAdmin");
      }, 2000); 
    } catch (error) {
      console.error("Error updating medication:", error);
      alert(`Failed to update medication: ${error.message}`);
    }
  };

  const handleCancel = () => {
    navigate("/medicationViewAdmin");
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  const isStartDateDisabled = formData.status === "active";
  console.log("Current status:", formData.status);
  console.log("Start date disabled:", isStartDateDisabled);

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center p-4">
      {successMessage && (
        <div className="mb-4 p-3 bg-green-200 text-green-800 rounded-lg text-center w-full max-w-md">
          {successMessage}
        </div>
      )}
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-10 text-center">Update Medication Schedule</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
              Resident ID <span className="text-red-500">*</span>
            </label>
            <select
              name="residentId"
              value={formData.residentId}
              onChange={handleChange}
              required
              disabled
              className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3"
            >
              <option value="" disabled>Select a resident</option>
              {residents.map((resident) => (
                <option key={resident.residentId} value={resident.residentId}>
                  ID: {resident.residentId} ({resident.fullName})
                </option>
              ))}
            </select>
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
                onChange={(date) => handleDateChange(date, "startDate")}
                minDate={new Date()}
                required
                disabled={isStartDateDisabled}
                className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-50 text-gray-600 shadow-sm focus:outline-none focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 placeholder-gray-400 py-2 px-3 disabled:bg-gray-200"
              />
            </div>
            <div className="flex-1">
              <label style={{ fontWeight: 'bold' }} className="block text-sm font-medium text-gray-700 text-left">
                Ending Date <span className="text-red-500">*</span>
              </label>
              <DatePicker
                selected={formData.endDate}
                onChange={(date) => handleDateChange(date, "endDate")}
                minDate={formData.status === "active" ? new Date() : formData.startDate}
                required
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
              onClick={handleCancel}
              className="w-1/2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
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