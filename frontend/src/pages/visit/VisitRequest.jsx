import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const VisitRequest = () => {
  const [visitorName, setVisitorName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [residentId, setResidentId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [errors, setErrors] = useState({});
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResidentDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setErrorMessage("Please log in to submit a visit request.");
          setTimeout(() => setErrorMessage(""), 3000);
          return;
        }

        const response = await axios.get(
          "http://localhost:5000/api/residents/resident-details",
          {
            headers: { "x-auth-token": token },
          }
        );

        console.log("Resident Details Response:", response.data);
        setResidentId(response.data.residentId);
      } catch (err) {
        console.error("Error fetching resident details:", err);
        setErrorMessage("Error fetching resident details.");
        setTimeout(() => setErrorMessage(""), 3000);
      }
    };

    fetchResidentDetails();
  }, []);

  useEffect(() => {
    const fetchVisitRequestsForDate = async () => {
      if (!visitDate) {
        setAvailableTimeSlots([]);
        setVisitTime("");
        return;
      }

      try {
        const response = await axios.get(
          `http://localhost:5000/api/visit/visit-requests-by-date?date=${visitDate}`,
          {
            headers: { "x-auth-token": localStorage.getItem("token") },
          }
        );

        const visits = response.data.visits || [];

        // Check total visits for the day
        const totalVisits = visits.length;
        if (totalVisits >= 5) {
          setAvailableTimeSlots([]);
          setVisitTime("");
          setErrors((prev) => ({
            ...prev,
            visitTime: "Maximum 5 visits allowed per day. No time slots available.",
          }));
          return;
        }

        const allTimeSlots = [];
        for (let hour = 10; hour <= 16; hour++) {
          const startTime = `${hour.toString().padStart(2, "0")}:00`;
          const endHour = hour + 2;
          const endTime = `${endHour.toString().padStart(2, "0")}:00`;
          allTimeSlots.push({ start: startTime, end: endTime });
        }

        const slotAvailability = allTimeSlots.map((slot) => {
          const slotStart = parseInt(slot.start.split(":")[0]) * 60 + parseInt(slot.start.split(":")[1]);
          const slotEnd = parseInt(slot.end.split(":")[0]) * 60 + parseInt(slot.end.split(":")[1]);

          // Check if any approved visit overlaps with this slot
          const isBooked = visits.some((visit) => {
            if (visit.status !== "Approved") return false;
            const visitStart = parseInt(visit.visitTime.split(":")[0]) * 60 + parseInt(visit.visitTime.split(":")[1]);
            const visitEnd = visitStart + 120;
            return visitStart < slotEnd && visitEnd > slotStart;
          });

          return { ...slot, isBooked };
        });

        const availableSlots = slotAvailability
          .filter((slot) => !slot.isBooked)
          .map((slot) => ({
            value: slot.start,
            label: `${slot.start} - ${slot.end}`,
          }));

        setAvailableTimeSlots(availableSlots);

        if (!availableSlots.some((slot) => slot.value === visitTime)) {
          setVisitTime("");
        }
      } catch (err) {
        console.error("Error fetching visit requests for date:", err);
        setErrors((prev) => ({
          ...prev,
          visitTime: `Error fetching available time slots: ${err.response?.data?.message || err.message}`,
        }));
        setAvailableTimeSlots([]);
        setVisitTime("");
      }
    };

    fetchVisitRequestsForDate();
  }, [visitDate]);

  const isDateValid = (date) => {
    const today = new Date();
    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 2);
    const selectedDate = new Date(date);
    return selectedDate >= minDate;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});
    setSuccessMessage("");
    setErrorMessage("");

    const token = localStorage.getItem("token");
    if (!token) {
      setErrorMessage("Please log in to submit a visit request.");
      setTimeout(() => setErrorMessage(""), 3000);
      return;
    }

    let newErrors = {};
    if (!visitorName) newErrors.visitorName = "Visitor name is required.";
    if (!relationship) newErrors.relationship = "Relationship is required.";
    if (!visitDate) newErrors.visitDate = "Visit date is required.";
    if (!visitTime) newErrors.visitTime = "Visit time is required.";
    if (!purpose) newErrors.purpose = "Purpose of visit is required.";

    if (visitDate && !isDateValid(visitDate)) {
      newErrors.visitDate = "Visit date must be at least 2 days after today.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const visitRequestData = {
      visitorName,
      relationship,
      visitDate: new Date(visitDate).toISOString(),
      visitTime,
      contactNumber,
      email,
      address,
      residentId,
      purpose,
      status: "Pending",
    };

    console.log("Sending visit request:", visitRequestData);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/visit/visit-request",
        visitRequestData,
        { headers: { "x-auth-token": token } }
      );
      if (response.status === 201) {
        setSuccessMessage("Visit request added successfully!");
        setTimeout(() => setSuccessMessage(""), 3000);
        setTimeout(() => navigate("/family/visit-list"), 3000);
      }
    } catch (error) {
      setErrorMessage("Error submitting visit request: " + (error.response?.data?.message || error.message));
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const handleCancel = () => {
    setVisitorName("");
    setRelationship("");
    setVisitDate("");
    setVisitTime("");
    setContactNumber("");
    setEmail("");
    setAddress("");
    setPurpose("");
    setErrors({});
    setSuccessMessage("");
    setErrorMessage("");
    setAvailableTimeSlots([]);
    navigate("/family/request-visit");
  };

  const getMinDate = () => {
    const today = new Date();
    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 2);
    return minDate.toISOString().split("T")[0];
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      {/* Notifications */}
      {successMessage && (
        <div className="w-full max-w-4xl mb-6">
          <div className="bg-green-200 text-green-700 p-4 rounded-lg flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            {successMessage}
          </div>
        </div>
      )}
      {errorMessage && (
        <div className="w-full max-w-4xl mb-6">
          <div className="bg-red-200 text-red-700 p-4 rounded-lg flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            {errorMessage}
          </div>
        </div>
      )}

      <div className="bg-white p-8 border border-green-200 w-full max-w-4xl rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold mb-8 text-center text-navy-800 uppercase tracking-widest border-b border-gray-400 pb-3">
          Visit Request Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="border-b border-gray-400 pb-6">
            <h3 className="text-lg font-semibold text-navy-800 mb-4 uppercase tracking-wide">
              Visitor Information
            </h3>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="visitorName"
                  className="block text-sm font-medium text-gray-800 mb-2"
                >
                  Visitor Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  id="visitorName"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                  placeholder="Enter Visitor Name"
                  required
                />
                {errors.visitorName && (
                  <p className="text-sm text-red-600 mt-2">{errors.visitorName}</p>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="relationship"
                    className="block text-sm font-medium text-gray-800 mb-2"
                  >
                    Relationship to Resident <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="relationship"
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Relationship"
                    required
                  />
                  {errors.relationship && (
                    <p className="text-sm text-red-600 mt-2">{errors.relationship}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="contactNumber"
                    className="block text-sm font-medium text-gray-800 mb-2"
                  >
                    Contact Number
                  </label>
                  <input
                    type="tel"
                    id="contactNumber"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Contact Number"
                  />
                  {errors.contactNumber && (
                    <p className="text-sm text-red-600 mt-2">{errors.contactNumber}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-800 mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Email Address"
                  />
                  {errors.email && (
                    <p className="text-sm text-red-600 mt-2">{errors.email}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-gray-800 mb-2"
                  >
                    Address
                  </label>
                  <input
                    type="text"
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Address"
                  />
                  {errors.address && (
                    <p className="text-sm text-red-600 mt-2">{errors.address}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pb-6">
            <h3 className="text-lg font-semibold text-navy-800 mb-4 uppercase tracking-wide">
              Visit Information
            </h3>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="visitDate"
                    className="block text-sm font-medium text-gray-800 mb-2"
                  >
                    Visit Date <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    id="visitDate"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    min={getMinDate()}
                    className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    required
                  />
                  {errors.visitDate && (
                    <p className="text-sm text-red-600 mt-2">{errors.visitDate}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="visitTime"
                    className="block text-sm font-medium text-gray-800 mb-2"
                  >
                    Visit Time (2-hour slots, 10:00 AM - 6:00 PM) <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="visitTime"
                    value={visitTime}
                    onChange={(e) => setVisitTime(e.target.value)}
                    className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    disabled={!visitDate || availableTimeSlots.length === 0}
                    required
                  >
                    <option value="">Select a time slot</option>
                    {availableTimeSlots.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                  {errors.visitTime && (
                    <p className="text-sm text-red-600 mt-2">{errors.visitTime}</p>
                  )}
                  {!visitDate && (
                    <p className="mt-2 text-sm text-gray-500">Please select a date first.</p>
                  )}
                  {visitDate && availableTimeSlots.length === 0 && !errors.visitTime && (
                    <p className="mt-2 text-sm text-red-600">No available time slots for this date.</p>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="purpose"
                  className="block text-sm font-medium text-gray-800 mb-2"
                >
                  Purpose of Visit <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  id="purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                  placeholder="Enter Purpose of Visit"
                  required
                />
                {errors.purpose && (
                  <p className="text-sm text-red-600 mt-2">{errors.purpose}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-6 mt-8">
            <button
              type="button"
              onClick={handleCancel}
              className="w-40 bg-blue-600 text-white rounded-lg py-3 hover:bg-blue-700 transition text-sm font-medium uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-40 bg-green-600 text-white rounded-lg py-3 hover:bg-green-700 transition text-sm font-medium uppercase tracking-wider"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VisitRequest;