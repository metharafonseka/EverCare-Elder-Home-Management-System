import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const AdminVisitView = () => {
  const [visitRequests, setVisitRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(null);
  const [showRejectConfirm, setShowRejectConfirm] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetchVisitRequests();
  }, []);

  const fetchVisitRequests = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/visit/visit-requests");
      setVisitRequests(response.data);
      setFilteredRequests(response.data);
      setLoading(false);
    } catch (err) {
      setError("Error fetching visit requests");
      setLoading(false);
    }
  };

  const updateVisitStatus = async (visitId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/visit/visit-requests/${visitId}/status`, { status });
      fetchVisitRequests();
      setSuccessMessage(`Visit request has been ${status.toLowerCase()}!`);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      console.error(`Error updating visit request to ${status}:`, err);
      setError("Failed to update visit request status");
    }
  };

  useEffect(() => {
    let filtered = [...visitRequests];

    if (search) {
      filtered = filtered.filter((request) => {
        const searchableFields = [
          request.visitId?.toString(),
          request.residentId?.toString(),
          request.residentName,
          request.visitorName,
          request.purpose,
        ].filter(Boolean);

        return searchableFields.some((value) =>
          value.toLowerCase().includes(search.toLowerCase())
        );
      });
    }

    if (statusFilter) {
      filtered = filtered.filter((request) =>
        request.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (dateFilter) {
      filtered = filtered.filter((request) =>
        new Date(request.visitDate).toISOString().split("T")[0] === dateFilter
      );
    }

    setFilteredRequests(filtered);
  }, [search, statusFilter, dateFilter, visitRequests]);

  const formatWithLineBreaks = (value) => {
    if (Array.isArray(value)) {
      return value.length > 0 ? value.join(", ") : "N/A";
    }
    return value || "N/A";
  };

  const generatePDFReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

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

        const reportTitle = 'Visit Requests Report';
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        const reportTitleWidth = doc.getTextWidth(reportTitle);
        doc.text(reportTitle, (pageWidth - reportTitleWidth) / 2, 35);

        const dateGenerated = `Date Generated: ${new Date().toLocaleDateString()}`;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(dateGenerated, 14, 50);

        // Dynamically construct the filters text
        let filtersText = "Filters Applied: ";
        const appliedFilters = [];
        if (search) appliedFilters.push(`Search: ${search}`);
        if (statusFilter) appliedFilters.push(`Status: ${statusFilter}`);
        if (dateFilter) appliedFilters.push(`Visit Date: ${dateFilter}`);
        filtersText += appliedFilters.length > 0 ? appliedFilters.join(", ") : "None";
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
        doc.text('Visit Requests Report (Continued)', 14, 22);
        return 30;
      }
    };

    autoTable(doc, {
      head: [
        [
          "Visit ID",
          "Resident ID",
          "Resident Name",
          "Visitor Name",
          "Relationship",
          "Visit Date",
          "Visit Time",
          "Purpose",
          "Status",
        ],
      ],
      body: filteredRequests.map((request) => [
        request.visitId,
        request.residentId,
        request.residentName,
        request.visitorName,
        request.relationship,
        new Date(request.visitDate).toLocaleDateString(),
        request.visitTime,
        request.purpose,
        request.status,
      ]),
      startY: renderHeader(1),
      theme: 'grid',
      styles: { fontSize: 9, textColor: textColor, font: 'helvetica', fillColor: white, lineColor: green100, lineWidth: 0.1 },
      headStyles: { fillColor: green600, textColor: white, fontStyle: 'bold', lineColor: green100, lineWidth: 0.1 },
      alternateRowStyles: { fillColor: green50 },
      bodyStyles: { lineColor: green100, lineWidth: 0.1 },
      columnStyles: {
        8: {
          cellWidth: 'auto',
          halign: 'center',
          fontStyle: 'normal',
          textColor: textColor,
          fillColor: (rowData) => {
            const status = rowData[8];
            if (status === "Pending") return [254, 243, 199];
            if (status === "Approved") return [220, 252, 231];
            if (status === "Rejected") return [254, 226, 226];
            return white;
          },
        },
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 8) {
          const status = data.cell.text[0];
          if (status === "Pending") data.cell.styles.textColor = [180, 83, 9];
          else if (status === "Approved") data.cell.styles.textColor = [22, 101, 52];
          else if (status === "Rejected") data.cell.styles.textColor = [153, 27, 27];
        }
      },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          data.settings.startY = renderHeader(data.pageNumber);
        }
      },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(...textColor);
      doc.setFont('helvetica', 'italic');
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, doc.internal.pageSize.getHeight() - 10);
      doc.text('EverCare Elder Home', 14, doc.internal.pageSize.getHeight() - 10);
    }

    doc.save("visit_requests_report.pdf");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-green-800">
              Admin Visit Requests Dashboard
            </h2>
            <p className="mt-2 text-sm text-green-600">Manage and review all visit requests</p>
          </div>

          {successMessage && (
            <div className="bg-green-200 text-green-700 p-4 rounded-lg mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              {successMessage}
            </div>
          )}

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search by Visit ID, Resident ID, Name, or Purpose..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full p-3 pl-10 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 placeholder-gray-400"
                />
                <svg
                  className="absolute left-3 top-3.5 h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
              />
            </div>
            <div className="flex gap-4">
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
          </div>

          {loading && (
            <div className="flex items-center justify-center">
              <div className="text-green-600 text-xl font-medium animate-pulse">
                Loading visit requests...
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center">
              <div className="text-red-500 text-xl font-medium">{error}</div>
            </div>
          )}

          {!loading && !error && filteredRequests.length === 0 && (
            <div className="text-center text-gray-500 text-sm p-6">
              No visit requests found.
            </div>
          )}

          {!loading && !error && filteredRequests.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-green-100">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-green-600 text-white text-xs uppercase tracking-wider">
                    <th className="p-4 font-semibold">Visit ID</th>
                    <th className="p-4 font-semibold">Resident ID</th>
                    <th className="p-4 font-semibold">Resident Name</th>
                    <th className="p-4 font-semibold">Visitor Name</th>
                    <th className="p-4 font-semibold">Relationship</th>
                    <th className="p-4 font-semibold">Visit Date</th>
                    <th className="p-4 font-semibold">Visit Time</th>
                    <th className="p-4 font-semibold">Purpose</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((request) => (
                    <tr
                      key={request.visitId}
                      className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700"
                    >
                      <td className="p-4 border border-green-200">{request.visitId}</td>
                      <td className="p-4 border border-green-200">{request.residentId}</td>
                      <td className="p-4 border border-green-200">{request.residentName}</td>
                      <td className="p-4 border border-green-200">{request.visitorName}</td>
                      <td className="p-4 border border-green-200">{request.relationship}</td>
                      <td className="p-4 border border-green-200">
                        {new Date(request.visitDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 border border-green-200">{request.visitTime}</td>
                      <td className="p-4 border border-green-200">{request.purpose}</td>
                      <td className="p-4 border border-green-200">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            request.status === "Pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : request.status === "Approved"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {request.status}
                        </span>
                      </td>
                      <td className="p-4 border border-green-200">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => setShowAcceptConfirm(request.visitId)}
                            className={`px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 ${
                              request.status === "Pending"
                                ? "bg-green-500 hover:bg-green-600 hover:scale-105"
                                : "bg-gray-300 cursor-not-allowed disabled:hover:bg-gray-300"
                            }`}
                            disabled={request.status !== "Pending"}
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => setShowRejectConfirm(request.visitId)}
                            className={`px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 ${
                              request.status === "Pending"
                                ? "bg-red-500 hover:bg-red-600 hover:scale-105"
                                : "bg-gray-300 cursor-not-allowed disabled:hover:bg-gray-300"
                            }`}
                            disabled={request.status !== "Pending"}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showAcceptConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Confirm Acceptance</h3>
              <p className="mb-4 text-sm text-gray-600">Are you sure you want to accept this visit request? This action cannot be undone.</p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowAcceptConfirm(null)}
                  className="px-4 py-2 bg-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-400 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    updateVisitStatus(showAcceptConfirm, "Approved");
                    setShowAcceptConfirm(null);
                  }}
                  className="px-4 py-2 bg-green-500 rounded-lg text-white font-medium hover:bg-green-600 transition-all"
                >
                  Accept
                </button>
              </div>
            </div>
          </div>
        )}

        {showRejectConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Confirm Rejection</h3>
              <p className="mb-4 text-sm text-gray-600">Are you sure you want to reject this visit request? This action cannot be undone.</p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowRejectConfirm(null)}
                  className="px-4 py-2 bg-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-400 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    updateVisitStatus(showRejectConfirm, "Rejected");
                    setShowRejectConfirm(null);
                  }}
                  className="px-4 py-2 bg-red-500 rounded-lg text-white font-medium hover:bg-red-600 transition-all"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminVisitView;