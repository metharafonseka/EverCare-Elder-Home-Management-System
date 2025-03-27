import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AddResident = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    dob: "",
    gender: "",
    phoneNumber: "",
    address: "",
    photo: null,
    familyContactName: "",
    familyContactPhone: "",
    relationshipToResident: "",
    familyContactEmail: "",
    roomNumber: "",
    bedNumber: "",
    dateOfAdmission: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Client-side form validation
  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full Name is required";
    if (!formData.dob) newErrors.dob = "Date of Birth is required";
    else {
      const dob = new Date(formData.dob);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear(); 
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--; 
      }
      if (age < 18) newErrors.dob = "Resident must be at least 18 years old";
  }
    if (!formData.gender) newErrors.gender = "Gender is required";
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone Number is required";
    } else if (!/^\d{10}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Phone Number must be 10 digits";
    }
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.familyContactName.trim())
      newErrors.familyContactName = "Family Contact Name is required";
    if (!formData.familyContactPhone.trim()) {
      newErrors.familyContactPhone = "Family Contact Phone is required";
    } else if (!/^\d{10}$/.test(formData.familyContactPhone)) {
      newErrors.familyContactPhone = "Family Contact Phone must be 10 digits";
    }
    if (!formData.relationshipToResident.trim())
      newErrors.relationshipToResident = "Relationship to Resident is required";
    if (!formData.familyContactEmail.trim()) {
      newErrors.familyContactEmail = "Family Contact Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.familyContactEmail)) {
      newErrors.familyContactEmail = "Email is invalid";
    }
    if (!formData.roomNumber.trim())
      newErrors.roomNumber = "Room Number is required";
    if (!formData.bedNumber.trim())
      newErrors.bedNumber = "Bed Number is required";
    if (!formData.dateOfAdmission)
      newErrors.dateOfAdmission = "Date of Admission is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    if (e.target.name === "photo") {
      setFormData({ ...formData, photo: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const formDataToSend = new FormData();

    Object.keys(formData).forEach((key) => {
      formDataToSend.append(key, formData[key]);
    });

    try {
      const response = await axios.post("http://localhost:5000/api/residents", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Resident added successfully!");
      navigate("/residentList");
    } catch (error) {
      console.error("Error adding resident:", error);
      if (error.response && error.response.data.errors) {
        const backendErrors = {};
        error.response.data.errors.forEach((err) => {
          backendErrors[err.param] = err.msg;
        });
        setErrors(backendErrors);
      } else {
        alert("Failed to add resident. Please check the details and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center py-10">
        <div className="max-w-5xl w-full mx-auto bg-blue-100 p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center uppercase">
            Add New Resident
          </h2>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Resident Details (Left Column) */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Resident Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.fullName ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.dob ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.dob && (
                    <p className="text-red-500 text-xs mt-1">{errors.dob}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.gender ? "border-red-500" : "border-gray-300"
                    }`}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.gender && (
                    <p className="text-red-500 text-xs mt-1">{errors.gender}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.phoneNumber ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.phoneNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y ${
                      errors.address ? "border-red-500" : "border-gray-300"
                    }`}
                    rows="3"
                  />
                  {errors.address && (
                    <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Photo
                  </label>
                  <input
                    type="file"
                    name="photo"
                    accept="image/*"
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Family Information and Room & Admission Details */}
            <div className="space-y-6">
              {/* Family Information */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                  Family Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Family Contact Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="familyContactName"
                      value={formData.familyContactName}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.familyContactName ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.familyContactName && (
                      <p className="text-red-500 text-xs mt-1">{errors.familyContactName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Family Contact Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="familyContactPhone"
                      value={formData.familyContactPhone}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.familyContactPhone ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.familyContactPhone && (
                      <p className="text-red-500 text-xs mt-1">{errors.familyContactPhone}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Relationship to Resident <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="relationshipToResident"
                      value={formData.relationshipToResident}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.relationshipToResident ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.relationshipToResident && (
                      <p className="text-red-500 text-xs mt-1">{errors.relationshipToResident}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Family Contact Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="familyContactEmail"
                      value={formData.familyContactEmail}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.familyContactEmail ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.familyContactEmail && (
                      <p className="text-red-500 text-xs mt-1">{errors.familyContactEmail}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Room & Admission Details */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                  Room & Admission Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="roomNumber"
                      value={formData.roomNumber}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.roomNumber ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.roomNumber && (
                      <p className="text-red-500 text-xs mt-1">{errors.roomNumber}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bed Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="bedNumber"
                      value={formData.bedNumber}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.bedNumber ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.bedNumber && (
                      <p className="text-red-500 text-xs mt-1">{errors.bedNumber}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Admission <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="dateOfAdmission"
                      value={formData.dateOfAdmission}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.dateOfAdmission ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.dateOfAdmission && (
                      <p className="text-red-500 text-xs mt-1">{errors.dateOfAdmission}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="col-span-1 md:col-span-2 flex justify-end space-x-4 mt-6">
              <button
                type="button"
                onClick={() => navigate("/resident-list")}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-150"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition duration-150 flex items-center justify-center ${
                  loading ? "opacity-50 cursor-not-allowed" : ""
                }`}
                disabled={loading}
              >
                {loading ? (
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
                ) : null}
                {loading ? "Saving..." : "Save Resident"}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
};

export default AddResident;