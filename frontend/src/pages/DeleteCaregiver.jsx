import React, { useState, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useNavigate } from 'react-router-dom';

const DeleteCaregiver = () => {
  const [caregivers, setCaregivers] = useState([]);
  const [filteredCaregivers, setFilteredCaregivers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [showSuccess, setShowSuccess] = useState('');
  const [showError, setShowError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCaregivers();
  }, []);

  const fetchCaregivers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/caregivers');
      setCaregivers(res.data);
      setFilteredCaregivers(res.data);
    } catch (err) {
      console.error('Error fetching caregivers:', err);
      setShowError('Failed to fetch caregivers');
      setShowSuccess('');
      setTimeout(() => setShowError(''), 3000);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    const filtered = caregivers.filter(
      (caregiver) =>
        caregiver.name.toLowerCase().includes(term) ||
        caregiver.email.toLowerCase().includes(term) ||
        caregiver.caregiverId.toString().includes(term)
    );
    setFilteredCaregivers(filtered);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this caregiver?')) {
      try {
        await axios.delete(`http://localhost:5000/api/caregivers/${id}`);
        setCaregivers(caregivers.filter((caregiver) => caregiver._id !== id));
        setFilteredCaregivers(
          filteredCaregivers.filter((caregiver) => caregiver._id !== id)
        );
        setShowSuccess('Caregiver deleted successfully');
        setShowError('');
        setTimeout(() => setShowSuccess(''), 3000);
      } catch (err) {
        console.error('Error deleting caregiver:', err);
        setShowError('Failed to delete caregiver');
        setShowSuccess('');
        setTimeout(() => setShowError(''), 3000);
      }
    }
  };

  const handleEdit = (caregiver) => {
    setEditingId(caregiver._id);
    setEditData({ ...caregiver });
  };

  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`http://localhost:5000/api/caregivers/${editingId}`, editData);
      setCaregivers(
        caregivers.map((caregiver) =>
          caregiver._id === editingId ? editData : caregiver
        )
      );
      setFilteredCaregivers(
        filteredCaregivers.map((caregiver) =>
          caregiver._id === editingId ? editData : caregiver
        )
      );
      setEditingId(null);
      setShowSuccess('Caregiver updated successfully');
      setShowError('');
      setTimeout(() => setShowSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating caregiver:', err);
      setShowError('Failed to update caregiver');
      setShowSuccess('');
      setTimeout(() => setShowError(''), 3000);
    }
  };

  const generatePDFReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Define color scheme to match the report style
    const green600 = [34, 197, 94]; // Table header color
    const green100 = [209, 250, 229]; // Border color
    const green50 = [240, 253, 244]; // Hover background
    const white = [255, 255, 255]; // Background
    const textColor = [55, 65, 81]; // Gray-700 for text

    // Common header rendering function
    const renderHeader = (pageNumber) => {
      if (pageNumber === 1) {
        // First page header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(24);
        doc.setTextColor(...green600);
        doc.text('EverCare', 14, 20);
        doc.setTextColor(...textColor);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);

        const reportTitle = 'Caregiver List Report';
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        const reportTitleWidth = doc.getTextWidth(reportTitle);
        doc.text(reportTitle, (pageWidth - reportTitleWidth) / 2, 35);

        const dateGenerated = `Date Generated: ${new Date().toLocaleDateString()}`;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(dateGenerated, 14, 50);

        const filtersText = 'Filters Applied: None';
        doc.text(filtersText, 14, 60);

        // Add separator line
        doc.setLineWidth(0.25);
        doc.setDrawColor(55, 65, 81);
        doc.line(14, 65, pageWidth - 14, 65);
        return 70; // Start content after separator
      } else {
        // Subsequent pages: minimal header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...green600);
        doc.text('EverCare', 14, 15);
        doc.setFontSize(10);
        doc.setTextColor(...textColor);
        doc.text('Caregiver List Report (Continued)', 14, 22);
        return 30; // Start content closer to top
      }
    };

    // Table for caregivers
    autoTable(doc, {
      head: [
        [
          "Caregiver ID",
          "Name",
          "Age",
          "Phone Number",
          "Email",
          "Gender",
          "Arrival Date",
          "Address"
        ],
      ],
      body: caregivers.map((caregiver) => [
        caregiver.caregiverId,
        caregiver.name,
        caregiver.age,
        caregiver.phoneNumber,
        caregiver.email,
        caregiver.gender,
        new Date(caregiver.arrivalDate).toLocaleDateString(),
        caregiver.address
      ]),
      startY: renderHeader(1),
      theme: 'grid',
      styles: { fontSize: 9, textColor: textColor, font: 'helvetica', fillColor: white, lineColor: green100, lineWidth: 0.1 },
      headStyles: { fillColor: green600, textColor: white, fontStyle: 'bold', lineColor: green100, lineWidth: 0.1 },
      alternateRowStyles: { fillColor: green50 },
      bodyStyles: { lineColor: green100, lineWidth: 0.1 },
      margin: { top: 70, left: 14, right: 14 },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          data.settings.startY = renderHeader(data.pageNumber);
        }
      },
    });

    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(...textColor);
      doc.setFont('helvetica', 'italic');
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, doc.internal.pageSize.getHeight() - 10);
      doc.text('EverCare Elder Home', 14, doc.internal.pageSize.getHeight() - 10);
    }

    doc.save("caregiver_list_report.pdf");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-green-800">Admin Caregiver Dashboard</h2>
            <p className="mt-2 text-sm text-green-600">Manage and review all caregivers</p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
            <div className="flex gap-4">
              <button
                onClick={() => navigate("/addCaregiver")}
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-sm font-medium flex items-center"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add New Caregiver
              </button>
              <button
                onClick={generatePDFReport}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium flex items-center"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Generate Report
              </button>
            </div>
            <div className="w-full lg:w-1/3">
              <input
                type="text"
                placeholder="Search by Name, Email, or Caregiver ID..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {showSuccess && (
            <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-lg">
              {showSuccess}
            </div>
          )}
          {showError && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-lg">
              {showError}
            </div>
          )}

          {filteredCaregivers.length === 0 ? (
            <div className="text-center text-gray-500 text-sm p-6">
              No caregivers found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-green-100">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-green-600 text-white text-xs uppercase tracking-wider">
                    <th className="p-4 font-semibold">Caregiver ID</th>
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Age</th>
                    <th className="p-4 font-semibold">Phone Number</th>
                    <th className="p-4 font-semibold">Email</th>
                    <th className="p-4 font-semibold">Gender</th>
                    <th className="p-4 font-semibold">Arrival Date</th>
                    <th className="p-4 font-semibold">Address</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCaregivers.map((caregiver) => (
                    <tr
                      key={caregiver._id}
                      className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700"
                    >
                      {editingId === caregiver._id ? (
                        <>
                          <td className="p-4 border border-green-200">{caregiver.caregiverId}</td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="text"
                              name="name"
                              value={editData.name}
                              onChange={handleChange}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="number"
                              name="age"
                              value={editData.age}
                              onChange={handleChange}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="text"
                              name="phoneNumber"
                              value={editData.phoneNumber}
                              onChange={handleChange}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="email"
                              name="email"
                              value={editData.email}
                              onChange={handleChange}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="text"
                              name="gender"
                              value={editData.gender}
                              onChange={handleChange}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="date"
                              name="arrivalDate"
                              value={editData.arrivalDate}
                              onChange={handleChange}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <input
                              type="text"
                              name="address"
                              value={editData.address}
                              onChange={handleChange}
                              className="w-full border rounded p-2 text-sm"
                            />
                          </td>
                          <td className="p-4 border border-green-200">
                            <div className="flex space-x-3">
                              <button
                                onClick={handleUpdate}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 hover:scale-105"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-gray-500 hover:bg-gray-600 hover:scale-105"
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="p-4 border border-green-200">{caregiver.caregiverId}</td>
                          <td className="p-4 border border-green-200">{caregiver.name}</td>
                          <td className="p-4 border border-green-200">{caregiver.age}</td>
                          <td className="p-4 border border-green-200">{caregiver.phoneNumber}</td>
                          <td className="p-4 border border-green-200">{caregiver.email}</td>
                          <td className="p-4 border border-green-200">{caregiver.gender}</td>
                          <td className="p-4 border border-green-200">
                            {new Date(caregiver.arrivalDate).toLocaleDateString()}
                          </td>
                          <td className="p-4 border border-green-200">{caregiver.address}</td>
                          <td className="p-4 border border-green-200">
                            <div className="flex space-x-3">
                              <button
                                onClick={() => handleEdit(caregiver)}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 hover:scale-105"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(caregiver._id)}
                                className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-red-500 hover:bg-red-600 hover:scale-105"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteCaregiver;