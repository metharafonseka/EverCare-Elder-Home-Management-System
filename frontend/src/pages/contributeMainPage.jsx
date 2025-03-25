import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ContributionButtons = () => {
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (type) => {
    if (type === 'Non-Financial Contribution') {
      navigate('/nonfin');
    } else if (type === 'Financial Contribution') {
      navigate('/fin');
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white p-8 rounded-lg shadow border">
        <h2 className="text-center text-3xl font-bold text-gray-800">
          Make a Contribution
        </h2>
        <p className="mt-3 text-center text-lg text-gray-500">
          Choose your contribution type:
        </p>
        <div className="flex space-x-6 mt-6">
          <button
            onClick={() => handleSubmit('Financial Contribution')}
            className="w-full py-6 px-6 text-xl text-white bg-teal-600 hover:bg-teal-700 rounded-lg font-semibold transition duration-200 shadow-sm"
          >
            Financial
          </button>
          <button
            onClick={() => handleSubmit('Non-Financial Contribution')}
            className="w-full py-6 px-6 text-xl text-white bg-yellow-600 hover:bg-yellow-700 rounded-lg font-semibold transition duration-200 shadow-sm"
          >
            Non-Financial
          </button>
        </div>
        {message && (
          <p className="mt-6 text-center text-lg text-green-700">{message}</p>
        )}
      </div>
    </div>
  );
};

export default ContributionButtons;