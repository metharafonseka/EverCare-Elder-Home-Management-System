import { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function AdminViewNonFinancial() {
  const [searchTerm, setSearchTerm] = useState('');
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [filterType, setFilterType] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/non-financial/contributions');
        console.log('Fetched Contributions:', response.data);
        // Normalize typeOfContribution to always be an array
        const normalizedData = response.data.map(item => ({
          ...item,
          typeOfContribution: Array.isArray(item.typeOfContribution)
            ? item.typeOfContribution
            : typeof item.typeOfContribution === 'string'
              ? JSON.parse(item.typeOfContribution)
              : [],
        }));
        setContributions(normalizedData);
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

  const formatTypeOfContribution = (type) => {
    if (!type || !Array.isArray(type)) return '-';

    const filteredContributions = filterType === 'All'
      ? type
      : type.filter(item => item.type === filterType);

    if (filteredContributions.length === 0) return '-';

    return filteredContributions
      .map(item => `${item.type || 'Unknown'}: ${item.quantity || 'N/A'}`)
      .join(', ');
  };

  const formatQuantity = (quantity, typeOfContribution) => {
    if (quantity !== undefined && quantity !== null) return quantity;
    if (Array.isArray(typeOfContribution)) {
      const total = typeOfContribution.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0);
      return total > 0 ? total : '-';
    }
    return '-';
  };

  const filteredContributions = contributions.filter((c) => {
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contributionId.toString().includes(searchTerm);

    const matchesFilter = filterType === 'All' ||
      c.typeOfContribution.some(item => item.type === filterType);

    return matchesSearch && matchesFilter;
  });

  const generateReport = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const green600 = [34, 197, 94];
    const green100 = [209, 250, 229];
    const green50 = [240, 253, 244];
    const white = [255, 255, 255];
    const textColor = [55, 65, 81];
    const black = [0, 0, 0];
    const gray800 = [31, 41, 55];

    const renderHeader = (pageNumber) => {
      if (pageNumber === 1) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(24);
        doc.setTextColor(...green600);
        doc.text('EverCare', 14, 20);
        doc.setTextColor(...textColor);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);

        const reportTitle = 'Non-Financial Contribution Report';
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        const pageWidth = doc.internal.pageSize.getWidth();
        const reportTitleWidth = doc.getTextWidth(reportTitle);
        doc.text(reportTitle, (pageWidth - reportTitleWidth) / 2, 35);

        const dateGenerated = `Date Generated: ${new Date().toLocaleDateString()}`;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(dateGenerated, 14, 50);

        const filtersText = `Filters Applied: ${filterType === 'All' && !searchTerm ? 'No filters applied' : (searchTerm ? `Search: ${searchTerm}, ` : '') + (filterType !== 'All' ? `Type: ${filterType}` : '')}`;
        doc.text(filtersText, 14, 60);

        doc.setLineWidth(0.25);
        doc.setDrawColor(55, 65, 81);
        doc.line(14, 65, pageWidth - 14, 65);
        return 70;
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...green600);
        doc.text('EverCare', 14, 15);
        doc.setFontSize(10);
        doc.setTextColor(...textColor);
        doc.text('Non-Financial Contributions Report (Continued)', 14, 22);
        return 30;
      }
    };

    autoTable(doc, {
      head: [['ID', 'Name', 'Contact', 'Email', 'Country', 'Address', 'Note', 'Contribution']],
      body: filteredContributions.map((c) => [
        c.contributionId,
        c.fullName,
        c.contactNo,
        c.email,
        c.country || '-',
        c.address || '-',
        c.specialNote || '-',
        formatTypeOfContribution(c.typeOfContribution),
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

    let yPosition = doc.lastAutoTable.finalY + 12;
    let totalQuantity = 0;
    // Calculate totals dynamically
    const totalsByType = {};
    filteredContributions.forEach(c => {
      c.typeOfContribution.forEach(item => {
        if (item.quantity && (filterType === 'All' || item.type === filterType)) {
          const quantity = parseInt(item.quantity) || 0;
          totalsByType[item.type] = (totalsByType[item.type] || 0) + quantity;
          totalQuantity += quantity;
        }
      });
    });

    if (totalQuantity > 0) {
      if (yPosition > doc.internal.pageSize.getHeight() - 40) {
        doc.addPage();
        yPosition = renderHeader(doc.internal.getCurrentPage());
      }

      doc.setLineWidth(0.25);
      doc.setDrawColor(...gray800);
      doc.line(14, yPosition, doc.internal.pageSize.getWidth() - 14, yPosition);
      yPosition += 6;

      if (filterType === 'All') {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...black);
        doc.text('Contribution Totals by Type:', 14, yPosition);
        yPosition += 10;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor(...gray800);
        Object.entries(totalsByType).forEach(([type, total]) => {
          const text = `${type}: ${total}`;
          const textLines = doc.splitTextToSize(text, 180);
          doc.text(textLines, 20, yPosition);
          yPosition += textLines.length * 8;
        });
      } else {
        const text = `${filterType} Total: ${totalQuantity}`;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor(...gray800);
        const textLines = doc.splitTextToSize(text, 180);
        doc.text(textLines, 14, yPosition);
        yPosition += textLines.length * 8;
      }

      yPosition += 10;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...black);
      const grandTotalText = `Grand Total: ${totalQuantity}`;
      const grandTotalLines = doc.splitTextToSize(grandTotalText, 180);
      doc.text(grandTotalLines, 14, yPosition);
      yPosition += grandTotalLines.length * 8;
    }

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(...textColor);
      doc.setFont('helvetica', 'italic');
      const pageWidth = doc.internal.pageSize.getWidth();
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, doc.internal.pageSize.getHeight() - 10);
      doc.text('EverCare Elder Home', 14, doc.internal.pageSize.getHeight() - 10);
    }

    const fileName = `NonFinancialContributions_${filterType !== 'All' ? filterType : 'All'}_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(fileName);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-green-600 text-xl font-medium animate-pulse">Loading...</div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-red-500 text-xl font-medium">{error}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-green-800">Non-Financial Contributions</h2>
            <p className="mt-2 text-sm text-green-600">Manage and review all non-financial contributions</p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search by Name or Contribution ID..."
                  className="w-full p-3 pl-10 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 placeholder-gray-400"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
              >
                <option value="All">All Types</option>
                <option value="Clothing">Clothing</option>
                <option value="Medical Supplies">Medical Supplies</option>
                <option value="Food Supplies">Food Supplies</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => navigate('/nonfin')}
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-sm font-medium flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add Contribution
              </button>
              <button
                onClick={generateReport}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Generate Report
              </button>
            </div>
          </div>

          {successMessage && (
            <div className="bg-green-200 text-green-700 p-4 rounded-lg mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              {successMessage}
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-green-100">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-green-600 text-white text-xs uppercase tracking-wider">
                  {['Contribution ID', 'Name', 'Contact No', 'Email', 'Country', 'Address', 'Special Note', 'Contribution', 'Actions'].map((header, idx) => (
                    <th key={idx} className="p-4 font-semibold">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredContributions.length > 0 ? (
                  filteredContributions.map((c) => (
                    <tr key={c._id} className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700">
                      <td className="p-4 border border-green-200">{c.contributionId}</td>
                      <td className="p-4 border border-green-200">{c.fullName}</td>
                      <td className="p-4 border border-green-200">{c.contactNo}</td>
                      <td className="p-4 border border-green-200">{c.email}</td>
                      <td className="p-4 border border-green-200">{c.country || '-'}</td>
                      <td className="p-4 border border-green-200">{c.address || '-'}</td>
                      <td className="p-4 border border-green-200">{c.specialNote || '-'}</td>
                      <td className="p-4 border border-green-200">{formatTypeOfContribution(c.typeOfContribution)}</td>
                      <td className="p-4 flex space-x-4 items-center justify-center">
                        <button
                          onClick={() => handleEdit(c._id)}
                          className="text-blue-500 hover:text-blue-600 hover:bg-gray-100 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                          aria-label="Edit contribution"
                        >
                          <FaEdit className="text-lg" />
                        </button>
                        <button
                          onClick={() => handleDelete(c._id)}
                          className="text-red-500 hover:text-red-600 hover:bg-gray-100 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                          aria-label="Delete contribution"
                        >
                          <FaTrash className="text-lg" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="p-6 text-center text-gray-500 text-sm">
                      No contributions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminViewNonFinancial;