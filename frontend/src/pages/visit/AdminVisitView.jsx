import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminVisitView = () => {
  const [visitRequests, setVisitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVisitRequests();
  }, []);

  const fetchVisitRequests = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/visit/visit-requests");
      setVisitRequests(response.data);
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
    } catch (err) {
      console.error(`Error updating visit request to ${status}:`, err);
    }
  };

  return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 text-green-800">
            Admin Visit Requests Dashboard
          </h2>

          {loading && (
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-green-500 border-opacity-25 mx-auto"></div>
              <p className="mt-2 text-green-600 font-medium">Loading visit requests...</p>
            </div>
          )}

          {error && (
            <p className="text-center text-red-500 bg-red-100 p-4 rounded-lg shadow-md">
              {error}
            </p>
          )}

          {!loading && !error && visitRequests.length === 0 && (
            <p className="text-center text-gray-600 bg-white p-6 rounded-lg shadow-lg">
              No visit requests found.
            </p>
          )}

          {!loading && !error && visitRequests.length > 0 && (
            <div className="overflow-x-auto bg-white rounded-xl shadow-2xl p-6">
              <table className="w-full">
                <thead>
                  <tr className="bg-green-600 text-white">
                    <th className="p-4 text-left rounded-tl-xl">Visit ID</th>
                    <th className="p-4 text-left">Resident ID</th>
                    <th className="p-4 text-left">Resident Name</th>
                    <th className="p-4 text-left">Visitor Name</th>
                    <th className="p-4 text-left">Relationship</th>
                    <th className="p-4 text-left">Visit Date</th>
                    <th className="p-4 text-left">Visit Time</th>
                    <th className="p-4 text-left">Purpose</th>
                    <th className="p-4 text-left">Status</th>
                    <th className="p-4 text-left rounded-tr-xl">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visitRequests.map((request, index) => (
                    <tr 
                      key={request.visitId}
                      className={`${
                        index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                      } hover:bg-green-50 transition-all duration-200`}
                    >
                      <td className="p-4 text-black">{request.visitId}</td>
                      <td className="p-4 text-black">{request.residentId}</td>
                      <td className="p-4 text-black">{request.residentName}</td>
                      <td className="p-4 text-black">{request.visitorName}</td>
                      <td className="p-4 text-black">{request.relationship}</td>
                      <td className="p-4 text-black">
                        {new Date(request.visitDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-black">{request.visitTime}</td>
                      <td className="p-4 text-black">{request.purpose}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          request.status === 'Pending' 
                            ? 'bg-yellow-100 text-yellow-800'
                            : request.status === 'Approved'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {request.status}
                        </span>
                      </td>
                      <td className="p-4">
                      <div className="flex space-x-3">
                        <button
                          onClick={() => updateVisitStatus(request.visitId, "Approved")}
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
                          onClick={() => updateVisitStatus(request.visitId, "Rejected")}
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
      </div>
  );
};

export default AdminVisitView;