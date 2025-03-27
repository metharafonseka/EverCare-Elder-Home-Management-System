import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function ResidentList() {
  const [residents, setResidents] = useState([]);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(null);
  const [selectedResident, setSelectedResident] = useState(null); // New state for viewing resident details
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchResidents = async () => {
      try {
        console.log("Fetching residents...");
        const response = await fetch("http://localhost:5000/api/residents?isActive=true");
        if (!response.ok) throw new Error("Failed to fetch residents");

        const data = await response.json();
        console.log("Fetched Data:", data);

        if (isMounted) {
          setResidents((prevResidents) =>
            JSON.stringify(prevResidents) !== JSON.stringify(data) ? data : prevResidents
          );
        }
      } catch (error) {
        console.error("Error fetching residents:", error);
      }
    };

    fetchResidents();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleDeactivate = async (residentId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/residents/${residentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: false })
      });

      if (!response.ok) throw new Error("Failed to deactivate resident");

      const fetchResidents = async () => {
        const res = await fetch("http://localhost:5000/api/residents?isActive=true");
        if (!res.ok) throw new Error("Failed to fetch residents");
        const data = await res.json();
        setResidents(data);
      };
      await fetchResidents();

      setShowDeactivateConfirm(null);
    } catch (error) {
      console.error("Error deactivating resident:", error);
    }
  };

  const handleView = (resident) => {
    setSelectedResident(resident); 
  };

  const closeModal = () => {
    setSelectedResident(null); 
  };

  return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Resident List</h2>
          <div className="space-x-2">
            <button
              onClick={() => navigate("/deactivated-residents")}
              className="px-4 py-2 bg-gray-600 text-white font-medium rounded-md hover:bg-gray-700 transition duration-150"
            >
              View Deactivated Residents
            </button>
            <button
              onClick={() => navigate("/addResident")}
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition duration-150"
            >
              Add New Resident
            </button>
          </div>
        </div>

        {residents.length === 0 ? (
          <div className="text-center text-gray-600 py-10">No active residents found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Res ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Date of Birth</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Gender</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Room No</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Admission Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Emergency Contact</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Photo</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {residents.map((resident) => (
                  <tr key={resident._id} className="hover:bg-gray-50 transition duration-150">
                    <td className="px-4 py-3 text-sm text-gray-900">{resident.residentId}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{resident.fullName}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{new Date(resident.dob).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{resident.gender}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{resident.roomNumber}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{new Date(resident.dateOfAdmission).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{resident.familyContactPhone}</td>
                    <td className="px-4 py-3">
                      {resident.photo ? (
                        <img
                          src={`http://localhost:5000/uploads/${resident.photo}`}
                          alt="Resident"
                          className="w-12 h-12 object-cover rounded-full border border-gray-200"
                          onError={(e) => { e.target.style.display = "none"; }}
                        />
                      ) : (
                        <span className="text-sm text-gray-500">No Photo</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/editResident/${resident.residentId}`)}
                        className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-150"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleView(resident)}
                        className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-150"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setShowDeactivateConfirm(resident.residentId)}
                        className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition duration-150"
                      >
                        Deactivate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showDeactivateConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h3 className="text-lg font-semibold mb-4">Confirm Deactivation</h3>
              <p className="mb-4">Are you sure you want to deactivate this resident?</p>
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setShowDeactivateConfirm(null)}
                  className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeactivate(showDeactivateConfirm)}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700"
                >
                  Deactivate
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedResident && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full max-h-[80vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Resident Details</h3>
              <div className="space-y-4">
                <p><strong>Resident ID:</strong> {selectedResident.residentId}</p>
                <p><strong>Full Name:</strong> {selectedResident.fullName}</p>
                <p><strong>Date of Birth:</strong> {new Date(selectedResident.dob).toLocaleDateString()}</p>
                <p><strong>Gender:</strong> {selectedResident.gender}</p>
                <p><strong>Phone Number:</strong> {selectedResident.phoneNumber}</p>
                <p><strong>Address:</strong> {selectedResident.address}</p>
                <p><strong>Room Number:</strong> {selectedResident.roomNumber}</p>
                <p><strong>Bed Number:</strong> {selectedResident.bedNumber}</p>
                <p><strong>Date of Admission:</strong> {new Date(selectedResident.dateOfAdmission).toLocaleDateString()}</p>
                <p><strong>Family Contact Name:</strong> {selectedResident.familyContactName}</p>
                <p><strong>Family Contact Phone:</strong> {selectedResident.familyContactPhone}</p>
                <p><strong>Relationship to Resident:</strong> {selectedResident.relationshipToResident}</p>
                <p><strong>Family Contact Email:</strong> {selectedResident.familyContactEmail}</p>
                {selectedResident.photo ? (
                  <div>
                    <strong>Photo:</strong>
                    <img
                      src={`http://localhost:5000/uploads/${selectedResident.photo}`}
                      alt="Resident"
                      className="mt-2 w-32 h-32 object-cover rounded-md border border-gray-200"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  </div>
                ) : (
                  <p><strong>Photo:</strong> No Photo Available</p>
                )}
              </div>
              <div className="flex justify-end mt-6">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  );
}

export default ResidentList;