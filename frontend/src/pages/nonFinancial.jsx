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
    typeOfContribution: [], // Array of { type, quantity }
  });

  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ contactNo: '' });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'contactNo') {
      const numericValue = value.replace(/\D/g, '');
      const limitedValue = numericValue.slice(0, 10);
      setFormData({ ...formData, [name]: limitedValue });
      if (limitedValue.length > 0 && limitedValue.length !== 10) {
        setErrors({ ...errors, contactNo: 'Contact number must be exactly 10 digits' });
      } else {
        setErrors({ ...errors, contactNo: '' });
      }
    } else if (name.startsWith('typeOfContributionCheckbox')) {
      const contributionType = value;
      const updatedTypes = checked
        ? [...formData.typeOfContribution, { type: contributionType, quantity: '' }]
        : formData.typeOfContribution.filter((item) => item.type !== contributionType);
      setFormData({ ...formData, typeOfContribution: updatedTypes });
    } else if (name.startsWith('typeOfContributionQuantity')) {
      const contributionType = name.replace('typeOfContributionQuantity-', '');
      const updatedTypes = formData.typeOfContribution.map((item) =>
        item.type === contributionType ? { ...item, quantity: value } : item
      );
      setFormData({ ...formData, typeOfContribution: updatedTypes });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent submission if contactNo isn't exactly 10 digits
    if (formData.contactNo.length !== 10) {
     
      return;
    }

    // Validate typeOfContribution
    if (formData.typeOfContribution.length === 0) {
      setMessage('Please select at least one contribution type.');
      return;
    }
    if (formData.typeOfContribution.some(item => !item.quantity || parseInt(item.quantity) <= 0)) {
      setMessage('Please provide a valid quantity (greater than 0) for all selected contribution types.');
      return;
    }

   
    if (!formData.fullName || !formData.email) {
      setMessage('Please fill in all required fields.');
      return;
    }

    console.log('Form Data:', formData);
    setMessage('Submitting...');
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
        typeOfContribution: [],
      });
      setErrors({ contactNo: '' });
    } catch (error) {
      console.error('Submission Error:', error.response?.data);
      setMessage(error.response?.data?.message || 'Failed to submit contribution');
    }
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const contributionTypes = [
    'Clothing',
    'Food Supplies',
    'Medical Supplies',
    'Other',
  ];

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center p-6">
      {message && (
        <div className="w-full max-w-2xl mb-4">
          <div
            className={`p-3 rounded-lg text-center ${
              message.includes('successfully')
                ? 'bg-green-200 text-green-700'
                : message === 'Submitting...'
                ? 'bg-blue-200 text-blue-700'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <p className="text-xs font-semibold tracking-wide">
              {message.includes('successfully')
                ? 'Non - Financial Contribution Recorded Successfully'
                : message}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 border border-gray-300 w-full max-w-2xl shadow-sm">
        <h2 className="text-lg font-semibold mb-6 text-center text-gray-900 uppercase tracking-widest border-b border-gray-200 pb-2">
          Non-Financial Contribution Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wide">
              Your Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Full Name/Organization Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                  placeholder="Enter Full Name or Organization"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Contact No <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="contactNo"
                    value={formData.contactNo}
                    onChange={handleChange}
                    maxLength="10"
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                    placeholder="Enter Contact No (10 digits)"
                    required
                  />
                  {errors.contactNo && (
                    <p className="text-xs text-red-500 mt-1">{errors.contactNo}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                    placeholder="Enter Email"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                    placeholder="Enter Country"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                    placeholder="Enter Address"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Special Note</label>
                <textarea
                  name="specialNote"
                  value={formData.specialNote}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                  placeholder="Enter Special Note (Optional)"
                  rows="2"
                />
              </div>
            </div>
          </div>

          <div className="pb-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wide">
              Contribution Information
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Type of Contribution <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {contributionTypes.map((type, index) => {
                    const selectedItem = formData.typeOfContribution.find((item) => item.type === type);
                    return (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            name={`typeOfContributionCheckbox-${type}`}
                            value={type}
                            checked={!!selectedItem}
                            onChange={handleChange}
                            className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                            required={formData.typeOfContribution.length === 0}
                          />
                          <label className="ml-2 text-xs font-medium text-gray-700">
                            {type}
                          </label>
                        </div>
                        <input
                          type="number"
                          name={`typeOfContributionQuantity-${type}`}
                          value={selectedItem ? selectedItem.quantity : ''}
                          onChange={handleChange}
                          className="w-20 p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                          placeholder="Qty"
                          disabled={!selectedItem}
                          required={!!selectedItem}
                          min="1"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-6">
            <button
              type="button"
              className="w-32 bg-blue-600 text-white rounded-md py-2 hover:bg-blue-700 transition text-xs font-medium uppercase tracking-wider"
              onClick={() => setFormData({
                fullName: '',
                contactNo: '',
                email: '',
                country: '',
                address: '',
                specialNote: '',
                typeOfContribution: [],
              })}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-32 bg-green-600 text-white rounded-md py-2 hover:bg-green-700 transition text-xs font-medium uppercase tracking-wider"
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