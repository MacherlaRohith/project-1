import { Link } from "react-router-dom";

const DiscoveryCard = ({ event }) => {
  return (
    <div className="content-card animate-entrance" style={{ 
      padding: "32px", 
      background: "#fff", 
      borderRadius: "var(--radius-lg)",
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      minHeight: "200px",
      transition: "transform 0.3s ease, box-shadow 0.3s ease"
    }}
    onMouseOver={e => {
      e.currentTarget.style.transform = "translateY(-5px)";
      e.currentTarget.style.boxShadow = "var(--shadow-lg)";
    }}
    onMouseOut={e => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "var(--shadow-md)";
    }}>
      <h3 style={{ 
        fontSize: "24px", 
        fontWeight: 800, 
        color: "var(--text-main)", 
        marginBottom: "24px",
        lineHeight: 1.2
      }}>
        {event.title}
      </h3>
      
      <div style={{ marginTop: "auto" }}>
        {event.isFlagged && event.flagReason && (
          <div style={{ 
            marginBottom: "16px",
            padding: "8px", 
            background: "#fef2f2", 
            border: "1px solid #fca5a5",
            borderRadius: "8px",
            fontSize: "12px",
            color: "#991b1b"
          }}>
            <strong>🚩 Flagged:</strong> {event.flagReason}
          </div>
        )}
        <Link 
          to={`/events/${event._id}`} 
          className="btn-primary" 
          style={{ 
            padding: "12px 32px", 
            fontSize: "14px", 
            fontWeight: 700,
            textDecoration: "none"
          }}
        >
          More Info
        </Link>
      </div>
    </div>
  );
};

export default DiscoveryCard;
