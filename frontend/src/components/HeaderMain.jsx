import React from 'react';
import { FaHome } from 'react-icons/fa'; // Importing the Home icon

const Header = () => {
  return (
    <header style={styles.header}>
      {/* EverCare Logo/Name with Home Icon */}
      <div className="flex items-center justify-center">
        <FaHome className="text-white text-3xl mr-3" />
        <h1 className="text-3xl font-bold tracking-tight text-center">
          EverCare
        </h1>
      </div>
      <nav>
        <a href="/fin" style={styles.button}>Contribute</a>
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
    backgroundColor: "#16a34a", // Tailwind's bg-green-600 hex equivalent
    color: "#fff",
    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.2)",
   // borderRadius: "8px",
  },
  title: {
    margin: 0,
    fontSize: "24px",
  },
  button: {
    backgroundColor: "#86efac", // lighter green (like bg-green-300)
    color: "#1e3a1e",
    textDecoration: "none",
    fontSize: "18px",
    fontWeight: "bold",
    padding: "10px 20px",
    borderRadius: "6px",
    transition: "background-color 0.3s ease",
    border: "none",
    cursor: "pointer",
    display: "inline-block",
  },
};

export default Header;