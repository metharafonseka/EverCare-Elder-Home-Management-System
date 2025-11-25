import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function ResidentList() {
  const [residents, setResidents] = useState([]);
  const [filteredResidents, setFilteredResidents] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [selectedResident, setSelectedResident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [admissionDateFilter, setAdmissionDateFilter] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchResidents = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/residents");
        const data = response.data;

        if (isMounted) {
          setResidents((prevResidents) =>
            JSON.stringify(prevResidents) !== JSON.stringify(data) ? data : prevResidents
          );
          setFilteredResidents(data);
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching residents:", error);
        setErrorMessage("Failed to fetch residents. Please try again.");
        setTimeout(() => setErrorMessage(""), 3000);
        setLoading(false);
      }
    };

    fetchResidents();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let filtered = [...residents];

    if (search) {
      filtered = filtered.filter((resident) => {
        const searchableFields = [
          resident.residentId?.toString(),
          resident.fullName,
          resident.familyContactName,
          resident.phoneNumber,
          resident.familyContactPhone,
        ].filter(Boolean);

        return searchableFields.some((value) =>
          value.toLowerCase().includes(search.toLowerCase())
        );
      });
    }

    if (genderFilter) {
      filtered = filtered.filter((resident) =>
        resident.gender.toLowerCase() === genderFilter.toLowerCase()
      );
    }

    if (admissionDateFilter) {
      filtered = filtered.filter((resident) =>
        new Date(resident.dateOfAdmission).toISOString().split("T")[0] === admissionDateFilter
      );
    }

    setFilteredResidents(filtered);
  }, [search, genderFilter, admissionDateFilter, residents]);

  const handleDelete = async (residentId) => {
    try {
      await axios.delete(`http://localhost:5000/api/residents/${residentId}`);
      
      const response = await axios.get("http://localhost:5000/api/residents");
      setResidents(response.data);
      setFilteredResidents(response.data);

      setShowDeleteConfirm(null);
      setSuccessMessage("Resident deleted successfully!");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error deleting resident:", error);
      setErrorMessage("Failed to delete resident. Please try again.");
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const handleView = (resident) => {
    setSelectedResident(resident);
  };

  const closeModal = () => {
    setSelectedResident(null);
  };

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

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

        const reportTitle = 'Resident List Report';
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        const reportTitleWidth = doc.getTextWidth(reportTitle);
        doc.text(reportTitle, (pageWidth - reportTitleWidth) / 2, 35);

        const dateGenerated = `Date Generated: ${new Date().toLocaleDateString()}`;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(dateGenerated, 14, 50);

        let filtersText = "Filters Applied: ";
        const appliedFilters = [];
        if (search) appliedFilters.push(`Search: ${search}`);
        if (genderFilter) appliedFilters.push(`Gender: ${genderFilter}`);
        if (admissionDateFilter) appliedFilters.push(`Admission Date: ${admissionDateFilter}`);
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
        doc.text('Resident List Report (Continued)', 14, 22);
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
          "Emergency Contact",
        ],
      ],
      body: filteredResidents.map((resident) => [
        resident.residentId,
        resident.fullName,
        new Date(resident.dob).toLocaleDateString(),
        resident.gender,
        resident.roomNumber,
        new Date(resident.dateOfAdmission).toLocaleDateString(),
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

    doc.save("resident_list_report.pdf");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-green-800">
              Admin Resident Dashboard
            </h2>
            <p className="mt-2 text-sm text-green-600">Manage and review all residents</p>
          </div>

          {/* Notifications */}
          {successMessage && (
            <div className="bg-green-200 text-green-700 p-4 rounded-lg mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="bg-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search by Resident ID, Name, Contact..."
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
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <input
                type="date"
                value={admissionDateFilter}
                onChange={(e) => setAdmissionDateFilter(e.target.value)}
                className="w-full sm:w-48 p-3 border border-green-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-600 transition-all text-sm text-gray-700 bg-white"
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => navigate("/addResident")}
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
                Add New Resident
              </button>
              <button
                onClick={() => navigate("/deactivated-residents")}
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
                    d="M4 7h16M4 12h8m-8 5h16"
                  />
                </svg>
                Deactivated Residents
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
                Loading residents...
              </div>
            </div>
          )}

          {!loading && filteredResidents.length === 0 && (
            <div className="text-center text-gray-500 text-sm p-6">
              No residents found.
            </div>
          )}

          {!loading && filteredResidents.length > 0 && (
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
                    <th className="p-4 font-semibold">Emergency Contact</th>
                    <th className="p-4 font-semibold">Photo</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResidents.map((resident) => (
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
                      <td className="p-4 border border-green-200">{resident.familyContactPhone}</td>
                      <td className="p-4 border border-green-200">
                        {resident.photo ? (
                          <img
                            src={`http://localhost:5000/uploads/${resident.photo}`}
                            alt="Resident"
                            className="w-12 h-12 object-cover rounded-full border border-green-200"
                            onError={(e) => { e.target.style.display = "none"; }}
                          />
                        ) : (
                          <span className="text-sm text-gray-500">No Photo</span>
                        )}
                      </td>
                      <td className="p-4 border border-green-200">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => navigate(`/editResident/${resident.residentId}`)}
                            className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 hover:scale-105"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleView(resident)}
                            className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-green-500 hover:bg-green-600 hover:scale-105"
                          >
                            View
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(resident.residentId)}
                            className="px-4 py-2 rounded-lg text-white font-medium shadow-md transition-all duration-200 bg-red-500 hover:bg-red-600 hover:scale-105"
                          >
                            Delete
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

        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Confirm Deletion</h3>
              <p className="mb-4 text-sm text-gray-600">Are you sure you want to delete this resident? This action cannot be undone.</p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 bg-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-400 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(showDeleteConfirm)}
                  className="px-4 py-2 bg-red-500 rounded-lg text-white font-medium hover:bg-red-600 transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedResident && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100 max-w-5xl w-full max-h-[90vh] overflow-y-auto transform translate-x-16 md:translate-x-24 lg:translate-x-32">
              <h3 className="text-3xl font-bold text-green-800 mb-8 text-center">
                Resident Profile
              </h3>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-10">
                <div
                  className="w-40 h-40 bg-gray-100 rounded-full flex items-center justify-center border-4 border-green-200 shadow-md transition-transform duration-300 hover:scale-105"
                  aria-label="Resident photo"
                >
                  {selectedResident.photo ? (
                    <img
                      src={`http://localhost:5000/uploads/${selectedResident.photo}`}
                      alt={`${selectedResident.fullName}'s photo`}
                      className="w-full h-full object-cover rounded-full"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    <svg
                      className="w-20 h-20 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  )}
                </div>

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
                    <p className="text-gray-600 text-sm font-semibold">Age</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {calculateAge(selectedResident.dob)}
                    </p>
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
                  <div className="sm:col-span-2 lg:col-span-3">
                    <p className="text-gray-600 text-sm font-semibold">Admission Date</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {new Date(selectedResident.dateOfAdmission).toLocaleDateString()}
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
                    <a
                      href={`tel:${selectedResident.familyContactPhone}`}
                      className="text-xl text-blue-600 hover:underline font-medium"
                      aria-label={`Call ${selectedResident.familyContactName || "family contact"} at ${selectedResident.familyContactPhone}`}
                    >
                      {selectedResident.familyContactPhone || "N/A"}
                    </a>
                  </div>
                  <div className="sm:col-span-1">
                    <p className="text-gray-600 text-sm font-semibold">Email</p>
                    <a
                      href={`mailto:${selectedResident.familyContactEmail}`}
                      className="text-xl text-blue-600 hover:underline font-medium"
                      aria-label={`Email ${selectedResident.familyContactName || "family contact"} at ${selectedResident.familyContactEmail}`}
                    >
                      {selectedResident.familyContactEmail || "N/A"}
                    </a>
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

export default ResidentList;