import { useState, useEffect } from 'react'; // Added useEffect
import axios from 'axios';

function App() {
  const [formData, setFormData] = useState({
    fullName: '',
    contactNo: '',
    email: '',
    country: '',
    address: '',
    specialNote: '',
    typeOfContribution: '',
    quantity: '',
  });

  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/non-financial/contributions', formData);
      setMessage(response.data.message);
      setFormData({
        fullName: '',
        contactNo: '',
        email: '',
        country: '',
        address: '',
        specialNote: '',
        typeOfContribution: '',
        quantity: '',
      });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to submit contribution');
    }
  };

  // Auto-clear message after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const contributionTypes = [
    'Select Type of Contribution',
    'Clothing',
    'Food Supplies',
    'Medical Supplies',
    'Other',
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-8">
      {/* Message Display Section with Dismiss Button */}
      {message && (
        <div className="w-full max-w-2xl mb-6">
          <div
            className={`p-4 rounded-lg shadow-md flex justify-between items-center ${
              message.includes('successfully')
                ? 'bg-green-100 border border-green-400 text-green-800'
                : 'bg-red-100 border border-red-400 text-red-800'
            }`}
          >
            <p className="text-lg font-semibold">{message}</p>
            <button
              onClick={() => setMessage('')}
              className="text-sm font-medium underline hover:text-gray-600"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Form Section */}
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl border border-gray-200">
        <h2 className="text-2xl font-semibold mb-8 text-center text-gray-800 uppercase tracking-wide">
          Non-Financial Contribution Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Your Information */}
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Your Information</h3>
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2">
                  Full Name/Organization Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="Enter Full Name or Organization"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-2">
                    Contact No <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="contactNo"
                    value={formData.contactNo}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    placeholder="Enter Contact No"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    placeholder="Enter Email"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-2">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    placeholder="Enter Country"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-2">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    placeholder="Enter Address"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2">Special Note</label>
                <textarea
                  name="specialNote"
                  value={formData.specialNote}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="Enter Special Note (Optional)"
                  rows="2"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Contribution Information */}
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Contribution Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2">
                  Type of Contribution <span className="text-red-500">*</span>
                </label>
                <select
                  name="typeOfContribution"
                  value={formData.typeOfContribution}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  required
                >
                  {contributionTypes.map((type, index) => (
                    <option
                      key={index}
                      value={type === 'Select Type of Contribution' ? '' : type}
                      disabled={type === 'Select Type of Contribution'}
                    >
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="Enter Quantity"
                  required
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-center gap-6 mt-8">
            <button
              type="button"
              className="w-48 bg-[#1A3C5E] text-white py-3 rounded-md hover:bg-[#14334D] transition font-semibold uppercase tracking-wider shadow-md border border-[#1A3C5E]"
              onClick={() => setFormData({
                fullName: '',
                contactNo: '',
                email: '',
                country: '',
                address: '',
                specialNote: '',
                typeOfContribution: '',
                quantity: '',
              })}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-48 bg-[#28A745] text-white py-3 rounded-md hover:bg-[#218838] transition font-semibold uppercase tracking-wider shadow-md border border-[#28A745]"
            >
              Contribute
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;