import React from "react";

const Header = () => {
  return (
    <header style={styles.header}>
      <h1 style={styles.title}>Admin Panel</h1>
      <nav>
        <a href="/mainContributionPage" style={styles.button}>Contribute</a>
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
    backgroundColor: "#0056b3",
    color: "#fff",
    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.2)",
    borderRadius: "8px",
  },
  title: {
    margin: 0,
    fontSize: "24px",
  },
  button: {
    backgroundColor: "#66B2FF", 
    color: "#333",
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
