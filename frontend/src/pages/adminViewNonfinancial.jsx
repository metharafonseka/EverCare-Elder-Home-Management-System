import { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminViewNonFinancial() {
  const [searchTerm, setSearchTerm] = useState('');
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/non-financial/contributions');
        console.log('Fetched Contributions:', response.data); 
        setContributions(response.data);
      } catch (err) {
        setError('Failed to fetch contributions.');
        console.error('Error fetching contributions:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContributions();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contribution?')) {
      try {
        await axios.delete(`http://localhost:5000/api/non-financial/contributions/${id}`);
        setContributions(contributions.filter((c) => c._id !== id));
        setSuccessMessage('Record successfully deleted!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        setError('Failed to delete contribution.');
        console.error('Error deleting contribution:', err);
      }
    }
  };

  const handleEdit = (id) => navigate(`/nonFinUpdate/${id}`);

  const filteredContributions = contributions.filter((c) =>
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.contributionId.toString().includes(searchTerm)
  );

 
  const formatTypeOfContribution = (type) => {
    if (!type) return '-';
    if (typeof type === 'string') {
    
      try {
        const parsed = JSON.parse(type);
        if (Array.isArray(parsed)) {
          return parsed.map(item => `${item.type || 'Unknown'}: ${item.quantity || 'N/A'}`).join(', ');
        }
        return type; // If not an array, return the string as is
      } catch {
        return type; // If parsing fails, treat as plain string
      }
    }
    if (Array.isArray(type)) {
      return type.map(item => `${item.type || 'Unknown'}: ${item.quantity || 'N/A'}`).join(', ');
    }
    return String(type); 
  };

  
  const formatQuantity = (quantity, typeOfContribution) => {
    if (quantity !== undefined && quantity !== null) return quantity;
    // If quantity is missing, try to extract from typeOfContribution array
    if (Array.isArray(typeOfContribution)) {
      const total = typeOfContribution.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0);
      return total > 0 ? total : '-';
    }
    return '-';
  };

  if (loading) return <div className="text-center p-8 text-gray-600 text-lg">Loading...</div>;
  if (error) return <div className="text-center p-8 text-red-500 text-lg">{error}</div>;

  return (
    <div className="container mx-auto p-8 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow-md p-8 border border-gray-200">
        <h2 className="text-3xl font-semibold text-gray-900 mb-8 text-center">
          Non-Financial Contributions
        </h2>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <input
            type="text"
            placeholder="Search by Name or Contribution ID..."
            className="w-full md:w-1/2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium">
            Generate Report
          </button>
        </div>
        {successMessage && (
          <div className="bg-green-200 text-green-700 p-3 rounded-lg text-center mb-4">
            {successMessage}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-200 text-gray-700 text-xs uppercase tracking-wider border-b border-gray-300">
                {['Contribution ID', 'Name', 'Contact No', 'Email', 'Country', 'Address', 'Special Note', 'Contribution', 'Total Quantity', 'Actions'].map((header, idx) => (
                  <th key={idx} className="p-4 border-r border-gray-300 font-semibold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredContributions.length > 0 ? (
                filteredContributions.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50 border-b border-gray-300 transition-colors text-sm text-gray-800">
                    <td className="p-4 border-r border-gray-300">{c.contributionId}</td>
                    <td className="p-4 border-r border-gray-300">{c.fullName}</td>
                    <td className="p-4 border-r border-gray-300">{c.contactNo}</td>
                    <td className="p-4 border-r border-gray-300">{c.email}</td>
                    <td className="p-4 border-r border-gray-300">{c.country || '-'}</td>
                    <td className="p-4 border-r border-gray-300">{c.address || '-'}</td>
                    <td className="p-4 border-r border-gray-300">{c.specialNote || '-'}</td>
                    <td className="p-4 border-r border-gray-300">{formatTypeOfContribution(c.typeOfContribution)}</td>
                    <td className="p-4 border-r border-gray-300">{formatQuantity(c.quantity, c.typeOfContribution)}</td>
                    <td className="p-4 flex space-x-3 items-center justify-center">
                      <FaEdit className="text-blue-600 hover:text-blue-800 cursor-pointer text-lg" onClick={() => handleEdit(c._id)} />
                      <FaTrash className="text-red-500 hover:text-red-700 cursor-pointer text-lg" onClick={() => handleDelete(c._id)} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="p-4 text-center text-gray-500 text-sm border-t border-gray-300">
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

export default AdminViewNonFinancial;