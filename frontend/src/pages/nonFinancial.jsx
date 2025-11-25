import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function NonFinancial() {
  const [formData, setFormData] = useState({
    fullName: '',
    contactNo: '',
    email: '',
    country: '',
    address: '',
    specialNote: '',
    typeOfContribution: [],
  });

  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ contactNo: '' });

  const navigate = useNavigate();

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

    if (formData.contactNo.length !== 10) {
      return;
    }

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
    let timer;
    if (message) {
      timer = setTimeout(() => {
        setMessage('');
        navigate('/admin/non-financial-contributions');
      }, 5000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [message, navigate])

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
                ? 'Non-Financial Contribution Recorded Successfully'
                : message}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 border border-gray-400 w-full max-w-2xl shadow-lg">
        <h2 className="text-lg font-bold mb-6 text-center text-navy-800 uppercase tracking-widest border-b border-gray-400 pb-2">
          Non-Financial Contribution Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="border-b border-gray-400 pb-4">
            <h3 className="text-sm font-semibold text-navy-800 mb-3 uppercase tracking-wide">
             Contributor Information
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
                  className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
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
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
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
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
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
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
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
                    className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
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
                  className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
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
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-800 mb-1">
                  Type of Contribution <span className="text-red-600">*</span>
                </label>
                <div className="space-y-4">
                  {contributionTypes.map((type, index) => {
                    const selectedItem = formData.typeOfContribution.find((item) => item.type === type);
                    return (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            name={`typeOfContributionCheckbox-${type}`}
                            value={type}
                            checked={!!selectedItem}
                            onChange={handleChange}
                            className="h-5 w-5 text-navy-600 border-gray-400 rounded focus:ring-navy-500"
                            required={formData.typeOfContribution.length === 0}
                          />
                          <label className="text-xs font-medium text-gray-800">
                            {type}
                          </label>
                        </div>
                        <input
                          type="number"
                          name={`typeOfContributionQuantity-${type}`}
                          value={selectedItem ? selectedItem.quantity : ''}
                          onChange={handleChange}
                          className="w-24 p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 text-xs transition"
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
              className="w-32 bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-600 transition text-xs font-medium uppercase tracking-wider"
              onClick={() => {
                setFormData({
                  fullName: '',
                  contactNo: '',
                  email: '',
                  country: '',
                  address: '',
                  specialNote: '',
                  typeOfContribution: [],
                });
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-32 bg-green-600 text-white rounded-lg py-2 hover:bg-green-700 transition text-xs font-medium uppercase tracking-wider"
            >
              Contribute
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NonFinancial;
