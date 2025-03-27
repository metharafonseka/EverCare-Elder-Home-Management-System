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
      <p className="text-center text-gray-600 text-lg mt-10 animate-pulse">
        Loading resident details...
      </p>
    );
  if (error)
    return (
      <p className="text-center text-red-600 text-lg mt-10">
        {error} (Please contact support if this persists)
      </p>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <section
        className="bg-white rounded-xl shadow-lg max-w-5xl w-full mx-auto p-6 sm:p-8 transform transition-all duration-500 hover:shadow-xl"
        aria-labelledby="resident-profile"
      >
        <h2
          id="resident-profile"
          className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-6 text-center"
        >
          Resident Profile
        </h2>

        {resident ? (
          <>
            {/* Resident Details Section */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
              {/* Photo Placeholder */}
              <div
                className="w-28 h-28 bg-gray-100 rounded-full flex items-center justify-center border-2 border-gray-200 shadow-sm transition-transform duration-300 hover:scale-105"
                aria-label="Resident photo"
              >
                {resident.photo ? (
                  <img
                    src={`http://localhost:5000/uploads/${resident.photo}`}
                    alt={`${resident.fullName}'s photo`}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <svg
                    className="w-14 h-14 text-gray-400"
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
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Name</p>
                  <p className="text-lg text-gray-900">{resident.fullName}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Age</p>
                  <p className="text-lg text-gray-900">
                    {calculateAge(resident.dob)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Date of Birth</p>
                  <p className="text-lg text-gray-900">
                    {new Date(resident.dob).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Gender</p>
                  <p className="text-lg text-gray-900 capitalize">{resident.gender}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Room Number</p>
                  <p className="text-lg text-gray-900">{resident.roomNumber}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Bed Number</p>
                  <p className="text-lg text-gray-900">{resident.bedNumber}</p>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <p className="text-gray-500 text-sm font-medium">Admission Date</p>
                  <p className="text-lg text-gray-900">
                    {new Date(resident.dateOfAdmission).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Family Details Section */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">
                Family Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Contact Name</p>
                  <p className="text-lg text-gray-900">{resident.familyContactName}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Relationship</p>
                  <p className="text-lg text-gray-900 capitalize">
                    {resident.relationshipToResident}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Phone</p>
                  <a
                    href={`tel:${resident.familyContactPhone}`}
                    className="text-lg text-blue-600 hover:underline"
                    aria-label={`Call ${resident.familyContactName} at ${resident.familyContactPhone}`}
                  >
                    {resident.familyContactPhone}
                  </a>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">Email</p>
                  <a
                    href={`mailto:${resident.familyContactEmail}`}
                    className="text-lg text-blue-600 hover:underline"
                    aria-label={`Email ${resident.familyContactName} at ${resident.familyContactEmail}`}
                  >
                    {resident.familyContactEmail}
                  </a>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <p className="text-gray-500 text-sm font-medium">Address</p>
                  <p className="text-lg text-gray-900">{resident.address}</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <p className="text-center text-gray-600 text-lg">
            No resident data found.
          </p>
        )}
      </section>
    </div>
  );
};

export default ResidentDetails;