import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Building2,
  Package,
  LogOut,
  Scale,
  RefreshCw,
} from "lucide-react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Companies from "./components/Companies";
import Products from "./components/Products";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState("dashboard");
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const API_URL = "https://pricemangement.onrender.com";

  // 1. Check if user session exists on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("vendor_compare_active_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {
        localStorage.removeItem("vendor_compare_active_user");
      }
    }
  }, []);

  // 2. Fetch companies from server
  const fetchCompanies = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `${API_URL}/api/companies?userId=${currentUser.id}`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch companies from database.");
      }
      const data = await response.json();
      setCompanies(data);
    } catch (err) {
      console.error(err);
      setError("Could not establish connection to MongoDB Atlas database.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch when user logs in
  useEffect(() => {
    if (currentUser) {
      fetchCompanies();
      setView("dashboard");
      setSelectedCompanyId(null);
    } else {
      setCompanies([]);
      setSelectedCompanyId(null);
    }
  }, [currentUser]);

  // Auth actions
  const handleLogin = (user) => {
    localStorage.setItem("vendor_compare_active_user", JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem("vendor_compare_active_user");
    setCurrentUser(null);
  };

  // Company management actions (add or edit)
  const handleAddOrEditCompany = async (companyData, editId = null) => {
    try {
      if (editId) {
        // Edit Company
        const response = await fetch(`${API_URL}/api/companies/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(companyData),
        });
        if (!response.ok) throw new Error("Failed to update company.");
        const updated = await response.json();
        setCompanies((prev) =>
          prev.map((c) => (c._id === editId || c.id === editId ? updated : c)),
        );
      } else {
        // Add Company
        const response = await fetch(`${API_URL}/api/companies`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUser.id, ...companyData }),
        });
        if (!response.ok) throw new Error("Failed to create company.");
        const created = await response.json();
        setCompanies((prev) => [created, ...prev]);
      }
    } catch (err) {
      console.error(err);
      alert(
        "Failed to save company to MongoDB database. Verify server is running.",
      );
    }
  };

  const handleDeleteCompany = async (companyId) => {
    if (
      !confirm(
        "Are you sure you want to delete this company? All associated products and prices will be permanently deleted from MongoDB.",
      )
    ) {
      return;
    }
    try {
      const response = await fetch(`${API_URL}/api/companies/${companyId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete company.");

      setCompanies((prev) =>
        prev.filter((c) => c._id !== companyId && c.id !== companyId),
      );
      if (selectedCompanyId === companyId) {
        setSelectedCompanyId(null);
        setView("companies");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete company from database.");
    }
  };

  // Render active view
  const renderView = () => {
    if (loading) {
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
            gap: "0.5rem",
            color: "var(--text-muted)",
          }}
        >
          <RefreshCw
            size={24}
            style={{ animation: "spin 1s linear infinite" }}
          />
          <span>Synchronizing with MongoDB Atlas...</span>
        </div>
      );
    }

    switch (view) {
      case "dashboard":
        return (
          <Dashboard
            currentUser={currentUser}
            setView={(v) => {
              setView(v);
              setSelectedCompanyId(null);
            }}
            setSelectedCompanyId={setSelectedCompanyId}
          />
        );
      case "companies":
        return (
          <Companies
            currentUser={currentUser}
            companies={companies}
            selectedCompanyId={selectedCompanyId}
            setSelectedCompanyId={setSelectedCompanyId}
            onAddCompany={handleAddOrEditCompany}
            onEditCompany={handleAddOrEditCompany}
            onDeleteCompany={handleDeleteCompany}
          />
        );
      case "products":
        return <Products currentUser={currentUser} />;
      default:
        return (
          <Dashboard
            currentUser={currentUser}
            setView={setView}
            setSelectedCompanyId={setSelectedCompanyId}
          />
        );
    }
  };

  // If user is not logged in, show Auth login screen
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-container">
          <Scale size={26} className="logo-icon" />
          <span className="logo-text">RateCompare</span>
        </div>

        <nav className="nav-links">
          <div
            className={`nav-item ${view === "dashboard" ? "active" : ""}`}
            onClick={() => {
              setView("dashboard");
              setSelectedCompanyId(null);
            }}
          >
            <LayoutDashboard size={20} />
            <span className="nav-text">Dashboard</span>
          </div>

          <div
            className={`nav-item ${view === "companies" ? "active" : ""}`}
            onClick={() => {
              setView("companies");
              setSelectedCompanyId(null);
            }}
          >
            <Building2 size={20} />
            <span className="nav-text">Companies</span>
          </div>

          <div
            className={`nav-item ${view === "products" ? "active" : ""}`}
            onClick={() => {
              setView("products");
              setSelectedCompanyId(null);
            }}
          >
            <Package size={20} />
            <span className="nav-text">Products</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-info">
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Logged in as
              </span>
              <span className="username-display">{currentUser.username}</span>
            </div>
            <button
              className="logout-btn"
              onClick={handleLogout}
              title="Log Out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel View Area */}
      <main className="main-content">
        {error && (
          <div
            style={{
              color: "var(--danger)",
              marginBottom: "1.5rem",
              background: "rgba(239, 68, 68, 0.1)",
              padding: "0.75rem 1.25rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
            }}
          >
            {error}
          </div>
        )}
        {renderView()}
      </main>
    </div>
  );
}
