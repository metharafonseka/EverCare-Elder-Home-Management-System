import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const HeaderFamily = () => {
  const navigate = useNavigate();
  const [residentPhoto, setResidentPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResidentPhoto = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please log in to view your profile.");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          "http://localhost:5000/api/residents/resident-details",
          {
            headers: { "x-auth-token": token },
          }
        );

        setResidentPhoto(response.data.photo);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching resident photo:", error);
        setError("Failed to load profile picture.");
        setLoading(false);
      }
    };

    fetchResidentPhoto();
  }, []);

  const handleProfileClick = () => {
    navigate("/resident-details");
  };

  return (
    <header style={styles.header}>
      <h1 style={styles.title}>Family Panel</h1>
      <nav style={styles.nav}>
        <a href="/visit-request" style={styles.link}>
          Request Visit
        </a>
        <a href="/familyVisit" style={styles.link}>
          Visit List
        </a>
        <a href="/logout" style={{ ...styles.link, color: "red" }}>
          Logout
        </a>
        <div
          style={styles.profileContainer}
          onClick={handleProfileClick}
          role="button"
          tabIndex={0}
          onKeyPress={(e) => e.key === "Enter" && handleProfileClick()}
          aria-label="View resident profile"
        >
          {loading ? (
            <div style={styles.placeholder}>Loading...</div>
          ) : error ? (
            <div style={styles.placeholder}>!</div>
          ) : residentPhoto ? (
            <img
              src={`http://localhost:5000/uploads/${residentPhoto}`}
              alt="Resident Profile"
              style={styles.profilePic}
            />
          ) : (
            <div style={styles.placeholder}>
              <svg
                style={styles.placeholderIcon}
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
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 30px",
    backgroundColor: "#333",
    color: "#fff",
    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.2)",
  },
  title: {
    margin: 0,
    fontSize: "24px",
  },
  nav: {
    display: "flex",
    gap: "20px",
    alignItems: "center",
  },
  link: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "18px",
  },
  profileContainer: {
    cursor: "pointer",
    transition: "transform 0.2s",
  },
  profilePic: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #fff",
  },
  placeholder: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "#555",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: "14px",
  },
  placeholderIcon: {
    width: "24px",
    height: "24px",
  },
};

// Add hover effect via JavaScript since inline styles don't support :hover
const addHoverEffect = (element) => {
  element.addEventListener("mouseenter", () => {
    element.style.transform = "scale(1.1)";
  });
  element.addEventListener("mouseleave", () => {
    element.style.transform = "scale(1)";
  });
};

// Apply hover effect after component mounts
document.addEventListener("DOMContentLoaded", () => {
  const profileContainers = document.querySelectorAll(
    "[aria-label='View resident profile']"
  );
  profileContainers.forEach(addHoverEffect);
});

export default HeaderFamily;