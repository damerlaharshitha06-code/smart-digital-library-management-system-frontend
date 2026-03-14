import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userService } from "../services/userService";

export default function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await userService.register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        phone: form.phone,
        address: form.address
      });
      navigate("/login");
    } catch (err) {
      // FIX: Show actual error message from server if available
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.heading}>Create Account</h2>
        <p style={styles.sub}>Join the Smart Digital Library</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>

          {/* FIX: Use form-group + form-control classes for consistent styling */}
          <div style={styles.row}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">First Name *</label>
              <input className="form-control" type="text" name="firstName"
                placeholder="John" value={form.firstName}
                onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Last Name *</label>
              <input className="form-control" type="text" name="lastName"
                placeholder="Doe" value={form.lastName}
                onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input className="form-control" type="email" name="email"
              placeholder="you@example.com" value={form.email}
              onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input className="form-control" type="password" name="password"
              placeholder="Min. 8 characters" value={form.password}
              onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password *</label>
            <input className="form-control" type="password" name="confirmPassword"
              placeholder="Repeat password" value={form.confirmPassword}
              onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-control" type="text" name="phone"
              placeholder="+91 98765 43210" value={form.phone}
              onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Address</label>
            <textarea className="form-control" name="address" rows={3}
              placeholder="Your address" value={form.address}
              onChange={handleChange} style={{ resize: 'vertical' }} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ width: '100%', marginTop: '0.25rem' }}>
            {loading ? "Creating..." : "Create Account"}
          </button>

        </form>

        <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.875rem", color: "#64748b" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#2563eb", fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    justifyContent: "center",
    padding: "2rem 1rem",
  },
  card: {
    width: "100%",
    maxWidth: "480px",
    padding: "2rem",
    background: "#fff",
    borderRadius: "10px",
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    border: "1px solid #e2e8f0",
  },
  heading: {
    fontSize: "1.5rem",
    fontWeight: 800,
    color: "#1e293b",
    marginBottom: "0.25rem",
  },
  sub: {
    color: "#64748b",
    fontSize: "0.9rem",
    marginBottom: "1.5rem",
  },
  row: {
    display: "flex",
    gap: "1rem",
  },
};
