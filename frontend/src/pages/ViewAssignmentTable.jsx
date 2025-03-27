import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const ViewAssignmentTable = () => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [caregiverId, setCaregiverId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if the user is a logged-in caregiver
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userType = localStorage.getItem("userType");

    if (!token || userType !== "caregiver") {
      navigate("/caregiver/assignments");
    }
  }, [navigate]);

  // Fetch caregiverId and assignments
  useEffect(() => {
    const fetchCaregiverAssignments = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("No token found. Please log in.");
        }

        // Decode the JWT token to get the email
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decodedToken = JSON.parse(jsonPayload);
        const userEmail = decodedToken.email;

        if (!userEmail) {
          throw new Error("No email found in token");
        }

        console.log("User Email from Token:", userEmail);

        // Fetch caregiver details to get caregiverId
        const caregiverResponse = await fetch(
          `http://localhost:5000/api/caregiver?email=${encodeURIComponent(userEmail)}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!caregiverResponse.ok) {
          const errorText = await caregiverResponse.text();
          throw new Error(
            `Failed to fetch caregiver: ${caregiverResponse.status} - ${errorText}`
          );
        }
        const caregiver = await caregiverResponse.json();
        setCaregiverId(caregiver.caregiverId);

        console.log("Caregiver:", caregiver);

        // Fetch assignments for the caregiver
        const assignmentsResponse = await fetch(
          `http://localhost:5000/api/caregiverassignments/${caregiver.caregiverId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!assignmentsResponse.ok) {
          const errorText = await assignmentsResponse.text();
          throw new Error(
            `Failed to fetch assignments: ${assignmentsResponse.status} - ${errorText}`
          );
        }
        const assignmentsData = await assignmentsResponse.json();

        console.log("Caregiver Assignments:", assignmentsData);
        setAssignments(assignmentsData);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching caregiver assignments:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCaregiverAssignments();
  }, []);

  // Inline styles (same as provided)
  const containerStyle = {
    padding: "20px",
    maxWidth: "1000px",
    margin: "0 auto",
  };

  const headingStyle = {
    textAlign: "center",
    color: "#333",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
  };

  const thTdStyle = {
    border: "1px solid #ddd",
    padding: "10px",
    textAlign: "left",
  };

  const thStyle = {
    ...thTdStyle,
    backgroundColor: "#4caf50",
    color: "white",
  };

  const evenRowStyle = {
    backgroundColor: "#f2f2f2",
  };

  const noDataStyle = {
    textAlign: "center",
    color: "#666",
  };

  if (loading) return <div>Loading your assignments...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div style={containerStyle}>
      <h2 style={headingStyle}>My Assigned Residents</h2>
      {assignments.length === 0 ? (
        <p style={noDataStyle}>No residents assigned to you yet.</p>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Assign ID</th>
              <th style={thStyle}>Resident ID</th>
              <th style={thStyle}>Shift</th>
              <th style={thStyle}>Date</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment, index) => (
              <tr
                key={assignment._id}
                style={index % 2 === 0 ? {} : evenRowStyle}
              >
                <td style={thTdStyle}>{assignment.id}</td>
                <td style={thTdStyle}>{assignment.residentId}</td>
                <td style={thTdStyle}>{assignment.shift}</td>
                <td style={thTdStyle}>{assignment.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ViewAssignmentTable;