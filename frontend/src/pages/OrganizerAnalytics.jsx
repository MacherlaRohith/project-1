import { useEffect, useState } from "react";
import api from "../utils/api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const OrganizerAnalytics = () => {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({ totalRevenue: 0, totalTickets: 0, avgPrice: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/events/organizer/analytics")
      .then(res => {
        setData(res.data.chartData);
        setStats({
          totalRevenue: res.data.stats.totalRevenue,
          totalTickets: res.data.stats.totalTickets
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-container">
      <h2 className="section-title">Analytics</h2>
      <div className="content-card skeleton" style={{ height: "400px" }}></div>
    </div>
  );

  return (
    <div className="page-container animate-entrance">
      <h1 className="section-title" style={{ textAlign: "left" }}>Performance Analytics</h1>
      
      {/* STATS GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", marginBottom: "48px" }}>
        <div className="content-card" style={{ padding: "32px", background: "#fff" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "12px", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px" }}>Total Revenue</p>
          <h3 style={{ fontSize: "32px", color: "var(--primary)" }}>₹{stats.totalRevenue.toLocaleString()}</h3>
        </div>
        <div className="content-card" style={{ padding: "32px", background: "#fff" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "12px", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px" }}>Tickets Sold</p>
          <h3 style={{ fontSize: "32px", color: "var(--secondary)" }}>{stats.totalTickets}</h3>
        </div>
      </div>

      {/* CHART SECTION */}
      <div className="content-card" style={{ padding: "40px", background: "#fff", marginBottom: "48px" }}>
        <h3 style={{ fontSize: "20px", marginBottom: "32px" }}>Revenue Growth</h3>
        <div style={{ width: '100%', height: 350 }}>
          <ResponsiveContainer>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 11}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 11}} />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: "12px", 
                  border: "none", 
                  boxShadow: "var(--shadow-md)",
                  background: "#fff",
                  padding: "12px"
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RECENT DATA */}
      <h3 style={{ fontSize: "20px", marginBottom: "20px" }}>Recent Activity</h3>
      <div className="content-card" style={{ padding: "0", overflow: "hidden", background: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid var(--border)" }}>
              <th style={{ padding: "16px 24px", fontSize: "13px" }}>Date</th>
              <th style={{ padding: "16px 24px", fontSize: "13px" }}>Interactions</th>
              <th style={{ padding: "16px 24px", fontSize: "13px", textAlign: "right" }}>Daily Revenue</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(-5).reverse().map((item, i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "16px 24px", fontWeight: 600 }}>{item.date}</td>
                <td style={{ padding: "16px 24px" }}>Verified performance period</td>
                <td style={{ padding: "16px 24px", textAlign: "right", fontWeight: 700, color: "var(--primary)" }}>₹{item.revenue.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrganizerAnalytics;
