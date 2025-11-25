import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function EditResident() {
  const { residentId } = useParams();
  const navigate = useNavigate();
  const [resident, setResident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false); // Added for form submission
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: '',
    phoneNumber: '',
    address: '',
    photo: null,
    familyContactName: '',
    familyContactPhone: '',
    relationshipToResident: '',
    familyContactEmail: '',
    roomNumber: '',
    bedNumber: '',
    dateOfAdmission: '',
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchResident = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/residents/${residentId}`);
        const data = response.data;
        setResident(data);
        setFormData({
          fullName: data.fullName,
          dob: data.dob.split('T')[0],
          gender: data.gender,
          phoneNumber: data.phoneNumber,
          address: data.address,
          photo: null,
          familyContactName: data.familyContactName,
          familyContactPhone: data.familyContactPhone,
          relationshipToResident: data.relationshipToResident,
          familyContactEmail: data.familyContactEmail,
          roomNumber: data.roomNumber,
          bedNumber: data.bedNumber,
          dateOfAdmission: data.dateOfAdmission.split('T')[0],
        });
        setLoading(false);
      } catch (err) {
        setErrorMessage("Failed to load resident data. Please try again.");
        setTimeout(() => setErrorMessage(""), 3000);
        setLoading(false);
      }
    };
    fetchResident();
  }, [residentId]);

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
      if (age < 60) newErrors.dob = "Resident must be at least 60 years old";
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
      setErrors({ ...errors, [e.target.name]: "" }); // Clear field-specific error on change
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setFormLoading(true);
    const formDataToSend = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null) {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      const response = await axios.put(`http://localhost:5000/api/residents/${residentId}`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccessMessage("Resident updated successfully!");
      setErrorMessage(""); // Clear any previous error
      setTimeout(() => {
        setSuccessMessage("");
        navigate('/admin/resident-list');
      }, 3000);
    } catch (error) {
      console.error("Error updating resident:", error);
      if (error.response) {
        if (error.response.data.errors) {
          // Handle validation errors (e.g., room/bed number, age)
          const backendErrors = {};
          error.response.data.errors.forEach((err) => {
            backendErrors[err.param] = err.msg;
          });
          setErrors((prevErrors) => ({ ...prevErrors, ...backendErrors }));
          setErrorMessage("Validation failed. Please check the form details.");
        } else if (error.response.data.error) {
          // Handle generic error (e.g., resident not found)
          setErrorMessage(error.response.data.error);
          if (error.response.data.error === "User with this email already exists") {
            setErrors((prevErrors) => ({
              ...prevErrors,
              familyContactEmail: error.response.data.error,
            }));
          }
        } else {
          setErrorMessage("Failed to update resident. Please try again.");
        }
      } else {
        setErrorMessage("Network error. Please try again.");
      }
      setTimeout(() => setErrorMessage(""), 3000);
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-green-600 text-lg">Loading...</div>
    </div>
  );
  if (!resident && !errorMessage) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-gray-600 text-lg">No resident found</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="bg-white p-6 border border-green-200 w-full max-w-3xl rounded-xl shadow-lg">
        <h2 className="text-xl font-bold mb-6 text-center text-green-800 uppercase tracking-widest border-b border-gray-400 pb-2">
          Edit Resident
        </h2>

        {/* Notifications */}
        {successMessage && (
          <div className="bg-green-200 text-green-700 p-4 rounded-lg mb-6 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="bg-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
          <div className="border-b border-gray-400 pb-4">
            <h3 className="text-base font-semibold text-green-800 mb-3 uppercase tracking-wide">
              Resident Details
            </h3>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium text-gray-800 mb-1"
                >
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                  placeholder="Enter Full Name"
                />
                {errors.fullName && (
                  <p className="text-sm text-red-600 mt-1">{errors.fullName}</p>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="dob"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Date of Birth <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                  />
                  {errors.dob && (
                    <p className="text-sm text-red-600 mt-1">{errors.dob}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="gender"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Gender <span className="text-red-600">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.gender && (
                    <p className="text-sm text-red-600 mt-1">{errors.gender}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="phoneNumber"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Phone Number (10 digits)"
                  />
                  {errors.phoneNumber && (
                    <p className="text-sm text-red-600 mt-1">{errors.phoneNumber}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Address <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition resize-y"
                    placeholder="Enter Address"
                    rows="3"
                  />
                  {errors.address && (
                    <p className="text-sm text-red-600 mt-1">{errors.address}</p>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="photo"
                  className="block text-sm font-medium text-gray-800 mb-1"
                >
                  Photo
                </label>
                <input
                  type="file"
                  name="photo"
                  accept="image/*"
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                />
                {resident.photo && (
                  <div className="mt-2">
                    <img
                      src={`http://localhost:5000/uploads/${resident.photo}`}
                      alt="Current Resident"
                      className="w-24 h-24 object-cover rounded-md border border-gray-200"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="border-b border-gray-400 pb-4">
            <h3 className="text-base font-semibold text-green-800 mb-3 uppercase tracking-wide">
              Family Information
            </h3>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="familyContactName"
                  className="block text-sm font-medium text-gray-800 mb-1"
                >
                  Family Contact Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="familyContactName"
                  value={formData.familyContactName}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                  placeholder="Enter Family Contact Name"
                />
                {errors.familyContactName && (
                  <p className="text-sm text-red-600 mt-1">{errors.familyContactName}</p>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="familyContactPhone"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Family Contact Phone <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="familyContactPhone"
                    value={formData.familyContactPhone}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Family Contact Phone (10 digits)"
                  />
                  {errors.familyContactPhone && (
                    <p className="text-sm text-red-600 mt-1">{errors.familyContactPhone}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="relationshipToResident"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Relationship to Resident <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="relationshipToResident"
                    value={formData.relationshipToResident}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Relationship to Resident"
                  />
                  {errors.relationshipToResident && (
                    <p className="text-sm text-red-600 mt-1">{errors.relationshipToResident}</p>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="familyContactEmail"
                  className="block text-sm font-medium text-gray-800 mb-1"
                >
                  Family Contact Email <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  name="familyContactEmail"
                  value={formData.familyContactEmail}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                  placeholder="Enter Family Contact Email"
                />
                {errors.familyContactEmail && (
                  <p className="text-sm text-red-600 mt-1">{errors.familyContactEmail}</p>
                )}
              </div>
            </div>
          </div>

          <div className="pb-4">
            <h3 className="text-base font-semibold text-green-800 mb-3 uppercase tracking-wide">
              Room & Admission Details
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="roomNumber"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Room Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Room Number"
                  />
                  {errors.roomNumber && (
                    <p className="text-sm text-red-600 mt-1">{errors.roomNumber}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="bedNumber"
                    className="block text-sm font-medium text-gray-800 mb-1"
                  >
                    Bed Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="bedNumber"
                    value={formData.bedNumber}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                    placeholder="Enter Bed Number"
                  />
                  {errors.bedNumber && (
                    <p className="text-sm text-red-600 mt-1">{errors.bedNumber}</p>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="dateOfAdmission"
                  className="block text-sm font-medium text-gray-800 mb-1"
                >
                  Date of Admission <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  name="dateOfAdmission"
                  value={formData.dateOfAdmission}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-sm transition"
                />
                {errors.dateOfAdmission && (
                  <p className="text-sm text-red-600 mt-1">{errors.dateOfAdmission}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-6">
            <button
              type="button"
              onClick={() => navigate('/admin/resident-list')}
              className="w-40 bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-700 transition text-sm font-medium uppercase tracking-wider"
              disabled={formLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`w-40 bg-green-600 text-white rounded-lg py-2 hover:bg-green-700 transition text-sm font-medium uppercase tracking-wider flex items-center justify-center ${
                formLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={formLoading}
            >
              {formLoading ? (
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
              {formLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditResident;