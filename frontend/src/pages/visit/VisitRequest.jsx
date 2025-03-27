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
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResidentDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setErrors((prev) => ({
            ...prev,
            general: "Please log in to submit a visit request.",
          }));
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
        setErrors((prev) => ({
          ...prev,
          general: "Error fetching resident details.",
        }));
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

    const token = localStorage.getItem("token");
    if (!token) {
      setErrors((prev) => ({
        ...prev,
        general: "Please log in to submit a visit request.",
      }));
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
        setErrors((prev) => ({
          ...prev,
          general: "Visit request submitted successfully.",
        }));
        navigate("/familyVisit");
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        general: "Error submitting visit request: " + (error.response?.data?.message || error.message),
      }));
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
    setAvailableTimeSlots([]);
    navigate("/familyVisit");
  };

  const getMinDate = () => {
    const today = new Date();
    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 2);
    return minDate.toISOString().split("T")[0];
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-sm">
        <h2 className="text-2xl font-medium text-center text-gray-800 mb-6">Request a Visit</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="form-group">
            <label htmlFor="visitorName" className="block text-sm font-medium text-gray-600 mb-1">
              Visitor Name
            </label>
            <input
              type="text"
              id="visitorName"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
            />
            {errors.visitorName && (
              <p className="mt-1 text-sm text-red-600">{errors.visitorName}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="relationship" className="block text-sm font-medium text-gray-600 mb-1">
              Relationship to Resident
            </label>
            <input
              type="text"
              id="relationship"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
            />
            {errors.relationship && (
              <p className="mt-1 text-sm text-red-600">{errors.relationship}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="visitDate" className="block text-sm font-medium text-gray-600 mb-1">
              Visit Date
            </label>
            <input
              type="date"
              id="visitDate"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              min={getMinDate()}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
            />
            {errors.visitDate && (
              <p className="mt-1 text-sm text-red-600">{errors.visitDate}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="visitTime" className="block text-sm font-medium text-gray-600 mb-1">
              Visit Time (2-hour slots, 10:00 AM - 6:00 PM)
            </label>
            <select
              id="visitTime"
              value={visitTime}
              onChange={(e) => setVisitTime(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
              disabled={!visitDate || availableTimeSlots.length === 0}
            >
              <option value="">Select a time slot</option>
              {availableTimeSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
            {errors.visitTime && (
              <p className="mt-1 text-sm text-red-600">{errors.visitTime}</p>
            )}
            {!visitDate && (
              <p className="mt-1 text-sm text-gray-500">Please select a date first.</p>
            )}
            {visitDate && availableTimeSlots.length === 0 && !errors.visitTime && (
              <p className="mt-1 text-sm text-red-600">No available time slots for this date.</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-600 mb-1">
              Contact Number
            </label>
            <input
              type="tel"
              id="contactNumber"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
            />
            {errors.contactNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.contactNumber}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="block text-sm font-medium text-gray-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="address" className="block text-sm font-medium text-gray-600 mb-1">
              Address
            </label>
            <input
              type="text"
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
            />
            {errors.address && (
              <p className="mt-1 text-sm text-red-600">{errors.address}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="purpose" className="block text-sm font-medium text-gray-600 mb-1">
              Purpose of Visit
            </label>
            <input
              type="text"
              id="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
            />
            {errors.purpose && (
              <p className="mt-1 text-sm text-red-600">{errors.purpose}</p>
            )}
          </div>

          <div className="flex space-x-4 mt-4">
            <button
              type="submit"
              className="w-full px-4 py-2 bg-blue-500 text-white font-medium rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all"
            >
              Submit Request
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="w-full px-4 py-2 bg-gray-500 text-white font-medium rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all"
            >
              Cancel
            </button>
          </div>
        </form>

        {errors.general && (
          <p
            className={`mt-4 text-center text-sm ${
              errors.general.includes("successfully") ? "text-green-600" : "text-red-600"
            }`}
          >
            {errors.general}
          </p>
        )}
      </div>
    </div>
  );
};

export default VisitRequest;