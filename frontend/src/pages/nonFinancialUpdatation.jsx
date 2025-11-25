import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const ContributionForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    contactNo: '',
    email: '',
    country: '',
    address: '',
    specialNote: '',
    quantity: 0,
  });
  const [selectedContributions, setSelectedContributions] = useState([]);
  const [initialFormData, setInitialFormData] = useState(null); // New state for initial form data
  const [initialContributions, setInitialContributions] = useState([]); // New state for initial contributions
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errors, setErrors] = useState({ contactNo: '' });

  const contributionTypes = ['Clothing', 'Food Supplies', 'Medical Supplies', 'Other'];

  useEffect(() => {
    if (id) {
      setLoading(true);
      const fetchContribution = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/api/non-financial/contributions/${id}`);
          const data = response.data;
          console.log('Fetched Data:', data);

          let initialContributions = [];
          if (data.typeOfContribution) {
            if (Array.isArray(data.typeOfContribution)) {
              initialContributions = data.typeOfContribution.map(item => ({
                type: item.type || String(item),
                quantity: item.quantity || (data.quantity / data.typeOfContribution.length) || 0,
              }));
            } else if (typeof data.typeOfContribution === 'string') {
              const types = data.typeOfContribution.split(', ');
              initialContributions = types.map(type => ({
                type: type.trim(),
                quantity: data.quantity / types.length || 0,
              }));
            } else {
              initialContributions = [{ type: String(data.typeOfContribution), quantity: data.quantity || 0 }];
            }
          }

          const initialForm = {
            fullName: data.fullName || '',
            contactNo: data.contactNo || '',
            email: data.email || '',
            country: data.country || '',
            address: data.address || '',
            specialNote: data.specialNote || '',
            quantity: data.quantity || 0,
          };

          setFormData(initialForm);
          setSelectedContributions(initialContributions);
          setInitialFormData(initialForm); // Store initial form data
          setInitialContributions(initialContributions); // Store initial contributions
          setLoading(false);
        } catch (err) {
          setError('Failed to fetch contribution data.');
          console.error('Error fetching contribution:', err);
          setLoading(false);
        }
      };
      fetchContribution();
    }
  }, [id]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        navigate('/admin/non-financial-contributions');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'contactNo') {
      const numericValue = value.replace(/\D/g, '');
      const limitedValue = numericValue.slice(0, 10);
      setFormData((prevData) => ({
        ...prevData,
        [name]: limitedValue,
      }));
      if (limitedValue.length > 0 && limitedValue.length !== 10) {
        setErrors({ ...errors, contactNo: 'Contact number must be exactly 10 digits' });
      } else {
        setErrors({ ...errors, contactNo: '' });
      }
    } else if (name.startsWith('typeOfContributionCheckbox')) {
      const contributionType = value;
      if (checked) {
        setSelectedContributions([...selectedContributions, { type: contributionType, quantity: '' }]);
      } else {
        setSelectedContributions(selectedContributions.filter((item) => item.type !== contributionType));
      }
    } else if (name.startsWith('typeOfContributionQuantity')) {
      const contributionType = name.replace('typeOfContributionQuantity-', '');
      const updatedContributions = selectedContributions.map((item) =>
        item.type === contributionType ? { ...item, quantity: value } : item
      );
      setSelectedContributions(updatedContributions);
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleCancel = () => {
    if (initialFormData && initialContributions) {
      setFormData(initialFormData); // Reset formData to initial values
      setSelectedContributions(initialContributions); // Reset selectedContributions to initial values
      setErrors({ contactNo: '' }); // Clear any validation errors
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Prevent submission if contactNo isn't exactly 10 digits
    if (formData.contactNo.length !== 10) {
      // Error is already set under the field via handleChange; just return to block submission
      return;
    }

    // Validate typeOfContribution
    if (selectedContributions.length === 0) {
      alert('Please select at least one contribution type.');
      return;
    }
    if (selectedContributions.some(item => !item.quantity || parseInt(item.quantity) <= 0)) {
      alert('Please provide a valid quantity (greater than 0) for all selected contribution types.');
      return;
    }

    
    if (!formData.fullName || !formData.email) {
      alert('Please fill in all required fields.');
      return;
    }

    const totalQuantity = selectedContributions.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0);

    const submissionData = {
      fullName: formData.fullName,
      contactNo: formData.contactNo,
      email: formData.email,
      country: formData.country,
      address: formData.address,
      specialNote: formData.specialNote,
      typeOfContribution: selectedContributions.map(item => ({
        type: item.type,
        quantity: parseInt(item.quantity),
      })),
      quantity: totalQuantity,
    };

    console.log('Submission Data:', submissionData);

    if (id) {
      axios.put(`http://localhost:5000/api/non-financial/contributions/${id}`, submissionData)
        .then(() => {
          setSuccessMessage('Contribution updated successfully!');
        })
        .catch((err) => {
          console.error('Error updating contribution:', err.response?.data || err);
          setError(`Failed to update contribution: ${err.response?.data?.message || err.message}`);
        });
    }
  };

  if (loading) {
    return <div className="text-center p-6 text-gray-700 text-xs font-semibold">Loading...</div>;
  }
  if (error) {
    return (
      <div className="text-center p-6 text-red-500 text-xs font-semibold">
        {error}
        <button
          onClick={() => setError(null)}
          className="ml-4 text-xs text-blue-500 hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center p-6">
      {successMessage && (
        <div className="w-full max-w-2xl mb-4">
          <div className="p-3 rounded-lg text-center bg-green-200 text-green-700">
            <p className="text-xs font-semibold tracking-wide">{successMessage}</p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 border border-gray-300 w-full max-w-2xl shadow-sm">
        <h2 className="text-lg font-semibold mb-6 text-center text-gray-900 uppercase tracking-widest border-b border-gray-200 pb-2">
          Edit Non-Financial Contribution
        </h2>

        <form onSubmit={handleSubmit} className="space-y-アク6">
          <div className="border-b border-gray-200 pb-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wide">
              Contributor Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Full Name/Organization Name <span className="text-red-500">*</span>
                </label>
                <input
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
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                    placeholder="Enter Email"
                    type="email"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                    placeholder="Enter Country"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 text-xs transition"
                    placeholder="Enter Address"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Special Note
                </label>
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
                    const selectedItem = selectedContributions.find((item) => item.type === type);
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
                            required={selectedContributions.length === 0}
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
              onClick={handleCancel} // Updated to use handleCancel
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-32 bg-green-600 text-white rounded-md py-2 hover:bg-green-700 transition text-xs font-medium uppercase tracking-wider"
            >
              Edit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContributionForm;