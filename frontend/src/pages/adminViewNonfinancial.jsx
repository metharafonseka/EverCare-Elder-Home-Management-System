import { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import axios from 'axios';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [contributions, setContributions] = useState([]); // State to hold fetched contributions
  const [loading, setLoading] = useState(true); // State for loading status
  const [error, setError] = useState(null); // State for error handling

  // Fetch contributions when the component mounts
  useEffect(() => {
    const fetchContributions = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/non-financial/contributions');
        setContributions(response.data); // Update state with fetched data
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch contributions. Please try again later.');
        console.error('Error fetching contributions:', err); // Log error for debugging
        setLoading(false);
      }
    };

    fetchContributions();
  }, []); // Empty dependency array means this runs once on mount

  // Handle delete contribution
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contribution?')) {
      try {
        await axios.delete(`http://localhost:5000/api/non-financial/contributions/${id}`);
        // Update the contributions state by filtering out the deleted item
        setContributions(contributions.filter((contribution) => contribution._id !== id));
        console.log('Contribution deleted successfully');
      } catch (err) {
        setError('Failed to delete contribution. Please try again later.');
        console.error('Error deleting contribution:', err);
      }
    }
  };

  // Filter contributions based on search term
  const filteredContributions = contributions.filter((contribution) =>
    (contribution.fullName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (contribution._id?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  // Handle loading and error states
  if (loading) {
    return <div className="text-center p-8">Loading...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-8 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow-lg p-8">
        {/* Title */}
        <h2 className="text-3xl font-semibold text-gray-800 mb-8 text-center">
          Non-Financial Contributions
        </h2>

        {/* Search and Generate Report Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <input
            type="text"
            placeholder="Search by Name or ID..."
            className="w-full md:w-1/2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200">
            Generate Report
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-200 text-gray-700 text-xs uppercase tracking-wider">
                <th className="p-3 border-b whitespace-nowrap">Contribution ID</th>
                <th className="p-3 border-b whitespace-nowrap">Name</th>
                <th className="p-3 border-b whitespace-nowrap">Contact No</th>
                <th className="p-3 border-b whitespace-nowrap">Email</th>
                <th className="p-3 border-b whitespace-nowrap">Country</th>
                <th className="p-3 border-b whitespace-nowrap">Address</th>
                <th className="p-3 border-b whitespace-nowrap">Special Note</th>
                <th className="p-3 border-b whitespace-nowrap">Type</th>
                <th className="p-3 border-b whitespace-nowrap">Quantity</th>
                <th className="p-3 border-b whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredContributions.length > 0 ? (
                filteredContributions.map((contribution) => (
                  <tr key={contribution._id} className="hover:bg-gray-50 border-b transition-colors">
                    <td className="p-3">{contribution._id}</td>
                    <td className="p-3">{contribution.fullName}</td>
                    <td className="p-3">{contribution.contactNo}</td>
                    <td className="p-3">{contribution.email}</td>
                    <td className="p-3">{contribution.country || 'N/A'}</td>
                    <td className="p-3">{contribution.address || 'N/A'}</td>
                    <td className="p-3">{contribution.specialNote || 'N/A'}</td>
                    <td className="p-3">{contribution.typeOfContribution}</td>
                    <td className="p-3">{contribution.quantity}</td>
                    <td className="p-3 flex space-x-3">
                      <FaEdit className="text-blue-600 hover:text-blue-800 cursor-pointer" />
                      <FaTrash
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                        onClick={() => handleDelete(contribution._id)} // Add delete handler
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="p-3 text-center text-gray-500">
                  No contributions found.
                </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;