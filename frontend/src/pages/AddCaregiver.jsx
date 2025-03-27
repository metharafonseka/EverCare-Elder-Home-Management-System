import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AddCaregiver = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [arrivalDate, setArrivalDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/caregivers', {
        name,
        age,
        phoneNumber: phone,
        email,
        gender,
        arrivalDate,
        address,
      });
      setSuccess('Caregiver added successfully');
      setError('');
      setShowSuccess(true);
      setShowError(false);
    } catch (err) {
      setError('Failed to add caregiver');
      setSuccess('');
      setShowError(true);
      setShowSuccess(false);
    }
  };

  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => setShowError(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showError]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-blue-50 flex items-center justify-center p-6">
      <div className="absolute top-6 w-full max-w-3xl px-6">
        {error && showError && (
          <div className="bg-red-100 text-red-600 text-sm font-medium px-6 py-3 rounded-lg shadow-lg flex items-center justify-between mb-6">
            <span>{error}</span>
            <button onClick={() => setShowError(false)} className="text-blue-600 font-bold text-lg">✕</button>
          </div>
        )}
        {success && showSuccess && (
          <div className="bg-green-100 text-green-600 text-sm font-medium px-6 py-3 rounded-lg shadow-lg flex items-center justify-between mb-6">
            <span className="flex items-center">
              <span className="mr-2 text-green-600">✔</span> {success}
            </span>
            <button onClick={() => setShowSuccess(false)} className="text-blue-600 font-bold text-lg">✕</button>
          </div>
        )}
      </div>
      <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-xl p-8 w-full max-w-3xl mt-20">
        <h2 className="text-3xl font-semibold text-gray-900 mb-8 text-center">Add Caregiver</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="mb-6">
              <label className="block text-gray-600 text-sm font-medium mb-2">Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200"
              />
            </div>
            <div className="mb-6">
              <label className="block text-gray-600 text-sm font-medium mb-2">Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200"
              />
            </div>
            <div className="mb-6">
              <label className="block text-gray-600 text-sm font-medium mb-2">Phone Number</label>
              <input 
                type="tel" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
                required 
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200"
              />
            </div>
          </div>
          <div>
            <div className="mb-6">
              <label className="block text-gray-600 text-sm font-medium mb-2">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200"
              >
                <option value="" disabled>Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div className="mb-6">
              <label className="block text-gray-600 text-sm font-medium mb-2">Age</label>
              <input 
                type="number" 
                value={age} 
                onChange={(e) => setAge(e.target.value)} 
                required 
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200"
              />
            </div>
            <div className="mb-6">
              <label className="block text-gray-600 text-sm font-medium mb-2">Arrival Date</label>
              <input 
                type="date" 
                value={arrivalDate} 
                onChange={(e) => setArrivalDate(e.target.value)} 
                required 
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200"
              />
            </div>
          </div>
        </div>
        <div className="mb-8">
          <label className="block text-gray-600 text-sm font-medium mb-2">Address</label>
          <textarea 
            value={address} 
            onChange={(e) => setAddress(e.target.value)} 
            required 
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200 resize-y"
          ></textarea>
        </div>
        <button 
          type="submit" 
          className="w-full bg-teal-500 text-white py-3 px-6 rounded-lg hover:bg-teal-600 transition duration-300 font-medium shadow-md"
        >
          Add Caregiver
        </button>
      </form>
    </div>
  );
};

export default AddCaregiver;