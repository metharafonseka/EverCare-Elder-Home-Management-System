import React, { useEffect, useState } from "react";
import axios from "axios";


const FamilyVisitView = () => {
  const [visitRequests, setVisitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [residentId, setResidentId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All"); // New state for status filter

  useEffect(() => {
    const fetchResidentDetailsAndVisits = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please log in to view your visit requests.");
          setLoading(false);
          return;
        }

        const residentResponse = await axios.get(
          "http://localhost:5000/api/residents/resident-details",
          { headers: { "x-auth-token": token } }
        );
        const fetchedResidentId = residentResponse.data.residentId;
        setResidentId(fetchedResidentId);

        const visitsResponse = await axios.get(
          "http://localhost:5000/api/visit/visit-requests"
        );

        const familyVisits = visitsResponse.data.filter(
          (visit) => visit.residentId === fetchedResidentId
        );
        setVisitRequests(familyVisits);
        setLoading(false);
      } catch (err) {
        setError("Error fetching visit requests: " + (err.response?.data?.message || err.message));
        setLoading(false);
      }
    };

    fetchResidentDetailsAndVisits();
  }, []);

  const getVisitDateTime = (visit) => {
    const [hours, minutes] = visit.visitTime.split(":");
    const visitDate = new Date(visit.visitDate);
    visitDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    return visitDate;
  };

  const now = new Date();
  const upcomingVisits = visitRequests.filter((visit) => {
    const visitDateTime = getVisitDateTime(visit);
    return visitDateTime >= now;
  });
  const previousVisits = visitRequests.filter((visit) => {
    const visitDateTime = getVisitDateTime(visit);
    return visitDateTime < now;
  });

  const filterVisits = (visits) => {
    return visits.filter((visit) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = (
        visit.status.toLowerCase().includes(query) ||
        visit.visitorName.toLowerCase().includes(query) ||
        visit.relationship.toLowerCase().includes(query) ||
        visit.purpose.toLowerCase().includes(query) ||
        new Date(visit.visitDate).toLocaleDateString().toLowerCase().includes(query)
      );
      const matchesStatus = statusFilter === "All" || visit.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  };

  const filteredUpcomingVisits = filterVisits(upcomingVisits);
  const filteredPreviousVisits = filterVisits(previousVisits);

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

  return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 text-green-800">
            Your Visit Requests
          </h2>

          {loading && (
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-green-500 border-opacity-25 mx-auto"></div>
              <p className="mt-2 text-green-600 font-medium">Loading your visits...</p>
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
            <div className="space-y-12">
              {/* Upcoming Visits Section */}
              <div>
                <h3 className="text-2xl font-semibold text-green-700 mb-4">
                  Upcoming Visits
                </h3>
                {/* Enhanced Search and Filter Bar */}
                <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center bg-white p-4 rounded-lg shadow-md">
                  <div className="relative w-full sm:w-2/3">
                    <input
                      type="text"
                      placeholder="Search by name, relationship, purpose, or date..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    />
                    <svg
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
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
                    className="w-full sm:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all bg-white"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  {(searchQuery || statusFilter !== "All") && (
                    <button
                      onClick={clearFilters}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
                {filteredUpcomingVisits.length === 0 ? (
                  <p className="text-gray-600 bg-white p-6 rounded-lg shadow-lg">
                    No upcoming visits match your filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto bg-white rounded-xl shadow-2xl p-6">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-green-600 text-white">
                          <th className="p-4 text-left rounded-tl-xl">Visit ID</th>
                          <th className="p-4 text-left">Visitor Name</th>
                          <th className="p-4 text-left">Relationship</th>
                          <th className="p-4 text-left">Visit Date</th>
                          <th className="p-4 text-left">Visit Time</th>
                          <th className="p-4 text-left">Purpose</th>
                          <th className="p-4 text-left rounded-tr-xl">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUpcomingVisits.map((visit, index) => (
                          <tr
                            key={visit.visitId}
                            className={`${
                              index % 2 === 0 ? "bg-gray-50" : "bg-white"
                            } hover:bg-green-50 transition-all duration-200`}
                          >
                            <td className="p-4 text-black">{visit.visitId}</td>
                            <td className="p-4 text-black">{visit.visitorName}</td>
                            <td className="p-4 text-black">{visit.relationship}</td>
                            <td className="p-4 text-black">
                              {new Date(visit.visitDate).toLocaleDateString()}
                            </td>
                            <td className="p-4 text-black">{visit.visitTime}</td>
                            <td className="p-4 text-black">{visit.purpose}</td>
                            <td className="p-4">
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  visit.status === "Pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : visit.status === "Approved"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {visit.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Previous Visits Section */}
              <div>
                <h3 className="text-2xl font-semibold text-green-700 mb-4">
                  Previous Visits
                </h3>
                {filteredPreviousVisits.length === 0 ? (
                  <p className="text-gray-600 bg-white p-6 rounded-lg shadow-lg">
                    No previous visits match your filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto bg-white rounded-xl shadow-2xl p-6">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-green-600 text-white">
                          <th className="p-4 text-left rounded-tl-xl">Visit ID</th>
                          <th className="p-4 text-left">Visitor Name</th>
                          <th className="p-4 text-left">Relationship</th>
                          <th className="p-4 text-left">Visit Date</th>
                          <th className="p-4 text-left">Visit Time</th>
                          <th className="p-4 text-left">Purpose</th>
                          <th className="p-4 text-left rounded-tr-xl">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPreviousVisits.map((visit, index) => (
                          <tr
                            key={visit.visitId}
                            className={`${
                              index % 2 === 0 ? "bg-gray-50" : "bg-white"
                            } hover:bg-green-50 transition-all duration-200`}
                          >
                            <td className="p-4 text-black">{visit.visitId}</td>
                            <td className="p-4 text-black">{visit.visitorName}</td>
                            <td className="p-4 text-black">{visit.relationship}</td>
                            <td className="p-4 text-black">
                              {new Date(visit.visitDate).toLocaleDateString()}
                            </td>
                            <td className="p-4 text-black">{visit.visitTime}</td>
                            <td className="p-4 text-black">{visit.purpose}</td>
                            <td className="p-4">
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  visit.status === "Pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : visit.status === "Approved"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {visit.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
  );
};

export default FamilyVisitView;