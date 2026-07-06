import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  BookOpen, 
  UploadCloud, 
  FileText, 
  Layers, 
  HelpCircle, 
  Calendar, 
  LayoutDashboard, 
  Settings, 
  Menu, 
  X,
  File,
  LogOut
} from "lucide-react";

function Layout({ children, activeFilename }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const toggleMobileMenu = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // If there is no user logged in, bypass sidebar layouts (e.g. for Login and Register pages)
  if (!currentUser) {
    return <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-dark)" }}>{children}</div>;
  }

  const navItems = [
    { name: "Home", path: "/", icon: BookOpen },
    { name: "Upload", path: "/upload", icon: UploadCloud },
    { name: "Summary", path: "/summary", icon: FileText },
    { name: "Flashcards", path: "/flashcards", icon: Layers },
    { name: "Quiz", path: "/quiz", icon: HelpCircle },
    { name: "Schedule", path: "/schedule", icon: Calendar },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  ];

  return (
    <div className="app-container">
      {/* Mobile Header */}
      <header className="mobile-header">
        <div className="sidebar-logo">
          <BookOpen size={24} />
          <h1>StudyAI</h1>
        </div>
        <button className="menu-toggle" onClick={toggleMobileMenu}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Sidebar Nav */}
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <BookOpen size={28} />
          <h1>StudyAI</h1>
        </div>

        <nav className="sidebar-menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => 
                  `sidebar-link ${isActive ? "active" : ""}`
                }
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ 
            fontSize: "12px", 
            borderBottom: "1px solid var(--border)", 
            paddingBottom: "10px", 
            marginBottom: "10px",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap"
          }}>
            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "11px" }}>Logged in as:</p>
            <strong style={{ color: "var(--text-main)" }} title={currentUser.email}>
              {currentUser.email}
            </strong>
          </div>

          {activeFilename ? (
            <div className="active-material-badge">
              <p>Active Material</p>
              <strong style={{ fontSize: "11px" }}>
                <File size={11} style={{ display: "inline", marginRight: "4px" }} />
                {activeFilename}
              </strong>
            </div>
          ) : (
            <div className="active-material-badge" style={{ borderColor: "rgba(239, 68, 68, 0.2)" }}>
              <p style={{ color: "#ef4444" }}>No material active</p>
              <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>Upload a file to start</span>
            </div>
          )}
          
          <div className="sidebar-settings-placeholder" style={{ marginTop: "8px" }}>
            <Settings size={14} />
            <span style={{ fontSize: "13px" }}>Settings (Placeholder)</span>
          </div>

          <div 
            className="sidebar-settings-placeholder" 
            onClick={handleLogout}
            style={{ color: "var(--danger)", marginTop: "12px", borderTop: "1px solid var(--border)", paddingTop: "10px" }}
          >
            <LogOut size={14} />
            <span style={{ fontSize: "13px", fontWeight: "600" }}>Sign Out</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default Layout;
