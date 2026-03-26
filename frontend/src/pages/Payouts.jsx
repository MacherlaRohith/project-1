import { useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

const Payouts = () => {
  const { user } = useAuth();
  const [data, setData] = useState({
    totalEarnings: 0,
    totalPaid: 0,
    pendingPayout: 0,
    payoutHistory: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayouts = async () => {
      try {
        const res = await api.get("/payouts");
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch payouts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayouts();
  }, []);

  if (loading) return (
    <div className="page-container animate-fade-in" style={{ padding: "40px 20px" }}>
      <div className="skeleton" style={{ height: "40px", width: "250px", marginBottom: "32px" }}></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "40px" }}>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: "120px", borderRadius: "16px" }}></div>
        ))}
      </div>
      <div className="skeleton" style={{ height: "300px", width: "100%", borderRadius: "16px" }}></div>
    </div>
  );

  return (
    <div className="page-container animate-slide-up">
      <div style={{ marginBottom: "32px" }}>
        <h2 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px" }}>💰 Payout Management</h2>
        <p style={{ color: "var(--text-secondary)" }}>Track your earnings and disbursement history</p>
      </div>

      <div className="stat-grid" style={{ marginBottom: "40px" }}>
        <div className="stat-card" style={{ borderLeft: "4px solid var(--text-primary)" }}>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "4px" }}>Total Earnings</p>
          <h3 style={{ fontSize: "24px" }}>₹{data.totalEarnings.toLocaleString()}</h3>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #ff4081" }}>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "4px" }}>Pending Payout</p>
          <h3 style={{ fontSize: "24px", color: "#ff4081" }}>₹{data.pendingPayout.toLocaleString()}</h3>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #4caf50" }}>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "4px" }}>Paid Payouts</p>
          <h3 style={{ fontSize: "24px", color: "#4caf50" }}>₹{data.totalPaid.toLocaleString()}</h3>
        </div>
      </div>

      <div className="content-card" style={{ padding: "0", overflow: "hidden" }}>
        <div style={{ padding: "20px", background: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--border-card)" }}>
          <h3 style={{ fontSize: "18px", fontWeight: 700 }}>Payout History</h3>
        </div>
        
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.01)" }}>
                <th style={{ padding: "16px 20px", color: "var(--text-secondary)", fontWeight: 600, fontSize: "13px" }}>DATE</th>
                <th style={{ padding: "16px 20px", color: "var(--text-secondary)", fontWeight: 600, fontSize: "13px" }}>PAYOUT ID</th>
                <th style={{ padding: "16px 20px", color: "var(--text-secondary)", fontWeight: 600, fontSize: "13px" }}>METHOD</th>
                <th style={{ padding: "16px 20px", color: "var(--text-secondary)", fontWeight: 600, fontSize: "13px" }}>AMOUNT</th>
                <th style={{ padding: "16px 20px", color: "var(--text-secondary)", fontWeight: 600, fontSize: "13px" }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {data.payoutHistory.length > 0 ? (
                data.payoutHistory.map(p => (
                  <tr key={p._id} style={{ borderBottom: "1px solid var(--border-card)" }}>
                    <td style={{ padding: "16px 20px", fontSize: "14px" }}>
                      {new Date(p.paidAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "16px 20px", fontSize: "14px", fontFamily: "monospace", color: "var(--text-muted)" }}>
                      {p.payoutId || "---"}
                    </td>
                    <td style={{ padding: "16px 20px", fontSize: "14px" }}>{p.method}</td>
                    <td style={{ padding: "16px 20px", fontSize: "14px", fontWeight: 700 }}>
                      ₹{p.amount.toLocaleString()}
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ 
                        padding: "4px 10px", 
                        borderRadius: "20px", 
                        background: p.status === "PAID" ? "rgba(76, 175, 80, 0.1)" : "rgba(255, 171, 64, 0.1)",
                        color: p.status === "PAID" ? "#4caf50" : "#ffab40",
                        fontSize: "12px",
                        fontWeight: 700
                      }}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: "60px", textAlign: "center", color: "var(--text-muted)" }}>
                    No payout records found. Your first payout will appear here once processed.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ marginTop: "32px", padding: "24px", background: "rgba(0, 229, 255, 0.05)", borderRadius: "16px", border: "1px solid rgba(0, 229, 255, 0.1)" }}>
        <h4 style={{ color: "#00e5ff", fontWeight: 700, marginBottom: "8px" }}>Elite Insights 💡</h4>
        <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
          Payouts are processed weekly on Mondays. Ensure your bank details are updated in your profile to avoid disbursement delays. 
          Pending amounts represent revenue from events that occurred in the last 7 days.
        </p>
      </div>
    </div>
  );
};

export default Payouts;
