import React from "react";

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <span>
          © {new Date().getFullYear()} Smart Digital Library Management System
        </span>

        <span style={styles.muted}>
          Built with Spring Boot + React
        </span>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    background: "#1e293b",
    color: "#94a3b8",
    padding: "1rem 0",
    fontSize: "0.85rem",
    marginTop: "auto",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 1rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap", // makes it responsive
    gap: "0.5rem",
  },

  muted: {
    color: "#64748b",
  },
};