import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { bookTicket } from "../services/bookingService";
import { createOrder, verifyPayment } from "../services/paymentService";
import { useAuth } from "../context/AuthContext";

// Dynamically loads the Razorpay checkout script
const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const BookTicket = () => {
  const { eventId, ticketId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qty = Number(searchParams.get("qty")) || 1;
  const ticketName = searchParams.get("ticketName") || "Ticket";
  const price = Number(searchParams.get("price")) || 0;
  const eventName = searchParams.get("eventName") || "Event";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("confirm"); // confirm | paying | done

  const totalAmount = price * qty;

  const handlePayment = async () => {
    setLoading(true);
    setError("");

    try {
      // Step 1: Load Razorpay script
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) {
        setError("Failed to load payment gateway. Please check your internet connection.");
        setLoading(false);
        return;
      }

      // Step 2: Create a booking (PENDING)
      const booking = await bookTicket({
        eventId,
        ticketTypeId: ticketId,
        quantity: qty,
      });

      // Step 3: Create Razorpay order
      const order = await createOrder(booking._id);
      setStep("paying");

      // Step 4: Open Razorpay Checkout modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Eventify",
        description: `${qty}x ${ticketName} — ${eventName}`,
        image: "/logo.png",
        order_id: order.orderId,
        handler: async (response) => {
          try {
            // Step 5: Verify payment on backend
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId: booking._id,
            });
            setStep("done");
            setTimeout(() => navigate("/my-bookings"), 2000);
          } catch (verifyErr) {
            setError("Payment completed but verification failed. Please contact support with your payment ID: " + response.razorpay_payment_id);
            setLoading(false);
            setStep("confirm");
          }
        },
        prefill: {
          name: order.customerName,
          email: order.customerEmail,
        },
        theme: {
          color: "#00e5ff",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setStep("confirm");
            setError("Payment was cancelled. Your booking slot is still reserved for a few minutes.");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        setError(`Payment failed: ${response.error.description}`);
        setLoading(false);
        setStep("confirm");
      });
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
      setLoading(false);
      setStep("confirm");
    }
  };

  if (step === "done") {
    return (
      <div className="page-container">
        <div className="content-card" style={{ maxWidth: "480px", margin: "60px auto", textAlign: "center" }}>
          <div style={{ fontSize: "64px", marginBottom: "16px" }}>🎉</div>
          <h2 style={{ color: "var(--primary)", marginBottom: "8px" }}>Payment Successful!</h2>
          <p style={{ color: "var(--text-muted)" }}>Your booking is confirmed. Redirecting to My Bookings…</p>
          <div style={{
            marginTop: "24px",
            height: "4px",
            background: "var(--primary-glow)",
            borderRadius: "2px",
            overflow: "hidden"
          }}>
            <div style={{
              height: "100%",
              width: "100%",
              background: "var(--primary)",
              animation: "progressBar 2s linear forwards"
            }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="content-card" style={{ maxWidth: "500px", margin: "40px auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{ fontSize: "40px", marginBottom: "8px" }}>🎟️</div>
          <h2 style={{ margin: 0 }}>Confirm & Pay</h2>
        </div>

        {/* Order Summary */}
        <div style={{
          background: "var(--card-bg, rgba(255,255,255,0.03))",
          border: "1px solid var(--border, rgba(255,255,255,0.08))",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "20px"
        }}>
          <h3 style={{ margin: "0 0 16px", fontSize: "14px", textTransform: "uppercase", letterSpacing: "1px", opacity: 0.6 }}>
            Order Summary
          </h3>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ opacity: 0.8 }}>{ticketName}</span>
            <span>× {qty}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ opacity: 0.8 }}>Price per ticket</span>
            <span>₹{price.toLocaleString()}</span>
          </div>
          <div style={{ height: "1px", background: "var(--border, rgba(255,255,255,0.08))", margin: "12px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "18px" }}>
            <span>Total</span>
            <span style={{ color: "var(--primary)" }}>₹{totalAmount.toLocaleString()}</span>
          </div>
        </div>

        {/* Event Info */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: "rgba(0, 229, 255, 0.05)",
          borderRadius: "10px",
          padding: "12px 16px",
          marginBottom: "20px",
          fontSize: "14px"
        }}>
          <span>🎪</span>
          <span style={{ opacity: 0.8 }}>{eventName}</span>
        </div>

        {error && (
          <div style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.3)",
            color: "#f87171",
            borderRadius: "10px",
            padding: "12px 16px",
            fontSize: "14px",
            marginBottom: "16px"
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Razorpay Pay Button */}
        <button
          className="btn-primary"
          onClick={handlePayment}
          disabled={loading}
          style={{ width: "100%", justifyContent: "center", fontSize: "16px", padding: "14px" }}
        >
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="spinner" style={{ width: "16px", height: "16px", border: "2px solid rgba(0,0,0,0.2)", borderTop: "2px solid #000", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              Processing…
            </span>
          ) : (
            `Pay ₹${totalAmount.toLocaleString()} with Razorpay`
          )}
        </button>

        <p style={{ textAlign: "center", fontSize: "12px", opacity: 0.5, marginTop: "12px" }}>
          🔒 Secured by Razorpay · 256-bit SSL
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes progressBar { from { transform: translateX(-100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
};

export default BookTicket;
