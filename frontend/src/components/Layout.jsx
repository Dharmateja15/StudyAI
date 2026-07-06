import { useState } from "react";
import { NavLink } from "react-router-dom";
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
  File
} from "lucide-react";

function Layout({ children, activeFilename }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileOpen(!mobileOpen);
  };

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
          {activeFilename ? (
            <div className="active-material-badge">
              <p>Active Material</p>
              <strong>
                <File size={12} style={{ display: "inline", marginRight: "4px" }} />
                {activeFilename}
              </strong>
            </div>
          ) : (
            <div className="active-material-badge" style={{ borderColor: "rgba(239, 68, 68, 0.2)" }}>
              <p style={{ color: "#ef4444" }}>No material active</p>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Upload a file to start</span>
            </div>
          )}
          
          <div className="sidebar-settings-placeholder">
            <Settings size={16} />
            <span>Settings (Placeholder)</span>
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
