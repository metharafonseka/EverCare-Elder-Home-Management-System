//DeactivateResidnetList.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function DeactivatedResidentList() {
  const [residents, setResidents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchResidents = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/residents?isActive=false");
        if (!response.ok) throw new Error("Failed to fetch deactivated residents");

        const data = await response.json();
        if (isMounted) setResidents(data);
      } catch (error) {
        console.error("Error fetching deactivated residents:", error);
      }
    };

    fetchResidents();
    return () => { isMounted = false; };
  }, []);

  const handleReactivate = async (residentId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/residents/${residentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: true })
      });
      
      if (!response.ok) throw new Error("Failed to reactivate resident");
      
      setResidents(residents.filter(r => r.residentId !== residentId));
    } catch (error) {
      console.error("Error reactivating resident:", error);
    }
  };

  return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Deactivated Resident List</h2>
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 bg-gray-600 text-white font-medium rounded-md hover:bg-gray-700 transition duration-150"
          >
            Back to Active Residents
          </button>
        </div>

        {residents.length === 0 ? (
          <div className="text-center text-gray-600 py-10">No deactivated residents found.</div>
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
                    <td className="px-4 py-3 text-sm font-medium">
                      <button
                        onClick={() => handleReactivate(resident.residentId)}
                        className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-150"
                      >
                        Reactivate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
  );
}

export default DeactivatedResidentList;

