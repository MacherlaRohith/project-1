import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../utils/api";

const AttendeeList = () => {
  const { id } = useParams();
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/organizer/events/${id}/attendees`)
      .then(res => setAttendees(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="page-container">
      <h2 className="section-title">Attendee List</h2>
      <div className="content-card skeleton" style={{ height: "400px" }}></div>
    </div>
  );

  return (
    <div className="page-container animate-entrance">
      <div style={{ marginBottom: "48px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 800 }}>Attendee Manifest</h1>
        <p style={{ color: "var(--text-slate)" }}>Manage entry status and verify participants for your event.</p>
      </div>

      <div className="content-card" style={{ padding: "0", overflow: "hidden", background: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid var(--border)" }}>
              <th style={{ padding: "16px 24px", fontSize: "13px" }}>Name</th>
              <th style={{ padding: "16px 24px", fontSize: "13px" }}>Email</th>
              <th style={{ padding: "16px 24px", fontSize: "13px" }}>Ticket Type</th>
              <th style={{ padding: "16px 24px", fontSize: "13px" }}>Status</th>
              <th style={{ padding: "16px 24px", fontSize: "13px", textAlign: "right" }}>Booked At</th>
            </tr>
          </thead>
          <tbody>
            {attendees.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
                  No attendees have booked this event yet.
                </td>
              </tr>
            ) : (
              attendees.map((a, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "16px 24px", fontWeight: 700 }}>{a.userId?.name}</td>
                  <td style={{ padding: "16px 24px", color: "var(--text-slate)" }}>{a.userId?.email}</td>
                  <td style={{ padding: "16px 24px" }}>
                    <span style={{ fontSize: "12px", background: "var(--primary-glow)", color: "var(--primary)", padding: "4px 8px", borderRadius: "8px", fontWeight: 600 }}>
                       {a.ticketTypeId?.name}
                    </span>
                  </td>
                  <td style={{ padding: "16px 24px" }}>
                    <span style={{ 
                      padding: "4px 12px", 
                      borderRadius: "12px", 
                      fontSize: "11px", 
                      fontWeight: 800,
                      background: a.checkedIn ? '#dcfce7' : '#f1f5f9',
                      color: a.checkedIn ? '#166534' : '#64748b'
                    }}>
                      {a.checkedIn ? 'CHECKED IN' : 'PENDING'}
                    </span>
                  </td>
                  <td style={{ padding: "16px 24px", textAlign: "right", fontSize: "13px", color: "var(--text-muted)" }}>
                    {new Date(a.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendeeList;
