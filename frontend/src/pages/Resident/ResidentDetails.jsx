import React, { useEffect, useState } from "react";
import axios from "axios";

const ResidentDetails = () => {
  const [resident, setResident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResidentDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log("JWT Token from localStorage:", token);

        if (!token) {
          setError("Unauthorized. Please log in.");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          "http://localhost:5000/api/residents/resident-details",
          {
            headers: { "x-auth-token": token },
          }
        );

        console.log("API Response:", response);
        setResident(response.data);
      } catch (error) {
        console.error("Error fetching resident details:", error);
        setError("Failed to load resident details.");
      } finally {
        setLoading(false);
      }
    };

    fetchResidentDetails();
  }, []);

  // Calculate age based on date of birth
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

  if (loading)
    return (
      <p className="text-center text-green-600 text-xl font-medium animate-pulse mt-10">
        Loading resident details...
      </p>
    );
  if (error)
    return (
      <p className="text-center text-red-500 text-xl font-medium mt-10">
        {error} (Please contact support if this persists)
      </p>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-green-100 max-h-[90vh] overflow-y-auto">
          <h3 className="text-3xl font-bold text-green-800 mb-8 text-center">
            Resident Profile
          </h3>

          {resident ? (
            <>
              {/* Resident Details Section */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-10">
                {/* Photo Placeholder */}
                <div
                  className="w-40 h-40 bg-gray-100 rounded-full flex items-center justify-center border-4 border-green-200 shadow-md transition-transform duration-300 hover:scale-105"
                  aria-label="Resident photo"
                >
                  {resident.photo ? (
                    <img
                      src={`http://localhost:5000/uploads/${resident.photo}`}
                      alt={`${resident.fullName}'s photo`}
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

                {/* Resident Info */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Resident ID</p>
                    <p className="text-xl text-gray-900 font-medium">{resident.residentId}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Name</p>
                    <p className="text-xl text-gray-900 font-medium">{resident.fullName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Age</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {calculateAge(resident.dob)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Date of Birth</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {new Date(resident.dob).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Gender</p>
                    <p className="text-xl text-gray-900 font-medium capitalize">{resident.gender}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Phone Number</p>
                    <p className="text-xl text-gray-900 font-medium">{resident.phoneNumber || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Room Number</p>
                    <p className="text-xl text-gray-900 font-medium">{resident.roomNumber}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Bed Number</p>
                    <p className="text-xl text-gray-900 font-medium">{resident.bedNumber || "N/A"}</p>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <p className="text-gray-600 text-sm font-semibold">Admission Date</p>
                    <p className="text-xl text-gray-900 font-medium">
                      {new Date(resident.dateOfAdmission).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Family Details Section */}
              <div className="bg-green-50 rounded-xl p-8 border border-green-200">
                <h4 className="text-2xl font-semibold text-green-800 mb-6">
                  Family Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Contact Name</p>
                    <p className="text-xl text-gray-900 font-medium">{resident.familyContactName || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Relationship</p>
                    <p className="text-xl text-gray-900 font-medium capitalize">
                      {resident.relationshipToResident || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Phone</p>
                    <a
                      href={`tel:${resident.familyContactPhone}`}
                      className="text-xl text-blue-600 hover:underline font-medium"
                      aria-label={`Call ${resident.familyContactName || "family contact"} at ${resident.familyContactPhone}`}
                    >
                      {resident.familyContactPhone || "N/A"}
                    </a>
                  </div>
                  <div className="sm:col-span-1">
                    <p className="text-gray-600 text-sm font-semibold">Email</p>
                    <a
                      href={`mailto:${resident.familyContactEmail}`}
                      className="text-xl text-blue-600 hover:underline font-medium"
                      aria-label={`Email ${resident.familyContactName || "family contact"} at ${resident.familyContactEmail}`}
                    >
                      {resident.familyContactEmail || "N/A"}
                    </a>
                  </div>
                  <div className="sm:col-span-1">
                    <p className="text-gray-600 text-sm font-semibold">Address</p>
                    <p className="text-xl text-gray-900 font-medium">{resident.address || "N/A"}</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center text-gray-600 text-lg">
              No resident data found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResidentDetails;