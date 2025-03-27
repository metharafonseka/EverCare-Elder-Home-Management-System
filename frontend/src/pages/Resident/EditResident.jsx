import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function EditResident() {
  const { residentId } = useParams();
  const navigate = useNavigate();
  const [resident, setResident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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

  useEffect(() => {
    const fetchResident = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/residents/${residentId}`);
        if (!response.ok) throw new Error('Failed to fetch resident');
        const data = await response.json();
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
        setError(err.message);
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

    const formDataToSend = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null) {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      const response = await fetch(`http://localhost:5000/api/residents/${residentId}`, {
        method: 'PUT',
        body: formDataToSend,
      });

      if (!response.ok) throw new Error('Failed to update resident');
      const result = await response.json();
      console.log('Update successful:', result);
      navigate('/residentList');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-gray-600 text-lg">Loading...</div>
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-red-600 text-lg">Error: {error}</div>
    </div>
  );
  if (!resident) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-gray-600 text-lg">No resident found</div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Edit Resident</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.fullName ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth <span className="text-red-500">*</span></label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.dob ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Gender <span className="text-red-500">*</span></label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.gender ? "border-red-500" : "border-gray-300"}`}
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender}</p>}
        </div>

        {/* Phone Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.phoneNumber ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Address <span className="text-red-500">*</span></label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y ${errors.address ? "border-red-500" : "border-gray-300"}`}
            rows="3"
          />
          {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
        </div>

        {/* Photo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
          <input
            type="file"
            name="photo"
            accept="image/*"
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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

        {/* Family Contact Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Family Contact Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="familyContactName"
            value={formData.familyContactName}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.familyContactName ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.familyContactName && <p className="text-red-500 text-xs mt-1">{errors.familyContactName}</p>}
        </div>

        {/* Family Contact Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Family Contact Phone <span className="text-red-500">*</span></label>
          <input
            type="tel"
            name="familyContactPhone"
            value={formData.familyContactPhone}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.familyContactPhone ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.familyContactPhone && <p className="text-red-500 text-xs mt-1">{errors.familyContactPhone}</p>}
        </div>

        {/* Relationship */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Relationship <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="relationshipToResident"
            value={formData.relationshipToResident}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.relationshipToResident ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.relationshipToResident && <p className="text-red-500 text-xs mt-1">{errors.relationshipToResident}</p>}
        </div>

        {/* Family Contact Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Family Contact Email <span className="text-red-500">*</span></label>
          <input
            type="email"
            name="familyContactEmail"
            value={formData.familyContactEmail}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.familyContactEmail ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.familyContactEmail && <p className="text-red-500 text-xs mt-1">{errors.familyContactEmail}</p>}
        </div>

        {/* Room Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Room Number <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="roomNumber"
            value={formData.roomNumber}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.roomNumber ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.roomNumber && <p className="text-red-500 text-xs mt-1">{errors.roomNumber}</p>}
        </div>

        {/* Bed Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bed Number <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="bedNumber"
            value={formData.bedNumber}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.bedNumber ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.bedNumber && <p className="text-red-500 text-xs mt-1">{errors.bedNumber}</p>}
        </div>

        {/* Date of Admission */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date of Admission <span className="text-red-500">*</span></label>
          <input
            type="date"
            name="dateOfAdmission"
            value={formData.dateOfAdmission}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.dateOfAdmission ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.dateOfAdmission && <p className="text-red-500 text-xs mt-1">{errors.dateOfAdmission}</p>}
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-150"
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={() => navigate('/residentList')}
            className="px-6 py-2 bg-gray-500 text-white font-medium rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition duration-150"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditResident;