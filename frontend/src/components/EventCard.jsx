import { Link } from "react-router-dom";

const EventCard = ({ event }) => {
  return (
    <div className="event-card animate-entrance">
      <div style={{ position: "relative", height: "240px", overflow: "hidden", borderRadius: "var(--radius-md) var(--radius-md) 0 0" }}>
        <img 
          src={event.image || `https://picsum.photos/seed/${event._id}/600/400`} 
          alt={event.title} 
          style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
          onMouseOver={e => e.currentTarget.style.transform = "scale(1.1)"}
          onMouseOut={e => e.currentTarget.style.transform = "scale(1)"}
        />
        <div style={{ position: "absolute", top: "16px", right: "16px" }}>
          <span style={{ 
            background: "rgba(255,255,255,0.9)", 
            padding: "4px 12px", 
            borderRadius: "var(--radius-full)", 
            fontSize: "11px", 
            fontWeight: 800, 
            color: "var(--primary)",
            backdropFilter: "blur(4px)"
          }}>
            {event.category}
          </span>
        </div>
      </div>

      <div style={{ padding: "24px" }}>
        <div style={{ marginBottom: "16px" }}>
          <p style={{ color: "var(--primary)", fontSize: "12px", fontWeight: 700, marginBottom: "4px" }}>
            {new Date(event.date).toDateString()}
          </p>
          <h3 style={{ fontSize: "20px", color: "var(--text-main)", lineHeight: 1.3 }}>{event.title}</h3>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px" }}>
          <div>
            <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>Starting From</p>
            <p style={{ fontSize: "18px", fontWeight: 800, color: "var(--text-main)" }}>₹{event.ticketTypes?.[0]?.price || 0}</p>
          </div>
          <Link to={`/events/${event._id}`} className="btn-primary" style={{ padding: "10px 20px", fontSize: "13px" }}>
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
