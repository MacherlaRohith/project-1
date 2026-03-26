import { useEffect, useState } from "react";
import api from "../utils/api";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    api.get("/bookings/my")
      .then(res => setBookings(res.data))
      .finally(() => setLoading(false));
  }, []);

  const downloadTicket = async (id, title) => {
    const element = document.getElementById(`ticket-${id}`);
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    
    // Professional Header for PDF
    pdf.setFillColor(59, 130, 246);
    pdf.rect(0, 0, 210, 30, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.text("EVENTIFY TICKET PASS", 20, 20);
    
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth() - 40;
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 20, 40, pdfWidth, pdfHeight);
    pdf.save(`Ticket_${title}.pdf`);
  };

  if (loading) return (
    <div className="page-container">
      <h2 className="section-title">My Bookings</h2>
      <div className="content-card skeleton" style={{ height: "400px" }}></div>
    </div>
  );

  return (
    <div className="page-container animate-entrance">
      <div style={{ marginBottom: "48px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 800 }}>My Bookings</h1>
        <p style={{ color: "var(--text-slate)" }}>Manage your booked tickets and download passes.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="content-card" style={{ textAlign: "center", padding: "80px 40px", background: "#fff" }}>
           <h3 style={{ marginBottom: "16px" }}>No Bookings Found</h3>
           <p style={{ color: "var(--text-slate)", marginBottom: "32px" }}>You haven't booked any events yet.</p>
           <button className="btn-primary" onClick={() => window.location.href = "/events"}>
              Discover Events
           </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "24px" }}>
           {bookings.map(b => (
              <div key={b._id} className="content-card booking-card" style={{ padding: "32px", background: "#fff", display: "grid", gridTemplateColumns: "1fr 280px", gap: "48px" }}>
                 
                 <div id={`ticket-${b._id}`} className="ticket-id-section" style={{ padding: "10px" }}>
                    <div style={{ marginBottom: "24px" }}>
                       <span style={{ background: "var(--primary-glow)", color: "var(--primary)", padding: "4px 12px", borderRadius: "12px", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", marginBottom: "12px", display: "inline-block" }}>
                          {b.event?.category} • {b.ticketType?.name}
                       </span>
                       <h3 className="ticket-title" style={{ fontSize: "28px" }}>{b.event?.title}</h3>
                    </div>

                    <div className="ticket-details-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", paddingTop: "24px", borderTop: "1px solid var(--border)" }}>
                       <div>
                          <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Date</p>
                          <p style={{ fontWeight: 700 }}>{new Date(b.event?.date).toLocaleDateString()}</p>
                       </div>
                       <div>
                          <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Location</p>
                          <p style={{ fontWeight: 700 }}>{b.event?.location}</p>
                       </div>
                    </div>
                 </div>

                 <div className="actions-sidebar" style={{ borderLeft: "1px solid var(--border)", paddingLeft: "48px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px" }}>
                    <div>
                       <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Status</p>
                       <span style={{ color: "#166534", fontWeight: 700 }}>CONFIRMED</span>
                    </div>
                    <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => downloadTicket(b._id, b.event?.title)}>
                       Download PDF Pass
                    </button>
                    <button className="btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => setSelectedBooking(b)}>
                       View Ticket
                    </button>
                 </div>

              </div>
           ))}
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selectedBooking && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }} onClick={() => setSelectedBooking(null)}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "450px", borderRadius: "24px", overflow: "hidden", position: "relative" }} onClick={e => e.stopPropagation()}>
            <div style={{ background: "var(--primary)", padding: "32px", color: "#fff", textAlign: "center" }}>
              <h2 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "8px" }}>Digital Ticket</h2>
              <p style={{ opacity: 0.9, fontSize: "14px" }}>Booking ID: {selectedBooking._id}</p>
            </div>
            
            <div style={{ padding: "40px", textAlign: "center" }}>
              <div style={{ marginBottom: "32px", display: "flex", justifyContent: "center" }}>
                <img src={selectedBooking.qrCode} alt="QR Code" style={{ width: "200px", height: "200px", borderRadius: "12px", border: "8px solid #f8fafc" }} />
              </div>

              <div style={{ marginBottom: "32px" }}>
                <h3 style={{ fontSize: "22px", marginBottom: "8px" }}>{selectedBooking.event?.title}</h3>
                <p style={{ color: "var(--text-slate)" }}>{selectedBooking.ticketType?.name} • Quantity: {selectedBooking.quantity}</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", textAlign: "left", padding: "24px", background: "#f8fafc", borderRadius: "16px", marginBottom: "32px" }}>
                <div>
                  <p style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "4px" }}>Date</p>
                  <p style={{ fontWeight: 700 }}>{new Date(selectedBooking.event?.date).toDateString()}</p>
                </div>
                <div>
                  <p style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "4px" }}>Location</p>
                  <p style={{ fontWeight: 700 }}>{selectedBooking.event?.location}</p>
                </div>
                <div>
                  <p style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "4px" }}>Amount Paid</p>
                  <p style={{ fontWeight: 700, color: "var(--primary)" }}>₹{selectedBooking.totalAmount}</p>
                </div>
                <div>
                  <p style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "4px" }}>Status</p>
                  <p style={{ fontWeight: 700, color: "#166534" }}>{selectedBooking.status}</p>
                </div>
              </div>

              <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => setSelectedBooking(null)}>
                Close Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
