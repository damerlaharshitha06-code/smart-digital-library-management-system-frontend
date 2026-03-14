import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SearchBooks from "./pages/SearchBooks";
import IssueReturn from "./pages/IssueReturn";
import BorrowHistory from "./pages/BorrowHistory";
import AdminDashboard from "./pages/AdminDashboard";

/* ================= PRIVATE ROUTE ================= */

function PrivateRoute({ children }) {

  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "80px" }}>
        Loading...
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

/* ================= ADMIN ROUTE ================= */

function AdminRoute({ children }) {

  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "80px" }}>
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin()) {
    return <Navigate to="/" replace />;
  }

  return children;
}

/* ================= ROUTES ================= */

function AppRoutes() {
  return (
    <BrowserRouter>

      <Navbar />

      <div className="page-content">

        <Routes>

          {/* Public Routes */}

          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route path="/search" element={<SearchBooks />} />

          {/* User Routes */}

          <Route
            path="/borrow-history"
            element={
              <PrivateRoute>
                <BorrowHistory />
              </PrivateRoute>
            }
          />

          {/* Admin Routes */}

          <Route
            path="/issue-return"
            element={
              <AdminRoute>
                <IssueReturn />
              </AdminRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* Invalid Route */}

          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>

      </div>

      <Footer />

    </BrowserRouter>
  );
}

/* ================= MAIN APP ================= */

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}