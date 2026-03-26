import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

const OrganizerDashboard = () => {
  const [events, setEvents] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [showWarnings, setShowWarnings] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const eventsRes = await api.get("/events/organizer/my");
        setEvents(eventsRes.data);
      } catch (err) {
        if (err.response?.status === 403) {
          setError("Your organizer application is currently pending approval. Please check back later.");
        } else {
          setError("Failed to load dashboard.");
        }
      }

      // Fetch warnings separately so a failure here doesn't break the dashboard
      try {
        const warningsRes = await api.get("/users/my-warnings");
        setWarnings(warningsRes.data.warnings || []);
      } catch (err) {
        console.error("Could not fetch warnings:", err);
      }

      setLoading(false);
    };
    fetchData();
  }, []);

  if (error) return (
    <div className="page-container" style={{ textAlign: "center", padding: "100px 40px" }}>
       <div className="content-card" style={{ padding: "64px", background: "#fff" }}>
          <h2 style={{ marginBottom: "16px", color: "var(--primary)" }}>Application Pending</h2>
          <p style={{ color: "var(--text-slate)", maxWidth: "500px", margin: "0 auto 32px" }}>{error}</p>
          <button className="btn-secondary" onClick={() => navigate("/")}>Go to Home</button>
       </div>
    </div>
  );

  if (loading) return (
    <div className="page-container">
      <h2 className="section-title">Organizer Dashboard</h2>
      <div className="content-card skeleton" style={{ height: "400px" }}></div>
    </div>
  );

  return (
    <div className="page-container animate-entrance">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "48px" }}>
        <div>
          <h1 style={{ fontSize: "32px", fontWeight: 800 }}>Manage Events</h1>
          <p style={{ color: "var(--text-slate)" }}>Manage your hosted experiences and track performance.</p>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
           {/* WARNING ICON */}
           {warnings.length > 0 && (
             <button
               onClick={() => setShowWarnings(!showWarnings)}
               style={{
                 position: "relative",
                 background: showWarnings ? "#fef3c7" : "transparent",
                 border: showWarnings ? "1px solid #f59e0b" : "1px solid var(--border)",
                 borderRadius: "50%",
                 width: "44px",
                 height: "44px",
                 display: "flex",
                 alignItems: "center",
                 justifyContent: "center",
                 cursor: "pointer",
                 fontSize: "20px",
                 transition: "all 0.2s ease"
               }}
               title="View Warnings"
             >
               ⚠️
               <span style={{
                 position: "absolute",
                 top: "-4px",
                 right: "-4px",
                 background: "#ef4444",
                 color: "#fff",
                 fontSize: "10px",
                 fontWeight: 800,
                 width: "20px",
                 height: "20px",
                 borderRadius: "50%",
                 display: "flex",
                 alignItems: "center",
                 justifyContent: "center"
               }}>
                 {warnings.length}
               </span>
             </button>
           )}
           <button className="btn-secondary" onClick={() => navigate("/organizer/analytics")}>
             View Analytics
           </button>
           <button className="btn-primary" onClick={() => navigate("/organizer/create")}>
             Create New Event
           </button>
        </div>
      </div>

      {/* WARNINGS PANEL (toggled by icon) */}
      {showWarnings && warnings.length > 0 && (
        <div style={{ 
          marginBottom: "32px", 
          padding: "24px", 
          background: "linear-gradient(135deg, #fff7ed, #fef3c7)", 
          border: "1px solid #f59e0b", 
          borderRadius: "var(--radius-lg)",
          animation: "fadeIn 0.3s ease"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#92400e", margin: 0 }}>
              Admin Warnings ({warnings.length})
            </h3>
            <button
              onClick={() => setShowWarnings(false)}
              style={{ background: "none", border: "none", fontSize: "18px", cursor: "pointer", color: "#92400e" }}
            >
              ✕
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {warnings.map((w, i) => (
              <div key={i} style={{ 
                padding: "16px", 
                background: "#fff", 
                borderRadius: "8px", 
                borderLeft: "4px solid #f59e0b" 
              }}>
                <p style={{ fontWeight: 700, color: "#92400e", marginBottom: "4px" }}>{w.reason}</p>
                <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  Issued: {new Date(w.issuedAt).toLocaleDateString()} at {new Date(w.issuedAt).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: "12px", color: "#92400e", marginTop: "12px" }}>
            Please review our community guidelines. Multiple warnings may lead to account suspension.
          </p>
        </div>
      )}

      {events.length === 0 ? (
        <div className="content-card" style={{ textAlign: "center", padding: "80px 40px", background: "#fff" }}>
           <h3 style={{ marginBottom: "12px" }}>No Events Yet</h3>
           <p style={{ color: "var(--text-slate)", marginBottom: "32px" }}>Start your journey by creating your first event.</p>
           <button className="btn-primary" onClick={() => navigate("/organizer/create")}>
              Create Event
           </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "20px" }}>
            {events.map(event => (
              <div key={event._id} className="content-card organizer-event-card" style={{ 
                padding: "24px", 
                background: "#fff",
                display: "grid",
                gridTemplateColumns: "80px 1fr 120px 100px 240px",
                alignItems: "center",
                gap: "24px"
              }}>
                 <img src={event.image || `https://picsum.photos/seed/${event._id}/200/200`} alt={event.title} style={{ width: "80px", height: "80px", borderRadius: "12px", objectFit: "cover" }} />
                 
                 <div>
                    <h4 style={{ fontSize: "18px", marginBottom: "4px" }}>{event.title}</h4>
                    <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>{event.location} • {new Date(event.date).toLocaleDateString()}</p>
                 </div>

                 <div>
                    <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>Revenue</p>
                    <p style={{ fontWeight: 800, color: "var(--primary)" }}>₹{(event.transactions?.reduce((acc, t) => acc + t.totalAmount, 0) || 0).toLocaleString()}</p>
                 </div>

                 <div>
                    <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>Bookings</p>
                    <p style={{ fontWeight: 800 }}>{event.transactions?.length || 0}</p>
                 </div>

                 <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                    <button className="btn-secondary" style={{ padding: "8px 12px", fontSize: "12px" }} onClick={() => navigate(`/organizer/edit/${event._id}`)}>
                       Edit
                    </button>
                    <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "12px" }} onClick={() => navigate("/organizer/scan")}>
                       Scan Tickets
                    </button>
                 </div>
              </div>
           ))}
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboard;
