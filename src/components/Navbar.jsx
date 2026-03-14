import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname === path ? "nav-link active" : "nav-link";

  const admin = isAdmin ? isAdmin() : false;

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.brand}>
          📚 SmartLibrary
        </Link>

        <div style={{ ...styles.links, display: menuOpen ? "flex" : undefined }}>
          <Link to="/" style={styles.link} className={isActive("/")}>
            Home
          </Link>

          <Link to="/search" style={styles.link} className={isActive("/search")}>
            Search Books
          </Link>

          {user && (
            <>
              <Link to="/borrow-history" style={styles.link}>
                My History
              </Link>

              {admin && (
                <>
                  <Link to="/issue-return" style={styles.link}>
                    Issue / Return
                  </Link>

                  <Link to="/admin" style={styles.link}>
                    Admin
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        <div style={styles.authArea}>
          {user ? (
            <>
              <span style={styles.userName}>
                👤 {user.name || user.username}
              </span>

              {admin && <span style={styles.adminBadge}>Admin</span>}

              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.loginBtn}>
                Login
              </Link>

              <Link to="/register" style={styles.registerBtn}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: "#1e293b",
    color: "#fff",
    height: "64px",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 1rem",
    height: "100%",
    display: "flex",
    alignItems: "center",
    gap: "2rem",
  },

  brand: {
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#fff",
    textDecoration: "none",
    whiteSpace: "nowrap",
  },

  links: {
    display: "flex",
    gap: "0.25rem",
    flex: 1,
  },

  link: {
    color: "#cbd5e1",
    textDecoration: "none",
    padding: "0.4rem 0.75rem",
    borderRadius: "6px",
    fontSize: "0.9rem",
    transition: "all 0.15s",
    whiteSpace: "nowrap",
  },

  authArea: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    marginLeft: "auto",
    whiteSpace: "nowrap",
  },

  userName: {
    fontSize: "0.875rem",
    color: "#e2e8f0",
  },

  adminBadge: {
    background: "#2563eb",
    color: "#fff",
    padding: "0.15rem 0.5rem",
    borderRadius: "999px",
    fontSize: "0.7rem",
    fontWeight: 600,
  },

  logoutBtn: {
    background: "#dc2626",
    color: "#fff",
    padding: "0.4rem 0.9rem",
    borderRadius: "6px",
    fontSize: "0.875rem",
    fontWeight: 500,
    cursor: "pointer",
    border: "none",
  },

  loginBtn: {
    color: "#cbd5e1",
    textDecoration: "none",
    padding: "0.4rem 0.75rem",
    fontSize: "0.875rem",
  },

  registerBtn: {
    background: "#2563eb",
    color: "#fff",
    padding: "0.4rem 0.9rem",
    borderRadius: "6px",
    fontSize: "0.875rem",
    fontWeight: 500,
    textDecoration: "none",
  },
};