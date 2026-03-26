import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer mobile-footer-min">
      <div className="footer-grid">
        <div className="footer-info" style={{ gridColumn: "span 2" }}>
           <span className="footer-logo navbar-logo">Eventify</span>
           <p style={{ color: "#94a3b8", maxWidth: "320px", marginTop: "16px" }}>
             The world's leading platform for discovering and hosting exclusive experiences. Premium events, seamless booking.
           </p>
        </div>
        
        <div className="footer-links-group">
          <h4 style={{ color: "#fff", marginBottom: "24px", fontSize: "14px" }}>Platform</h4>
          <Link to="/events" className="footer-link">Explore Events</Link>
          <Link to="/about" className="footer-link">Our Mission</Link>
          <Link to="/pricing" className="footer-link">For Organizers</Link>
        </div>

        <div className="footer-links-group">
           <h4 style={{ color: "#fff", marginBottom: "24px", fontSize: "14px" }}>Support</h4>
           <Link to="/help" className="footer-link">Help Center</Link>
           <Link to="/privacy" className="footer-link">Privacy Policy</Link>
           <Link to="/terms" className="footer-link">Terms of Service</Link>
        </div>

        <div className="footer-links-group">
           <h4 style={{ color: "#fff", marginBottom: "24px", fontSize: "14px" }}>Connect</h4>
           <div style={{ display: "flex", gap: "16px" }}>
              <a href="#" className="footer-link">X</a>
              <a href="#" className="footer-link">Ins</a>
              <a href="#" className="footer-link">Lin</a>
           </div>
        </div>
      </div>

      <div className="footer-bottom" style={{ 
        maxWidth: "1200px", 
        margin: "64px auto 0", 
        paddingTop: "32px", 
        borderTop: "1px solid rgba(255,255,255,0.05)",
        display: "flex",
        justifyContent: "space-between",
        color: "#64748b",
        fontSize: "13px"
      }}>
        <p>© 2024 Eventify Global Inc. All rights reserved.</p>
        <p>Built for Unforgettable Experiences.</p>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
          .footer-info {
            grid-column: span 1 !important;
          }
          .footer-bottom {
            flex-direction: column;
            gap: 12px;
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
