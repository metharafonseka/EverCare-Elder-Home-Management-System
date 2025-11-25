import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [formData, setFormData] = useState({
    fullName: '',
    contactNo: '',
    email: '',
    country: '',
    address: '',
    specialNote: '',
    amount: '',
    creditCardNo: '',
  });

  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ contactNo: '', creditCardNo: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'creditCardNo') {
      const numericValue = value.replace(/\D/g, '');
      const limitedValue = numericValue.slice(0, 16);
      setFormData({ ...formData, [name]: limitedValue });
      if (limitedValue.length > 0 && limitedValue.length !== 16) {
        setErrors({ ...errors, creditCardNo: 'Credit card number must be exactly 16 digits' });
      } else {
        setErrors({ ...errors, creditCardNo: '' });
      }
    } else if (name === 'contactNo') {
      const numericValue = value.replace(/\D/g, '');
      const limitedValue = numericValue.slice(0, 10);
      setFormData({ ...formData, [name]: limitedValue });
      if (limitedValue.length > 0 && limitedValue.length !== 10) {
        setErrors({ ...errors, contactNo: 'Contact number must be exactly 10 digits' });
      } else {
        setErrors({ ...errors, contactNo: '' });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.contactNo.length !== 10 || formData.creditCardNo.length !== 16) {
      return;
    }

    if (!formData.fullName || !formData.email || !formData.amount) {
      setMessage('Please fill in all required fields.');
      return;
    }

    console.log('Form Data:', formData);
    setMessage('Submitting...');
    try {
      const response = await axios.post('http://localhost:5000/api/financial/contributions', formData);
      setMessage(response.data.message);
      setFormData({
        fullName: '',
        contactNo: '',
        email: '',
        country: '',
        address: '',
        specialNote: '',
        amount: '',
        creditCardNo: '',
      });
      setErrors({ contactNo: '', creditCardNo: '' });
    } catch (error) {
      console.error('Submission Error:', error.message);
      if (error.code === 'ERR_CONNECTION_REFUSED') {
        setMessage('Failed to connect to the server. Please ensure the backend server is running on http://localhost:5000.');
      } else {
        setMessage(error.response?.data?.message || 'Failed to submit contribution');
      }
    }
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center p-6">
      {message && (
        <div className="w-full max-w-2xl mb-4">
          <div
            className={`p-3 rounded-lg text-center shadow-md ${
              message.includes('successfully')
                ? 'bg-green-200 text-green-800'
                : message === 'Submitting...'
                ? 'bg-blue-200 text-navy-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            <p className="text-xs font-semibold tracking-wide">
              {message.includes('successfully')
                ? 'Financial Contribution Recorded Successfully'
                : message}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 border border-gray-400 w-full max-w-2xl shadow-lg">
        <h2 className="text-lg font-bold mb-6 text-center text-navy-800 uppercase tracking-widest border-b border-gray-400 pb-2">
          Financial Contribution Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="border-b border-gray-400 pb-4">
            <h3 className="text-sm font-semibold text-navy-800 mb-3 uppercase tracking-wide">
              Your Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-800 mb-1">
                  Full Name/Organization Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                  placeholder="Enter Full Name or Organization"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-800 mb-1">
                    Contact No <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="contactNo"
                    value={formData.contactNo}
                    onChange={handleChange}
                    maxLength="10"
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                    placeholder="Enter Contact No (10 digits)"
                    required
                  />
                  {errors.contactNo && (
                    <p className="text-xs text-red-600 mt-1">{errors.contactNo}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-800 mb-1">
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                    placeholder="Enter Email"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-800 mb-1">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                    placeholder="Enter Country"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-800 mb-1">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                    placeholder="Enter Address"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-800 mb-1">Special Note</label>
                <textarea
                  name="specialNote"
                  value={formData.specialNote}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                  placeholder="Enter Special Note (Optional)"
                  rows="2"
                />
              </div>
            </div>
          </div>

          <div className="pb-4">
            <h3 className="text-sm font-semibold text-navy-800 mb-3 uppercase tracking-wide">
              Contribution Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-800 mb-1">
                  Amount <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                  placeholder="Enter Amount"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-800 mb-1">
                  Credit Card No <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="creditCardNo"
                  value={formData.creditCardNo}
                  onChange={handleChange}
                  maxLength="16"
                  className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
                  placeholder="Enter Credit Card No (16 digits)"
                  required
                />
                {errors.creditCardNo && (
                  <p className="text-xs text-red-600 mt-1">{errors.creditCardNo}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-6">
            <button
              type="button"
              className="w-32 bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-600 transition text-xs font-medium uppercase tracking-wider"
              onClick={() => setFormData({
                fullName: '',
                contactNo: '',
                email: '',
                country: '',
                address: '',
                specialNote: '',
                amount: '',
                creditCardNo: '',
              })}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-32 bg-green-600 text-white rounded-lg py-2 hover:bg-green-600 transition text-xs font-medium uppercase tracking-wider"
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
