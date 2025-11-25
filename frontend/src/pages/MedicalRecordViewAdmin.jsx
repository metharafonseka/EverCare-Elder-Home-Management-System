import { useState, useEffect } from 'react';
import { FaEdit } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const MedicalRecordsTable = () => {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [diagnosisFilter, setDiagnosisFilter] = useState('');
  const [allergyFilter, setAllergyFilter] = useState('');
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [allergyOptions, setAllergyOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMedicalRecords = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/api/medicalrecords', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to fetch medical records');

        setRecords(result);
        setFilteredRecords(result);

        const diagnoses = new Set();
        const allergies = new Set();
        result.forEach((record) => {
          if (record.diagnosis) {
            if (Array.isArray(record.diagnosis)) {
              record.diagnosis.forEach((diag) => diagnoses.add(diag));
            } else {
              diagnoses.add(record.diagnosis);
            }
          }
          if (record.allergies) {
            if (Array.isArray(record.allergies)) {
              record.allergies.forEach((allergy) => allergies.add(allergy));
            } else {
              allergies.add(record.allergies);
            }
          }
        });

        setDiagnosisOptions([...diagnoses].sort());
        setAllergyOptions([...allergies].sort());
        setLoading(false);
      } catch (error) {
        console.error('Error fetching medical records:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchMedicalRecords();
  }, []);

  useEffect(() => {
    let filtered = [...records];

    if (search) {
      filtered = filtered.filter((record) => {
        const residentIdStr = record.residentId?.toString();
        if (residentIdStr === search) return true;
        const searchableFields = [
          residentIdStr,
          record.diagnosis?.toString(),
          record.allergies?.toString(),
          record.doctor?.toString(),
        ].filter(Boolean);

        return searchableFields.some((value) =>
          value.toLowerCase().includes(search.toLowerCase())
        );
      });
    }

    if (diagnosisFilter) {
      filtered = filtered.filter((record) =>
        record.diagnosis
          ? Array.isArray(record.diagnosis)
            ? record.diagnosis.some((diag) =>
                diag.toLowerCase().includes(diagnosisFilter.toLowerCase())
              )
            : String(record.diagnosis).toLowerCase().includes(diagnosisFilter.toLowerCase())
          : false
      );
    }

    if (allergyFilter) {
      filtered = filtered.filter((record) =>
        record.allergies
          ? Array.isArray(record.allergies)
            ? record.allergies.some((allergy) =>
                allergy.toLowerCase().includes(allergyFilter.toLowerCase())
              )
            : String(record.allergies).toLowerCase().includes(allergyFilter.toLowerCase())
          : false
      );
    }

    setFilteredRecords(filtered);
  }, [search, diagnosisFilter, allergyFilter, records]);

  const handleAddNewRecord = () => {
    navigate('/medicalRecordAdd');
  };

  const handleEditRecord = (recordId) => {
    navigate(`/medicalRecordEdit/${recordId}`);
  };

  const formatWithLineBreaks = (value) => {
    if (Array.isArray(value)) {
      return value.length > 0 ? value.join(', ') : 'N/A';
    }
    return value || 'N/A';
  };

  const generatePDFReport = () => {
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

        const reportTitle = search && filteredRecords.length === 1 && filteredRecords[0].residentId.toString() === search 
          ? `Medical Records Report for Resident ID: ${search}` 
          : 'Medical Records Report';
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
        if (!search && !diagnosisFilter && !allergyFilter) {
          filtersText += 'No filters applied';
        } else {
          const filters = [];
          if (search) {
            let searchField = 'Unknown Field';
            if (/^\d+$/.test(search)) {
              searchField = 'Resident ID';
            } else {
              const record = filteredRecords[0];
              if (record) {
                if (record.residentId?.toString().toLowerCase() === search.toLowerCase()) {
                  searchField = 'Resident ID';
                } else if (record.doctor?.toLowerCase().includes(search.toLowerCase())) {
                  searchField = 'Doctor';
                } else if (record.diagnosis?.toString().toLowerCase().includes(search.toLowerCase())) {
                  searchField = 'Diagnosis';
                } else if (record.allergies?.toString().toLowerCase().includes(search.toLowerCase())) {
                  searchField = 'Allergies';
                }
              }
            }
            filters.push(`${searchField}: ${search}`);
          }
          if (diagnosisFilter) filters.push(`Diagnosis: ${diagnosisFilter}`);
          if (allergyFilter) filters.push(`Allergies: ${allergyFilter}`);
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
        doc.text('Medical Records Report (Continued)', 14, 22);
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
      doc.text(`Total Records: ${filteredRecords.length}`, 14, yPosition);
      yPosition += 7;

      if (search && filteredRecords.length >= 1 && filteredRecords.every(item => item.doctor?.toLowerCase().includes(search.toLowerCase()))) {
        if (yPosition > pageHeight - marginBottom - 20) {
          doc.addPage();
          yPosition = renderHeader(doc.internal.getCurrentPage());
        }
        doc.setFont('helvetica', 'bold');
        doc.text(`Residents Associated with Doctor "${search}":`, 14, yPosition);
        yPosition += 5;
        doc.setFont('helvetica', 'normal');
        const residentIds = [...new Set(filteredRecords.map(item => item.residentId.toString()))];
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
    if (filteredRecords.length === 1 && search && filteredRecords[0].residentId.toString() === search) {
      doc.setPage(1);
      let yPosition = renderHeader(1);
      const record = filteredRecords[0];

      yPosition += 7;

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...green600);
      doc.text('Medical Record Details', 14, yPosition);
      yPosition += 10;

      const fields = [
        { label: 'Record ID', value: record.recordId },
        { label: 'Resident ID', value: record.residentId },
        { label: 'Diagnosis', value: formatWithLineBreaks(record.diagnosis) },
        { label: 'Allergies', value: formatWithLineBreaks(record.allergies) },
        { label: 'Treatment Plan', value: record.treatmentPlan || 'N/A' },
        { label: 'Doctor', value: record.doctor || 'N/A' },
        { label: 'Past Medical History', value: record.pastMedicalHistory || 'N/A' },
        { label: 'Additional Notes', value: record.additionalNotes || 'N/A' },
        { label: 'Date Created', value: new Date(record.dateCreated).toLocaleDateString() },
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

      finalY = yPosition;
    } else {
      if (filteredRecords.length > 0) {
        autoTable(doc, {
          head: [
            [
              'Record ID',
              'Resident ID',
              'Diagnosis',
              'Allergies',
              'Treatment Plan',
              'Doctor',
              'Past Medical History',
              'Additional Notes',
              'Date Created',
            ],
          ],
          body: filteredRecords.map((record) => [
            record.recordId,
            record.residentId,
            formatWithLineBreaks(record.diagnosis),
            formatWithLineBreaks(record.allergies),
            record.treatmentPlan || 'N/A',
            record.doctor || 'N/A',
            record.pastMedicalHistory || 'N/A',
            record.additionalNotes || 'N/A',
            new Date(record.dateCreated).toLocaleDateString(),
          ]),
          startY: renderHeader(1),
          theme: 'grid',
          styles: { fontSize: 9, textColor: textColor, font: 'helvetica', fillColor: white, lineColor: green100, lineWidth: 0.1 },
          headStyles: { fillColor: green600, textColor: white, fontStyle: 'bold', lineColor: green100, lineWidth: 0.1 },
          alternateRowStyles: { fillColor: green50 },
          bodyStyles: { lineColor: green100, lineWidth: 0.1 },
          margin: { top: 30, left: 14, right: 14 },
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
        doc.text('No Medical Records Found', 14, yPosition + 10);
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

    const fileName = search && filteredRecords.length === 1 && filteredRecords[0].residentId.toString() === search 
      ? `medical_record_resident_${search}.pdf` 
      : 'medical_records_report.pdf';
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
    <div className="h-full w-full bg-gray-50 flex flex-col">
      <div className="flex-1 bg-white rounded-xl shadow-lg p-6 border border-green-100">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-green-800 mt-4">Medical Records</h2>
          <p className="mt Besuch2 text-sm text-green-600">Manage and review all medical records</p>
        </div>
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search by Resident ID / Doctor name"
                className="w-full p-3 pl-10 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 placeholder-gray-400"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <select
              value={diagnosisFilter}
              className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
              onChange={(e) => setDiagnosisFilter(e.target.value)}
            >
              <option value="">All Diagnoses</option>
              {diagnosisOptions.map((diagnosis, idx) => (
                <option key={idx} value={diagnosis}>
                  {diagnosis}
                </option>
              ))}
            </select>
            <select
              value={allergyFilter}
              className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
              onChange={(e) => setAllergyFilter(e.target.value)}
            >
              <option value="">All Allergies</option>
              {allergyOptions.map((allergy, idx) => (
                <option key={idx} value={allergy}>
                  {allergy}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleAddNewRecord}
              className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-sm font-medium flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add New Record
            </button>
            <button 
              onClick={generatePDFReport}
              className={`px-6 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium flex items-center ${
                filteredRecords.length === 0
                  ? 'bg-blue-300 text-white cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
              disabled={filteredRecords.length === 0}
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
                {[
                  'Record ID',
                  'Resident ID',
                  'Diagnosis',
                  'Allergies',
                  'Treatment Plan',
                  'Doctor',
                  'Past Medical History',
                  'Additional Notes',
                  'Date Created',
                  'Actions'
                ].map((header, idx) => (
                  <th key={idx} className="p-4 font-semibold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr key={record.recordId} className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700">
                    <td className="p-4 border border-green-200">{record.recordId}</td>
                    <td className="p-4 border border-green-200">{record.residentId}</td>
                    <td className="p-4 border border-green-200">{formatWithLineBreaks(record.diagnosis)}</td>
                    <td className="p-4 border border-green-200">{formatWithLineBreaks(record.allergies)}</td>
                    <td className="p-4 border border-green-200">{record.treatmentPlan || 'N/A'}</td>
                    <td className="p-4 border border-green-200">{record.doctor || 'N/A'}</td>
                    <td className="p-4 border border-green-200">{record.pastMedicalHistory || 'N/A'}</td>
                    <td className="p-4 border border-green-200">{record.additionalNotes || 'N/A'}</td>
                    <td className="p-4 border border-green-200">
                      {new Date(record.dateCreated).toLocaleDateString()}
                    </td>
                    <td className="p-4 flex space-x-4 items-center justify-center">
                      <button
                        onClick={() => handleEditRecord(record.recordId)}
                        className="text-blue-500 hover:text-blue-600 hover:bg-green-50 focus:outline-none bg-transparent p-2 transition-colors duration-200"
                        aria-label="Edit record"
                      >
                        <FaEdit className="text-lg" />
                      </button>
                    </td>  
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="p-6 text-center text-gray-500 text-sm">
                    No Medical Records Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MedicalRecordsTable;