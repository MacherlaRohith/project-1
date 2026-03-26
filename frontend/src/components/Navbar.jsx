import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo" onClick={closeMenu}>
        Eventify
      </Link>

      {/* Mobile Toggle Button */}
      <button 
        className="mobile-toggle" 
        onClick={toggleMenu}
        aria-label="Toggle navigation"
        style={{
          display: "none",
          background: "none",
          border: "none",
          color: "#fff",
          fontSize: "24px",
          cursor: "pointer",
          padding: "8px"
        }}
      >
        {isMenuOpen ? "✕" : "☰"}
      </button>

      <div className={`navbar-links ${isMenuOpen ? "mobile-open" : ""}`} style={{
        display: "flex",
        alignItems: "center",
        gap: "4px"
      }}>
        <Link to="/" className={`nav-item ${isActive("/") ? "active" : ""}`} onClick={closeMenu}>Home</Link>
        {user && user.role === "user" && (
          <Link to="/events" className={`nav-item ${isActive("/events") ? "active" : ""}`} onClick={closeMenu}>Events</Link>
        )}
        
        {user ? (
          <>
            {user.role === "user" && (
              <>
                <Link to="/my-bookings" className={`nav-item ${isActive("/my-bookings") ? "active" : ""}`} onClick={closeMenu}>My Bookings</Link>
                <Link to="/wishlist" className={`nav-item ${isActive("/wishlist") ? "active" : ""}`} onClick={closeMenu}>Wishlist</Link>
              </>
            )}
            
            {user.role === "organizer" && (
              <>
                <Link to="/organizer/dashboard" className={`nav-item ${isActive("/organizer/dashboard") ? "active" : ""}`} onClick={closeMenu}>Dashboard</Link>
                <Link to="/organizer/create" className={`nav-item ${isActive("/organizer/create") ? "active" : ""}`} onClick={closeMenu}>Create Event</Link>
              </>
            )}
            
            {user.role === "admin" && (
              <Link to="/admin" className={`nav-item ${isActive("/admin") ? "active" : ""}`} onClick={closeMenu}>Admin Portal</Link>
            )}

            <button onClick={handleLogout} className="btn-secondary btn-logout" style={{ marginLeft: "12px", padding: "8px 20px" }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-item" onClick={closeMenu}>Login</Link>
            <Link to="/register" className="btn-primary" style={{ padding: "10px 24px" }} onClick={closeMenu}>Register</Link>
          </>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-toggle {
            display: block !important;
          }
          
          .navbar-links {
            position: fixed;
            top: 70px;
            left: 0;
            width: 100%;
            background: #0f172a;
            flex-direction: column;
            padding: 24px;
            gap: 16px !important;
            transform: translateY(-150%);
            transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            border-bottom: 1px solid rgba(255,255,255,0.05);
            z-index: 999;
          }
          
          .navbar-links.mobile-open {
            transform: translateY(0);
          }
          
          .nav-item {
            width: 100%;
            text-align: center;
            padding: 12px !important;
          }
          
          .btn-logout {
            margin-left: 0 !important;
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
