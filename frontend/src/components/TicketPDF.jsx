import React from "react";

const TicketPDF = React.forwardRef(({ booking }, ref) => {
  if (!booking) return null;
  const { event, ticketType, quantity, totalAmount, qrCode, _id, status } = booking;

  const getStatusColor = (s) => {
    if (s === "CONFIRMED") return "#10b981";
    if (s === "CANCELLED") return "#ef4444";
    return "#6366f1";
  };

  return (
    <div
      ref={ref}
      style={{
        width: "650px",
        background: "#ffffff",
        fontFamily: "'Inter', sans-serif",
        color: "#1a1d2e",
        position: "relative",
        borderRadius: "16px",
        overflow: "hidden",
        boxSizing: "border-box",
        boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
        border: "1px solid #e2e8f0"
      }}
    >
      {/* Header */}
      <div style={{ 
        background: "linear-gradient(135deg, #0a0e27 0%, #1a1d2e 100%)", 
        padding: "30px", 
        color: "#ffffff", 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        borderBottom: "4px solid #00e5ff"
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "32px", fontWeight: 800, letterSpacing: "-1px", color: "#00e5ff" }}>
            EVENTIFY
          </h1>
          <p style={{ margin: "5px 0 0 0", color: "#94a3b8", fontSize: "14px", textTransform: "uppercase", letterSpacing: "2px" }}>
            Official E-Ticket
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <span style={{ 
            background: getStatusColor(status), 
            color: "white", 
            padding: "6px 12px", 
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "bold",
            letterSpacing: "1px"
          }}>
            {status || "CONFIRMED"}
          </span>
          <p style={{ margin: "10px 0 0 0", fontSize: "12px", color: "#cbd5e1" }}>
            ID: {_id?.substring(0, 8).toUpperCase()}
          </p>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "40px 30px", display: "flex", justifyContent: "space-between" }}>
        {/* Left Side: Event Details */}
        <div style={{ flex: 1, paddingRight: "30px", borderRight: "2px dashed #e2e8f0" }}>
          <h2 style={{ fontSize: "28px", margin: "0 0 16px 0", fontWeight: 700, lineHeight: 1.2 }}>
            {event?.title || "Event Title"}
          </h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "30px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <span style={{ fontSize: "18px" }}>📅</span>
              <div>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Date & Time</p>
                <p style={{ margin: "4px 0 0 0", fontSize: "16px", fontWeight: 500 }}>
                  {event?.date ? new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : "TBA"}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <span style={{ fontSize: "18px" }}>📍</span>
              <div>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Location</p>
                <p style={{ margin: "4px 0 0 0", fontSize: "16px", fontWeight: 500 }}>
                  {event?.location || "TBA"}
                </p>
              </div>
            </div>
          </div>
          
          <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", paddingBottom: "12px", borderBottom: "1px solid #e2e8f0" }}>
              <div>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>Ticket Type</p>
                <p style={{ margin: "4px 0 0 0", fontSize: "16px", fontWeight: 600 }}>{ticketType?.name || "Standard"}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>Quantity</p>
                <p style={{ margin: "4px 0 0 0", fontSize: "16px", fontWeight: 600 }}>{quantity}</p>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>Total Amount Paid</p>
              <p style={{ margin: 0, fontSize: "24px", fontWeight: 800, color: "#00b8d4" }}>₹{totalAmount}</p>
            </div>
          </div>
        </div>

        {/* Right Side: QR Code */}
        <div style={{ width: "180px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingLeft: "10px" }}>
          {qrCode ? (
            <div style={{ background: "white", padding: "10px", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0" }}>
              <img src={qrCode} alt="QR Code" style={{ width: "140px", height: "140px", display: "block" }} />
            </div>
          ) : (
            <div style={{ width: "140px", height: "140px", background: "#f1f5f9", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed #cbd5e1" }}>
              <span style={{ color: "#94a3b8", fontSize: "12px" }}>No QR Code</span>
            </div>
          )}
          <p style={{ fontSize: "13px", color: "#64748b", marginTop: "20px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px" }}>
            Scan for Entry
          </p>
          <p style={{ fontSize: "11px", color: "#94a3b8", marginTop: "8px", textAlign: "center" }}>
            Please present this barcode at the venue entrance
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ background: "#f8fafc", padding: "16px 30px", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "center" }}>
        <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>
          Ticket generated on {new Date().toLocaleDateString()} • This is a valid proof of purchase
        </p>
      </div>
    </div>
  );
});

TicketPDF.displayName = "TicketPDF";

export default TicketPDF;
