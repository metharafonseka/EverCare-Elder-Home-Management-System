import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function MedicationViewAdmin() {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [administrationFilter, setAdministrationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [notification, setNotification] = useState({ message: '', visible: false });
  const navigate = useNavigate();

  const formatDateToLocal = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  };

  useEffect(() => {
    const fetchMedications = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/medications');
        const medications = await response.json();

        const currentDateTime = new Date();
        const currentDate = currentDateTime.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });

        const formattedData = medications.map((item) => {
          const startDateTime = new Date(`${item.startDate.split('T')[0]}T${item.time || '00:00'}:00`);
          const endDateTime = new Date(`${item.endDate.split('T')[0]}T${item.time || '23:59'}:59`);
          const dueTime = new Date(`${currentDate}T${item.time || '00:00'}:00`);
          const fiveMinutesAfter = new Date(dueTime.getTime() + 5 * 60 * 1000);

          let status;
          if (endDateTime < currentDateTime) {
            status = 'completed';
          } else if (startDateTime > currentDateTime) {
            status = 'pending';
          } else {
            status = 'active';
          }

          let administration = item.administration || 'upcoming';
          if (status === 'pending') {
            administration = 'upcoming';
          } else if (status === 'active' && administration === 'upcoming' && currentDateTime > fiveMinutesAfter) {
            administration = 'missed';
          }

          console.log(`Medication ${item.medicationId || item._id}: status=${status}, administration=${administration}, dueTime=${dueTime}, fiveMinutesAfter=${fiveMinutesAfter}`);

          return {
            medicationId: item.medicationId || item._id,
            residentId: item.residentId,
            medicationName: item.medication,
            dosage: item.dosage,
            startingDate: formatDateToLocal(item.startDate),
            endingDate: formatDateToLocal(item.endDate),
            time: item.time || 'N/A',
            administration,
            status,
          };
        });

        setData(formattedData);
      } catch (error) {
        console.error('Error fetching medications:', error);
      }
    };

    fetchMedications();
    const interval = setInterval(() => {
      fetchMedications();
      const now = new Date();
      if (now.getHours() === 0 && now.getMinutes() === 0) {
        fetchMedications();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const uniqueAdministrations = [...new Set(data.map(item => item.administration))];
  const uniqueStatuses = [...new Set(data.map(item => item.status))];

  const filteredData = data.filter(item => {
    const matchesSearch = item.medicationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.residentId.toString().includes(searchTerm.toLowerCase());
    const matchesAdministration = administrationFilter ? item.administration === administrationFilter : true;
    const matchesStatus = statusFilter ? item.status === statusFilter : true;
    return matchesSearch && matchesAdministration && matchesStatus;
  });

  const handleDelete = async (medicationId) => {
    const item = data.find(item => item.medicationId === medicationId);
    
    if (item.status === "active") {
      setNotification({ 
        message: "Active medications cannot be deleted!", 
        visible: true 
      });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
      return;
    }

    if (!window.confirm('Are you sure you want to delete this medication schedule?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/medications/${medicationId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete medication');
      setData(data.filter(item => item.medicationId !== medicationId));
      setNotification({ 
        message: 'Medication schedule deleted successfully!', 
        visible: true 
      });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
    } catch (error) {
      console.error('Error deleting medication:', error);
      setNotification({ 
        message: 'Failed to delete medication!', 
        visible: true 
      });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
    }
  };

  const handleEdit = (medicationId) => {
    const item = data.find(item => item.medicationId === medicationId);
    if (item.status === "completed") {
      setNotification({ message: "Medications with 'completed' status cannot be edited!", visible: true });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
      return;
    }
    
    if (item.administration !== "upcoming") {
      setNotification({ message: "Only medications with 'upcoming' administration can be edited!", visible: true });
      setTimeout(() => setNotification({ message: '', visible: false }), 3000);
      return;
    }
    navigate(`/medicationEdit/${medicationId}`);
  };

  const handleAddMedication = () => {
    navigate('/medicationAdd');
  };

  const handleGenerateReport = () => {
    const doc = new jsPDF();

    const green600 = [34, 197, 94];
    const green100 = [209, 250, 229];
    const green50 = [240, 253, 244];
    const white = [255, 255, 255];
    const textColor = [55, 65, 81];

    const renderHeader = (pageNumber) => {
      if (pageNumber === 1) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(24);
        doc.setTextColor(...green600);
        doc.text('EverCare', 14, 20);
        doc.setTextColor(...textColor);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);

        const reportTitle = searchTerm && filteredData.length >= 1 && filteredData.every(item => item.residentId.toString() === searchTerm) 
          ? `Medication Schedule Report for Resident ID: ${searchTerm}` 
          : searchTerm && filteredData.length >= 1 && filteredData.every(item => item.medicationName.toLowerCase().includes(searchTerm.toLowerCase()))
          ? `Medication Schedule Report for Medication: ${searchTerm}`
          : 'Medication Schedule Report';
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        const pageWidth = doc.internal.pageSize.getWidth();
        const reportTitleWidth = doc.getTextWidth(reportTitle);
        doc.text(reportTitle, (pageWidth - reportTitleWidth) / 2, 35);

        const dateGenerated = `Date Generated: ${new Date().toLocaleDateString()}`;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(dateGenerated, 14, 50);

        let filtersText = 'Filters Applied: ';
        if (!searchTerm && !administrationFilter && !statusFilter) {
          filtersText += 'No filters applied';
        } else {
          const filters = [];
          if (searchTerm) {
            let searchField = 'Unknown Field';
            if (/^\d+$/.test(searchTerm)) {
              searchField = 'Resident ID';
            } else {
              const record = filteredData[0];
              if (record) {
                if (filteredData.every(item => item.residentId.toString().toLowerCase() === searchTerm.toLowerCase())) {
                  searchField = 'Resident ID';
                } else if (filteredData.every(item => item.medicationName.toLowerCase().includes(searchTerm.toLowerCase()))) {
                  searchField = 'Medication Name';
                }
              }
            }
            filters.push(`${searchField}: ${searchTerm}`);
          }
          if (administrationFilter) filters.push(`Administration: ${administrationFilter}`);
          if (statusFilter) filters.push(`Status: ${statusFilter}`);
          filtersText += filters.join(', ');
        }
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
        doc.text('Medication Schedule Report (Continued)', 14, 22);
        return 30;
      }
    };

    const renderSummary = (startY) => {
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginBottom = 30;
      let yPosition = startY + 10;

      if (yPosition > pageHeight - marginBottom - 20) {
        doc.addPage();
        yPosition = renderHeader(doc.internal.getCurrentPage());
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...green600);
      doc.text('Summary', 14, yPosition);
      yPosition += 10;

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...textColor);
      doc.text(`Total Schedules: ${filteredData.length}`, 14, yPosition);
      yPosition += 7;

      const administrationCounts = filteredData.reduce((acc, item) => {
        acc[item.administration] = (acc[item.administration] || 0) + 1;
        return acc;
      }, {});
      doc.setFont('helvetica', 'bold');
      doc.text('Administration Breakdown:', 14, yPosition);
      yPosition += 5;
      doc.setFont('helvetica', 'normal');
      Object.entries(administrationCounts).forEach(([admin, count]) => {
        doc.text(`${admin}: ${count}`, 20, yPosition);
        yPosition += 5;
      });
      yPosition += 3;

      const statusCounts = filteredData.reduce((acc, item) => {
        acc[item.status] = (acc[item.status] || 0) + 1;
        return acc;
      }, {});
      doc.setFont('helvetica', 'bold');
      doc.text('Status Breakdown:', 14, yPosition);
      yPosition += 5;
      doc.setFont('helvetica', 'normal');
      Object.entries(statusCounts).forEach(([status, count]) => {
        doc.text(`${status}: ${count}`, 20, yPosition);
        yPosition += 5;
      });
      yPosition += 3;

      
      if (searchTerm && filteredData.length >= 1 && filteredData.every(item => item.residentId.toString() === searchTerm)) {
        if (yPosition > pageHeight - marginBottom - 20) {
          doc.addPage();
          yPosition = renderHeader(doc.internal.getCurrentPage());
        }
        doc.setFont('helvetica', 'bold');
        doc.text(`Medications Taken by Resident ID ${searchTerm}:`, 14, yPosition);
        yPosition += 5;
        doc.setFont('helvetica', 'normal');
        const medications = [...new Set(filteredData.map(item => item.medicationName))];
        medications.forEach((medication) => {
          if (yPosition > pageHeight - marginBottom - 20) {
            doc.addPage();
            yPosition = renderHeader(doc.internal.getCurrentPage());
          }
          doc.text(`- ${medication}`, 20, yPosition);
          yPosition += 5;
        });
        yPosition += 3;
      }

      if (searchTerm && filteredData.length >= 1 && filteredData.every(item => item.medicationName.toLowerCase().includes(searchTerm.toLowerCase()))) {
        if (yPosition > pageHeight - marginBottom - 20) {
          doc.addPage();
          yPosition = renderHeader(doc.internal.getCurrentPage());
        }
        doc.setFont('helvetica', 'bold');
        doc.text(`Residents Taking Medication Containing "${searchTerm}":`, 14, yPosition);
        yPosition += 5;
        doc.setFont('helvetica', 'normal');
        const residentIds = [...new Set(filteredData.map(item => item.residentId.toString()))];
        residentIds.forEach((residentId) => {
          if (yPosition > pageHeight - marginBottom - 20) {
            doc.addPage();
            yPosition = renderHeader(doc.internal.getCurrentPage());
          }
          doc.text(`- Resident ID: ${residentId}`, 20, yPosition);
          yPosition += 5;
        });
        yPosition += 3;
      }

      return yPosition;
    };

    let finalY;
    if (filteredData.length === 1 && filteredData.every(item => item.residentId.toString() === searchTerm)) {
      doc.setPage(1);
      let yPosition = renderHeader(1);
      const item = filteredData[0];

      yPosition += 7;

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...green600);
      doc.text('Medication Schedule Details', 14, yPosition);
      yPosition += 10;

      const fields = [
        { label: 'Medication ID', value: item.medicationId },
        { label: 'Resident ID', value: item.residentId },
        { label: 'Medication Name', value: item.medicationName || 'N/A' },
        { label: 'Dosage', value: item.dosage || 'N/A' },
        { label: 'Starting Date', value: item.startingDate || 'N/A' },
        { label: 'Ending Date', value: item.endingDate || 'N/A' },
        { label: 'Time', value: item.time || 'N/A' },
        { label: 'Administration', value: item.administration || 'N/A' },
        { label: 'Status', value: item.status || 'N/A' },
      ];

      doc.setFontSize(11);
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginBottom = 30;
      const labelWidth = 36;

      fields.forEach((field) => {
        if (yPosition > pageHeight - marginBottom - 20) {
          doc.addPage();
          yPosition = renderHeader(doc.internal.getCurrentPage());
        }
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(55, 65, 81);
        const labelLines = doc.splitTextToSize(`${field.label}:`, labelWidth);
        doc.text(labelLines, 14, yPosition);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...textColor);
        const textLines = doc.splitTextToSize(field.value, pageWidth - 64);
        doc.text(textLines, 50, yPosition);
        const maxLines = Math.max(labelLines.length, textLines.length);
        yPosition += maxLines * 5 + 4;
      });

      finalY = renderSummary(yPosition);
    } else {
      if (filteredData.length > 0) {
        autoTable(doc, {
          head: [
            [
              'Medication ID',
              'Resident ID',
              'Medication Name',
              'Dosage',
              'Starting Date',
              'Ending Date',
              'Time',
              'Administration',
              'Status',
            ],
          ],
          body: filteredData.map((item) => [
            item.medicationId,
            item.residentId,
            item.medicationName || 'N/A',
            item.dosage || 'N/A',
            item.startingDate || 'N/A',
            item.endingDate || 'N/A',
            item.time || 'N/A',
            item.administration || 'N/A',
            item.status || 'N/A',
          ]),
          startY: renderHeader(1),
          theme: 'grid',
          styles: { fontSize: 9, textColor: textColor, font: 'helvetica', fillColor: white, lineColor: green100, lineWidth: 0.1, minCellHeight: 10 },
          headStyles: { fillColor: green600, textColor: white, fontStyle: 'bold', lineColor: green100, lineWidth: 0.1, minCellHeight: 10 },
          alternateRowStyles: { fillColor: green50 },
          bodyStyles: { lineColor: green100, lineWidth:0.1},
          margin: { top: 30, left: 14, right: 14 },
          columnStyles: {
            0: { cellWidth: 15 },
            3: { cellWidth: 20 },
            5: { cellWidth: 25 },
          },
          didDrawPage: (data) => {
            if (data.pageNumber > 1) {
              data.settings.startY = renderHeader(data.pageNumber);
            }
          },
        });

        finalY = doc.lastAutoTable.finalY;
        finalY = renderSummary(finalY);
      } else {
        let yPosition = renderHeader(1);
        doc.setFontSize(12);
        doc.setTextColor(...textColor);
        doc.text('No Medication Schedules Found', 14, yPosition + 10);
        finalY = yPosition + 20;
      }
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

    const fileName = searchTerm && filteredData.length >= 1 && filteredData.every(item => item.residentId.toString() === searchTerm) 
      ? `medication_schedule_resident_${searchTerm}.pdf` 
      : searchTerm && filteredData.length >= 1 && filteredData.every(item => item.medicationName.toLowerCase().includes(searchTerm.toLowerCase()))
      ? `medication_schedule_${searchTerm.replace(/\s+/g, '_').toLowerCase()}.pdf`
      : 'medication_schedule_report.pdf';
    doc.save(fileName);
  };

  return (
    <div className="h-full w-full bg-gray-50 flex flex-col">
      <div className="flex-1 bg-white rounded-xl shadow-lg p-6 border border-green-100">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-green-800 mt-4">Medication Schedule</h2>
          <p className="mt-2 text-sm text-green-600">Manage and review all medication schedules</p>
        </div>

        {notification.visible && (
          <div
            className={`p-3 mb-4 rounded-lg text-center ${
              notification.message.includes('successfully')
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {notification.message}
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search by Resident ID/Medication Name"
                className="w-full p-3 pl-10 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 placeholder-gray-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <select
              value={administrationFilter}
              onChange={(e) => setAdministrationFilter(e.target.value)}
              className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
            >
              <option value="">All Administrations</option>
              {uniqueAdministrations.map((admin, index) => (
                <option key={index} value={admin}>{admin}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
            >
              <option value="">All Statuses</option>
              {uniqueStatuses.map((status, index) => (
                <option key={index} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleAddMedication}
              className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-sm font-medium flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add New Medication
            </button>
            <button
            onClick={handleGenerateReport}
            className={`px-6 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium flex items-center ${
              filteredData.length === 0
                ? 'bg-blue-300 text-white cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
            disabled={filteredData.length === 0}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Report
          </button>
          </div>
        </div>

        <div className="overflow-y-auto rounded-lg border border-green-100" style={{ maxHeight: '60vh' }}>
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-green-600 text-white text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4 font-semibold w-[8%]">Medication ID</th>
                <th className="p-4 font-semibold">Resident ID</th>
                <th className="p-4 font-semibold">Medication Name</th>
                <th className="p-4 font-semibold">Dosage</th>
                <th className="p-4 font-semibold">Starting Date</th>
                <th className="p-4 font-semibold w-[10%]">Ending Date</th>
                <th className="p-4 font-semibold">Time</th>
                <th className="p-4 font-semibold">Administration</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Operations</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <tr key={item.medicationId} className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700">
                    <td className="p-4 border border-green-200">{item.medicationId}</td>
                    <td className="p-4 border border-green-200">{item.residentId}</td>
                    <td className="p-4 border border-green-200">{item.medicationName}</td>
                    <td className="p-4 border border-green-200">{item.dosage}</td>
                    <td className="p-4 border border-green-200">{item.startingDate}</td>
                    <td className="p-4 border border-green-200">{item.endingDate}</td>
                    <td className="p-4 border border-green-200">{item.time}</td>
                    <td className="p-4 border border-green-200 text-center">
                      <span
                        className={`px-2 py-1 rounded ${
                          item.administration === 'given' ? 'bg-green-200 text-green-800' :
                          item.administration === 'missed' ? 'bg-red-200 text-red-800' :
                          item.administration === 'upcoming' ? 'bg-yellow-200 text-yellow-800' :
                          'bg-gray-200 text-gray-800'
                        }`}
                      >
                        {item.administration || 'N/A'}
                      </span>
                    </td>
                    <td className="p-4 border border-green-200 text-center">
                      <span
                        className={`px-2 py-1 rounded ${
                          item.status === 'completed' ? 'bg-purple-200 text-purple-800' :
                          item.status === 'active' ? 'bg-green-200 text-green-800' :
                          item.status === 'pending' ? 'bg-blue-200 text-blue-800' :
                          'bg-gray-200 text-gray-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4 flex space-x-4 items-center justify-center">
                      <button
                        onClick={() => handleEdit(item.medicationId)}
                        className="text-blue-500 hover:text-blue-600 hover:bg-green-50 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                        aria-label={`Edit medication ${item.medicationId}`}
                      >
                        <FaEdit className="text-lg" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.medicationId)}
                        className="text-red-500 hover:text-red-600 hover:bg-green-50 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                        aria-label={`Delete medication ${item.medicationId}`}
                      >
                        <FaTrash className="text-lg" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="p-6 text-center text-gray-500 text-sm">
                    No Medication Schedules Found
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

export default MedicationViewAdmin;