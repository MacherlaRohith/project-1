import { useState } from "react";
import { checkInTicket } from "../services/checkInService";

const ScanTicket = () => {
  const [bookingId, setBookingId] = useState("");
  const [result, setResult] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const scan = async () => {
    if (!bookingId.trim()) {
      setResult("Please enter a Booking ID.");
      setSuccess(false);
      return;
    }
    setLoading(true);
    try {
      const res = await checkInTicket(bookingId);
      setResult(res.message);
      setSuccess(true);
    } catch (err) {
      setResult(err.response?.data?.message || "Check-in failed. Invalid ID.");
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container animate-entrance">
      <div style={{ textAlign: "center", marginBottom: "60px" }}>
         <h1 className="section-title">Check-in Attendee</h1>
         <p style={{ color: "var(--text-slate)" }}>Verify tickets and manage event entry.</p>
      </div>

      <div className="content-card" style={{ maxWidth: "500px", margin: "0 auto", padding: "48px", background: "#fff" }}>
        <div style={{ fontSize: "40px", textAlign: "center", marginBottom: "32px" }}>🎫</div>
        
        <div style={{ display: "grid", gap: "24px" }}>
          <div>
            <label className="form-label">Booking ID</label>
            <input
              className="form-input"
              placeholder="e.g. 64b8f..."
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
            />
          </div>

          <button className="btn-primary" onClick={scan} disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
            {loading ? "Verifying..." : "Confirm Check-in"}
          </button>
        </div>

        {result && (
          <div style={{ 
            marginTop: "32px", 
            padding: "16px", 
            borderRadius: "12px", 
            background: success ? "#dcfce7" : "#fee2e2",
            color: success ? "#166534" : "#991b1b",
            fontSize: "14px",
            fontWeight: 700,
            textAlign: "center"
          }}>
            {result}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScanTicket;
