import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function DeactivatedResidents() {
  const [deactivatedResidents, setDeactivatedResidents] = useState([]);
  const [selectedResident, setSelectedResident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchDeactivatedResidents = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/residents/deactivated");
        const data = response.data;

        if (isMounted) {
          setDeactivatedResidents((prevResidents) =>
            JSON.stringify(prevResidents) !== JSON.stringify(data) ? data : prevResidents
          );
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching deactivated residents:", error);
        setErrorMessage("Failed to fetch deactivated residents. Please try again.");
        setTimeout(() => setErrorMessage(""), 3000);
        setLoading(false);
      }
    };

    fetchDeactivatedResidents();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleView = (resident) => {
    setSelectedResident(resident);
  };

  const closeModal = () => {
    setSelectedResident(null);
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

        const reportTitle = 'Deactivated Residents Report';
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
        doc.text('Deactivated Residents Report (Continued)', 14, 22);
        return 30;
      }
    };

    autoTable(doc, {
      head: [
        [
          "Res ID",
          "Name",
          "Date of Birth",
          "Gender",
          "Room No",
          "Admission Date",
          "Deactivation Date",
          "Emergency Contact",
        ],
      ],
      body: deactivatedResidents.map((resident) => [
        resident.residentId,
        resident.fullName,
        new Date(resident.dob).toLocaleDateString(),
        resident.gender,
        resident.roomNumber,
        new Date(resident.dateOfAdmission).toLocaleDateString(),
        new Date(resident.deactivationDate).toLocaleDateString(),
        resident.familyContactPhone,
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

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(...textColor);
      doc.setFont('helvetica', 'italic');
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, doc.internal.pageSize.getHeight() - 10);
      doc.text('EverCare Elder Home', 14, doc.internal.pageSize.getHeight() - 10);
    }

    doc.save("deactivated_residents_report.pdf");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-green-800">
              Deactivated Residents Dashboard
            </h2>
            <p className="mt-2 text-sm text-green-600">Review all deactivated residents</p>
          </div>

          {errorMessage && (
            <div className="bg-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
            <div className="flex gap-4">
              <button
                onClick={() => navigate("/admin/resident-list")}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all text-sm font-medium flex items-center"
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
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back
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
          </div>

          {loading && (
            <div className="flex items-center justify-center">
              <div className="text-green-600 text-xl font-medium animate-pulse">
                Loading deactivated residents...
              </div>
            </div>
          )}

          {!loading && deactivatedResidents.length === 0 && (
            <div className="text-center text-gray-500 text-sm p-6">
              No deactivated residents found.
            </div>
          )}

          {!loading && deactivatedResidents.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-green-100">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-green-600 text-white text-xs uppercase tracking-wider">
                    <th className="p-4 font-semibold">Res ID</th>
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Date of Birth</th>
                    <th className="p-4 font-semibold">Gender</th>
                    <th className="p-4 font-semibold">Room No</th>
                    <th className="p-4 font-semibold">Admission Date</th>
                    <th className="p-4 font-semibold">Deactivation Date</th>
                    <th className="p-4 font-semibold">Emergency Contact</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {deactivatedResidents.map((resident) => (
                    <tr
                      key={resident._id}
                      className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700"
                    >
                      <td className="p-4 border border-green-200">{resident.residentId}</td>
                      <td className="p-4 border border-green-200">{resident.fullName}</td>
                      <td className="p-4 border border-green-200">
                        {new Date(resident.dob).toLocaleDateString()}
                      </td>
                      <td className="p-4 border border-green-200">{resident.gender}</td>
                      <td className="p-4 border border-green-200">{resident.roomNumber}</td>
                      <td className="p-4 border border-green-200">
                        {new Date(resident.dateOfAdmission).toLocaleDateString()}
                      </td>
                      <td className="p-4 border border-green-200">
                        {new Date(resident.deactivationDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 border border-green-200">{resident.familyContactPhone}</td>
                      <td className="p-4 border border-green-200">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleView(resident)}
                            className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-green-500 hover:bg-green-600 hover:scale-105"
                          >
                            View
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

        {selectedResident && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100 max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <h3 className="text-3xl font-bold text-green-800 mb-8 text-center">
                Deactivated Resident Profile
              </h3>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-10">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Resident ID</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.residentId}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Name</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.fullName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Date of Birth</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {new Date(selectedResident.dob).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Gender</p>
                    <p className="text-xl text-gray-900 font-medium capitalize">{selectedResident.gender}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Phone Number</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.phoneNumber || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Room Number</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.roomNumber}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Bed Number</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.bedNumber || "N/A"}</p>
                  </div>
                  <div className="sm:col-span-1 lg:col-span-1">
                    <p className="text-gray-600 text-sm font-semibold">Admission Date</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {new Date(selectedResident.dateOfAdmission).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="sm:col-span-1 lg:col-span-2">
                    <p className="text-gray-600 text-sm font-semibold">Deactivation Date</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {new Date(selectedResident.deactivationDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 rounded-xl p-8 border border-green-200">
                <h4 className="text-2xl font-semibold text-green-800 mb-6">
                  Family Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Contact Name</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.familyContactName || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Relationship</p>
                    <p className="text-xl text-gray-900 font-medium capitalize">
                      {selectedResident.relationshipToResident || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Phone</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.familyContactPhone || "N/A"}</p>
                  </div>
                  <div className="sm:col-span-1">
                    <p className="text-gray-600 text-sm font-semibold">Email</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.familyContactEmail || "N/A"}</p>
                  </div>
                  <div className="sm:col-span-1">
                    <p className="text-gray-600 text-sm font-semibold">Address</p>
                    <p className="text-xl text-gray-900 font-medium">{selectedResident.address || "N/A"}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={closeModal}
                  className="px-6 py-2 bg-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DeactivatedResidents;