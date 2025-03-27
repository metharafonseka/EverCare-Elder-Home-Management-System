import React from "react";

const Header = () => {
  return (
    <header style={styles.header}>
      <h1 style={styles.title}>Admin Panel</h1>
      <nav style={styles.nav}>
        <a href="/residentList" style={styles.link}>Resident</a>
        <a href="/adminvisit" style={styles.link}>Visit Requests</a>
        <a href="/addResident" style={styles.link}>Add Resident</a>
        <a href="/logout" style={{ ...styles.link, color: "red" }}>Logout</a>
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
  },
  link: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "18px",
  },
};

export default Header;
