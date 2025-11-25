import React, { useEffect, useState } from "react";
import axios from "axios";

const FamilyVisitView = () => {
  const [visitRequests, setVisitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [residentId, setResidentId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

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
        setError(
          "Error fetching visit requests: " +
            (err.response?.data?.message || err.message)
        );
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
      const matchesSearch =
        visit.status.toLowerCase().includes(query) ||
        visit.visitorName.toLowerCase().includes(query) ||
        visit.relationship.toLowerCase().includes(query) ||
        visit.purpose.toLowerCase().includes(query) ||
        new Date(visit.visitDate).toLocaleDateString().toLowerCase().includes(query);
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
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-green-800">Your Visit Requests</h2>
            <p className="mt-2 text-sm text-green-600">
              Review all your upcoming and previous visit requests
            </p>
          </div>

          {loading && (
            <div className="flex items-center justify-center">
              <div className="text-green-600 text-xl font-medium animate-pulse">
                Loading your visits...
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center">
              <div className="text-red-500 text-xl font-medium">{error}</div>
            </div>
          )}

          {!loading && !error && visitRequests.length === 0 && (
            <div className="text-center text-gray-500 text-sm p-6">
              No visit requests found.
            </div>
          )}

          {!loading && !error && visitRequests.length > 0 && (
            <div className="space-y-12">
              {/* Search and Filter Bar Moved Here */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 gap-6">
                <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-2/3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Search by name, relationship, purpose, or date..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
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
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                {(searchQuery || statusFilter !== "All") && (
                  <button
                    onClick={clearFilters}
                    className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all text-sm font-medium"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              {/* Upcoming Visits Section */}
              <div>
                <h3 className="text-2xl font-semibold text-green-800 mb-4">
                  Upcoming Visits
                </h3>
                {filteredUpcomingVisits.length === 0 ? (
                  <div className="text-gray-500 text-sm p-6">
                    No upcoming visits match your filters.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-green-100">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-green-600 text-white text-xs uppercase tracking-wider">
                          <th className="p-4 font-semibold">Visit ID</th>
                          <th className="p-4 font-semibold">Visitor Name</th>
                          <th className="p-4 font-semibold">Relationship</th>
                          <th className="p-4 font-semibold">Visit Date</th>
                          <th className="p-4 font-semibold">Visit Time</th>
                          <th className="p-4 font-semibold">Purpose</th>
                          <th className="p-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUpcomingVisits.map((visit) => (
                          <tr
                            key={visit.visitId}
                            className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700"
                          >
                            <td className="p-4 border border-green-200">{visit.visitId}</td>
                            <td className="p-4 border border-green-200">{visit.visitorName}</td>
                            <td className="p-4 border border-green-200">{visit.relationship}</td>
                            <td className="p-4 border border-green-200">
                              {new Date(visit.visitDate).toLocaleDateString()}
                            </td>
                            <td className="p-4 border border-green-200">{visit.visitTime}</td>
                            <td className="p-4 border border-green-200">{visit.purpose}</td>
                            <td className="p-4 border border-green-200">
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
                <h3 className="text-2xl font-semibold text-green-800 mb-4">
                  Previous Visits
                </h3>
                {filteredPreviousVisits.length === 0 ? (
                  <div className="text-gray-500 text-sm p-6">
                    No previous visits match your filters.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-green-100">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-green-600 text-white text-xs uppercase tracking-wider">
                          <th className="p-4 font-semibold">Visit ID</th>
                          <th className="p-4 font-semibold">Visitor Name</th>
                          <th className="p-4 font-semibold">Relationship</th>
                          <th className="p-4 font-semibold">Visit Date</th>
                          <th className="p-4 font-semibold">Visit Time</th>
                          <th className="p-4 font-semibold">Purpose</th>
                          <th className="p-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPreviousVisits.map((visit) => (
                          <tr
                            key={visit.visitId}
                            className="hover:bg-green-50 border-b border-green-100 transition-colors text-sm text-gray-700"
                          >
                            <td className="p-4 border border-green-200">{visit.visitId}</td>
                            <td className="p-4 border border-green-200">{visit.visitorName}</td>
                            <td className="p-4 border border-green-200">{visit.relationship}</td>
                            <td className="p-4 border border-green-200">
                              {new Date(visit.visitDate).toLocaleDateString()}
                            </td>
                            <td className="p-4 border border-green-200">{visit.visitTime}</td>
                            <td className="p-4 border border-green-200">{visit.purpose}</td>
                            <td className="p-4 border border-green-200">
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
    </div>
  );
};

export default FamilyVisitView;