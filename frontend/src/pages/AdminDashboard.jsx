import { useEffect, useState } from "react";
import api from "../utils/api";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({ 
    totalUsers: 0, 
    totalOrganizers: 0,
    totalEvents: 0, 
    activeEvents: 0,
    totalBookings: 0,
    totalRevenue: 0,
    pendingEvents: 0,
    recentActivity: []
  });
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("users");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [eventSearch, setEventSearch] = useState("");
  const [eventStatusFilter, setEventStatusFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState(false);

  // Booking Filters
  const [bookingUserSearch, setBookingUserSearch] = useState("");
  const [bookingEventFilter, setBookingEventFilter] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchData = async () => {
    try {
      const [uRes, eRes, sRes, rRes, bRes] = await Promise.all([
        api.get(`/admin/users?search=${searchTerm}&role=${roleFilter}`),
        api.get(`/admin/events?search=${eventSearch}&status=${eventStatusFilter}&featured=${featuredFilter}`), 
        api.get("/admin/dashboard"),
        api.get("/admin/organizers/requests"),
        api.get(`/admin/bookings?userId=${bookingUserSearch}&eventId=${bookingEventFilter}&status=${bookingStatusFilter}&startDate=${startDate}&endDate=${endDate}`)
      ]);
      setUsers(uRes.data);
      setEvents(eRes.data);
      setStats(sRes.data);
      setRequests(rRes.data);
      setBookings(bRes.data);
    } catch (err) {
      console.error("Fetch failure:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchTerm, roleFilter, eventSearch, eventStatusFilter, featuredFilter, bookingUserSearch, bookingEventFilter, bookingStatusFilter, startDate, endDate]);

  const handleToggleBan = async (userId) => {
    try {
      const res = await api.put(`/admin/users/ban/${userId}`);
      setUsers(users.map(u => u._id === userId ? { ...u, isBanned: res.data.isBanned } : u));
    } catch (err) {
      alert("Failed to toggle user ban status.");
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/role/${userId}`, { role: newRole });
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      alert(`User role updated to ${newRole}`);
    } catch (err) {
      alert("Failed to update user role.");
    }
  };

  const handleWarn = async (userId) => {
    const reason = window.prompt("Enter warning reason:");
    if (!reason) return;
    try {
      await api.post(`/admin/users/warn/${userId}`, { reason });
      alert("Warning sent successfully.");
      fetchData(); // Refresh to show updated warning count
    } catch (err) {
      alert("Failed to send warning.");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(users.filter(u => u._id !== userId));
      alert("User deleted successfully.");
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  const handleAction = async (requestId, action) => {
    let reason = "";
    if (action === "reject") {
      reason = window.prompt("Enter rejection reason:");
      if (!reason) return;
    }

    try {
      if (action === "approve") {
        await api.put(`/admin/approve/${requestId}`);
      } else {
        await api.put(`/admin/reject/${requestId}`, { reason });
      }
      setRequests(requests.filter(r => r._id !== requestId));
      fetchData(); // Refresh counts and user list
      alert(`Organizer ${action}ed successfully.`);
    } catch (err) {
      alert(`Action failed: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleEventAction = async (id, action) => {
    try {
      if (action === "approve") {
        await api.put(`/admin/events/approve/${id}`);
      } else if (action === "featured") {
        await api.put(`/admin/events/featured/${id}`);
      } else if (action === "flag") {
        const reason = window.prompt("Enter flag reason:");
        if (!reason) return;
        await api.put(`/admin/events/flag/${id}`, { reason });
      } else if (action === "toggle") {
        await api.put(`/admin/events/toggle/${id}`);
      }
      fetchData();
      alert(`Event ${action}ed successfully.`);
    } catch (err) {
      alert(`Action failed: ${err.message}`);
    }
  };

  const handleRefund = async (id) => {
    if (!window.confirm("Are you sure you want to refund this booking? This will cancel the ticket.")) return;
    try {
      await api.put(`/admin/bookings/refund/${id}`);
      alert("Refund processed successfully.");
      fetchData();
    } catch (err) {
      alert("Refund failed.");
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get("/admin/bookings/export", { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bookings_report.csv');
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      alert("Export failed.");
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event? Event and bookings will be permanently removed.")) return;
    try {
      await api.delete(`/admin/events/${id}`);
      setEvents(events.filter(e => e._id !== id));
      const sRes = await api.get("/admin/dashboard");
      setStats(sRes.data);
    } catch (err) {
      alert("Delete failed.");
    }
  };

  if (loading) return (
    <div className="page-container">
      <h2 className="section-title">Admin Dashboard</h2>
      <div className="content-card skeleton" style={{ height: "400px" }}></div>
    </div>
  );

  return (
    <div className="page-container animate-entrance">
      <header style={{ marginBottom: "48px" }}>
        <h1 className="section-title" style={{ textAlign: "left", marginBottom: "8px" }}>Admin Oversight</h1>
        <p style={{ color: "var(--text-muted)" }}>Platform-wide management and real-time kinetics.</p>
      </header>
      
      {/* STATS GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "24px", marginBottom: "64px" }}>
        <div className="content-card" style={{ padding: "32px", textAlign: "center", background: "#fff" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px", letterSpacing: "1px" }}>Total Users</p>
          <h3 style={{ fontSize: "32px", color: "var(--primary)" }}>{stats.totalUsers}</h3>
        </div>
        <div className="content-card" style={{ padding: "32px", textAlign: "center", background: "#fff" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px", letterSpacing: "1px" }}>Organizers</p>
          <h3 style={{ fontSize: "32px", color: "var(--accent)" }}>{stats.totalOrganizers}</h3>
        </div>
        <div className="content-card" style={{ padding: "32px", textAlign: "center", background: "#fff" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px", letterSpacing: "1px" }}>Events (Live / Total)</p>
          <h3 style={{ fontSize: "32px", color: "var(--secondary)" }}>
            <span style={{ color: "#10b981" }}>{stats.activeEvents}</span> / {stats.totalEvents}
          </h3>
        </div>
        <div className="content-card" style={{ padding: "32px", textAlign: "center", background: "#fff" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px", letterSpacing: "1px" }}>Bookings</p>
          <h3 style={{ fontSize: "32px", color: "#f59e0b" }}>{stats.totalBookings}</h3>
        </div>
        <div className="content-card" style={{ padding: "32px", textAlign: "center", background: "#fff" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px", letterSpacing: "1px" }}>Total Revenue</p>
          <h3 style={{ fontSize: "32px", color: "#10b981" }}>₹{stats.totalRevenue?.toLocaleString()}</h3>
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: "flex", gap: "24px", borderBottom: "1px solid var(--border)", marginBottom: "40px" }}>
        <button 
          onClick={() => setActiveTab("users")}
          style={{ 
            padding: "12px 24px", 
            background: "none", 
            border: "none", 
            color: activeTab === "users" ? "var(--primary)" : "var(--text-muted)",
            fontWeight: 700,
            borderBottom: activeTab === "users" ? "2px solid var(--primary)" : "none",
            cursor: "pointer"
          }}
        >
          Users & Security
        </button>
        <button 
          onClick={() => setActiveTab("requests")}
          style={{ 
            padding: "12px 24px", 
            background: "none", 
            border: "none", 
            color: activeTab === "requests" ? "var(--primary)" : "var(--text-muted)",
            fontWeight: 700,
            borderBottom: activeTab === "requests" ? "2px solid var(--primary)" : "none",
            cursor: "pointer",
            position: "relative"
          }}
        >
          Organizer Requests
          {requests.length > 0 && (
            <span style={{ 
              position: "absolute", 
              top: "4px", 
              right: "4px", 
              background: "#ef4444", 
              color: "#fff", 
              fontSize: "10px", 
              width: "18px", 
              height: "18px", 
              borderRadius: "50%", 
              display: "flex", 
              justifyContent: "center", 
              alignItems: "center" 
            }}>
              {requests.length}
            </span>
          )}
        </button>
        <button 
          onClick={() => setActiveTab("events")}
          style={{ 
            padding: "12px 24px", 
            background: "none", 
            border: "none", 
            color: activeTab === "events" ? "var(--primary)" : "var(--text-muted)",
            fontWeight: 700,
            borderBottom: activeTab === "events" ? "2px solid var(--primary)" : "none",
            cursor: "pointer",
            position: "relative"
          }}
        >
          Event Control
          {stats.pendingEvents > 0 && (
            <span style={{ 
              position: "absolute", 
              top: "4px", 
              right: "4px", 
              background: "#ef4444", 
              color: "#fff", 
              fontSize: "10px", 
              width: "18px", 
              height: "18px", 
              borderRadius: "50%", 
              display: "flex", 
              justifyContent: "center", 
              alignItems: "center" 
            }}>
              {stats.pendingEvents}
            </span>
          )}
        </button>
        <button 
          onClick={() => setActiveTab("transactions")}
          style={{ 
            padding: "12px 24px", 
            background: "none", 
            border: "none", 
            color: activeTab === "transactions" ? "var(--primary)" : "var(--text-muted)",
            fontWeight: 700,
            borderBottom: activeTab === "transactions" ? "2px solid var(--primary)" : "none",
            cursor: "pointer"
          }}
        >
          Transactions
        </button>
      </div>

      {activeTab === "requests" && (
        <section style={{ marginBottom: "64px" }}>
          <h2 style={{ fontSize: "24px", marginBottom: "32px" }}>Pending Approvals</h2>
          {requests.length === 0 ? (
            <div className="content-card" style={{ padding: "48px", textAlign: "center", background: "#fff" }}>
              <p style={{ color: "var(--text-muted)" }}>No pending organizer requests at this time.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "20px" }}>
              {requests.map(req => (
                <div key={req._id} className="content-card" style={{ padding: "24px", background: "#fff", border: "1px solid var(--border)", display: "grid", gridTemplateColumns: "1fr 2fr 1fr", gap: "32px", alignItems: "start" }}>
                  <div>
                    <h4 style={{ fontSize: "18px", marginBottom: "4px" }}>{req.name}</h4>
                    <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "16px" }}>{req.email}</p>
                    <div style={{ padding: "8px 12px", background: "#f1f5f9", borderRadius: "8px" }}>
                      <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>Applied On</p>
                      <p style={{ fontSize: "13px", fontWeight: 600 }}>{new Date(req.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "8px" }}>Business Bio / Pitch</p>
                    <p style={{ fontSize: "14px", lineHeight: "1.6", color: "var(--text-main)", marginBottom: "20px" }}>{req.organizerMetadata?.businessBio || "No bio provided."}</p>
                    
                    {req.organizerMetadata?.documentLink && (
                      <a 
                        href={req.organizerMetadata.documentLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ display: "inline-flex", alignItems: "center", gap: "8px", textDecoration: "none", color: "var(--primary)", fontWeight: 700, fontSize: "14px" }}
                      >
                         📄 View Verification Document
                      </a>
                    )}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <button className="btn-primary" style={{ width: "100%", background: "#10b981", border: "none" }} onClick={() => handleAction(req._id, "approve")}>
                      Approve Organizer
                    </button>
                    <button className="btn-secondary btn-logout" style={{ width: "100%" }} onClick={() => handleAction(req._id, "reject")}>
                      Reject with Reason
                    </button>
                    <button 
                      className="btn-secondary" 
                      style={{ width: "100%", fontSize: "11px" }}
                      onClick={() => alert(`History:\n${req.statusHistory?.map(h => `- ${h.status}: ${h.comment} (${new Date(h.updatedAt).toLocaleDateString()})`).join("\n") || "No history available"}`)}
                    >
                      View Request History
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "users" && (
        <section style={{ marginBottom: "64px" }}>
          {/* ... existing User Moderation search and filters ... */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", flexWrap: "wrap", gap: "16px" }}>
             <div>
              <h2 style={{ fontSize: "24px", marginBottom: "4px" }}>User Moderation</h2>
              <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>{users.length} registered users</span>
             </div>
             
             <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <input 
                  type="text" 
                  placeholder="Search name or email..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ 
                    padding: "10px 16px", 
                    borderRadius: "8px", 
                    border: "1px solid var(--border)", 
                    fontSize: "14px",
                    width: "240px"
                  }}
                />
                <select 
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  style={{ 
                    padding: "10px 16px", 
                    borderRadius: "8px", 
                    border: "1px solid var(--border)", 
                    fontSize: "14px"
                  }}
                >
                  <option value="">All Roles</option>
                  <option value="user">User</option>
                  <option value="organizer">Organizer</option>
                  <option value="admin">Admin</option>
                </select>
             </div>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: "24px" }}>
            {users.map(u => (
              <div key={u._id} className="content-card" style={{ padding: "24px", background: "#fff", border: "1px solid var(--border)", position: "relative" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                  <div>
                    <h4 style={{ fontSize: "18px", marginBottom: "4px" }}>{u.name}</h4>
                    <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>{u.email}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <select 
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      style={{ 
                        padding: "4px 8px", 
                        borderRadius: "12px", 
                        fontSize: "10px", 
                        fontWeight: 800,
                        textTransform: "uppercase",
                        background: '#f1f5f9',
                        border: "none",
                        cursor: "pointer"
                      }}
                      disabled={u.role === 'admin' && users.filter(usr => usr.role === 'admin').length === 1}
                    >
                      <option value="user">USER</option>
                      <option value="organizer">ORGANIZER</option>
                      <option value="admin">ADMIN</option>
                    </select>
                  </div>
                </div>
  
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", borderTop: "1px solid #f1f5f9", paddingTop: "20px", marginBottom: "16px" }}>
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>Status</p>
                    <p style={{ fontSize: "14px", fontWeight: 700, color: u.isBanned ? '#ef4444' : '#10b981' }}>
                      {u.isBanned ? 'Banned' : 'Active'}
                    </p>
                  </div>
                  {u.role === 'organizer' && (
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>Warnings</p>
                    <p style={{ fontSize: "14px", fontWeight: 700 }}>{u.warningCount || 0}</p>
                  </div>
                  )}
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>{u.role === 'organizer' ? 'Events' : 'Bookings'}</p>
                    <p style={{ fontSize: "14px", fontWeight: 700 }}>{u.role === 'organizer' ? (u.eventCount || 0) : (u.bookingCount || 0)}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>{u.role === 'organizer' ? 'Platform Revenue' : 'Wishlist'}</p>
                    <p style={{ fontSize: "14px", fontWeight: 700 }}>{u.role === 'organizer' ? `₹${u.totalRevenue?.toLocaleString() || 0}` : (u.wishlistCount || 0)}</p>
                  </div>
                </div>
  
                <div style={{ marginBottom: "20px" }}>
                  <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>Last Login</p>
                  <p style={{ fontSize: "13px", fontWeight: 600 }}>
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                  </p>
                </div>
  
                <div style={{ display: "flex", gap: "8px", marginTop: "auto" }}>
                  {u.role !== 'admin' && (
                    <>
                      <button 
                        className={`btn-secondary ${u.isBanned ? '' : 'btn-logout'}`} 
                        style={{ flex: 1, padding: "10px", fontSize: "12px", fontWeight: 700 }} 
                        onClick={() => handleToggleBan(u._id)}
                      >
                        {u.isBanned ? 'Lift Ban' : 'Ban User'}
                      </button>
                      {!u.isBanned && u.role === 'organizer' && (
                        <button 
                          className="btn-secondary" 
                          style={{ flex: 1, padding: "10px", fontSize: "12px", fontWeight: 700, border: "1px solid #ffab40", color: "#ffab40" }} 
                          onClick={() => handleWarn(u._id)}
                        >
                          Warn
                        </button>
                      )}
                      <button 
                        className="btn-secondary btn-logout" 
                        style={{ flex: 0.5, padding: "10px", fontSize: "12px", fontWeight: 700 }} 
                        onClick={() => handleDeleteUser(u._id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "events" && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", flexWrap: "wrap", gap: "16px" }}>
             <div>
               <h2 style={{ fontSize: "24px", marginBottom: "4px" }}>Platform Events</h2>
               <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>{events.length} experiences found</span>
             </div>

             <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <input 
                  type="text" 
                  placeholder="Search events..." 
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px", width: "200px" }}
                />
                <select 
                  value={eventStatusFilter}
                  onChange={(e) => setEventStatusFilter(e.target.value)}
                  style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px" }}
                >
                  <option value="">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="DISABLED">Disabled</option>
                </select>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
                  <input 
                    type="checkbox" 
                    checked={featuredFilter}
                    onChange={(e) => setFeaturedFilter(e.target.checked)}
                  />
                  Featured Only
                </label>
             </div>
          </div>
  
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: "24px" }}>
            {events.map(e => (
              <div key={e._id} className="content-card" style={{ padding: "24px", background: "#fff", border: "1px solid var(--border)", position: "relative" }}>
                {e.isFeatured && (
                  <div style={{ position: "absolute", top: "12px", right: "12px", background: "#facc15", color: "#000", fontSize: "10px", fontWeight: 900, padding: "4px 8px", borderRadius: "6px" }}>
                    ⭐ FEATURED
                  </div>
                )}
                {e.isFlagged && (
                  <div style={{ position: "absolute", top: "12px", left: "12px", background: "#ef4444", color: "#fff", fontSize: "10px", fontWeight: 900, padding: "4px 8px", borderRadius: "6px" }} title={e.flagReason}>
                    🚩 FLAGGEED
                  </div>
                )}

                <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
                  <img src={e.image || `https://picsum.photos/seed/${e._id}/100/100`} alt={e.title} style={{ width: "80px", height: "80px", borderRadius: "12px", objectFit: "cover" }} />
                  <div>
                    <h4 style={{ fontSize: "18px", marginBottom: "4px" }}>{e.title}</h4>
                    <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>{e.location} • {new Date(e.date).toLocaleDateString()}</p>
                    <p style={{ fontSize: "12px", color: "var(--primary)", fontWeight: 700, marginTop: "4px" }}>By {e.organizer?.name || 'Unknown'}</p>
                  </div>
                </div>
  
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", borderTop: "1px solid #f1f5f9", paddingTop: "20px", marginBottom: "20px" }}>
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>Revenue</p>
                    <p style={{ fontSize: "16px", fontWeight: 800, color: "#10b981" }}>₹{e.totalRevenue?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>Ticket Sales</p>
                    <p style={{ fontSize: "16px", fontWeight: 800 }}>{e.ticketSales || 0}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "4px" }}>Status</p>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                       <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: e.status === "ACTIVE" ? "#10b981" : e.status === "PENDING" ? "#f59e0b" : "#94a3b8" }}></span>
                       <span style={{ fontSize: "12px", fontWeight: 700 }}>{e.status}</span>
                    </div>
                  </div>
                </div>
  
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {e.status === "PENDING" && (
                    <button className="btn-primary" style={{ flex: 1, padding: "8px", fontSize: "12px", background: "#10b981", border: "none" }} onClick={() => handleEventAction(e._id, "approve")}>
                      Approve
                    </button>
                  )}
                  <button className="btn-secondary" style={{ flex: 1, padding: "8px", fontSize: "12px" }} onClick={() => handleEventAction(e._id, "featured")}>
                    {e.isFeatured ? "Unfeature" : "Feature"}
                  </button>
                  <button className="btn-secondary" style={{ flex: 1, padding: "8px", fontSize: "12px", border: "1px solid #94a3b8" }} onClick={() => handleEventAction(e._id, "toggle")}>
                    {e.status === "DISABLED" ? "Enable" : "Disable"}
                  </button>
                  <button className="btn-secondary" style={{ flex: 1, padding: "8px", fontSize: "12px", border: "1px solid #ef4444", color: "#ef4444" }} onClick={async () => {
                    if (e.isFlagged) {
                      alert("Unflagging is not yet supported in UI");
                    } else {
                      const reason = window.prompt("Enter reason for flagging this event:");
                      if (reason) {
                        try {
                          await api.put(`/admin/events/flag/${e._id}`, { reason });
                          alert("Event flagged successfully");
                          fetchEvents();
                        } catch (err) {
                          alert("Failed to flag event");
                        }
                      }
                    }
                  }}>
                    {e.isFlagged ? "Flagged" : "Flag"}
                  </button>
                  <button className="btn-secondary btn-logout" style={{ padding: "8px 12px", fontSize: "12px" }} onClick={() => deleteEvent(e._id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {activeTab === "transactions" && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", flexWrap: "wrap", gap: "16px" }}>
             <div>
               <h2 style={{ fontSize: "24px", marginBottom: "4px" }}>Platform Transactions</h2>
               <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>{bookings.length} records matched</span>
             </div>
             <button className="btn-primary" onClick={handleExportCSV} style={{ background: "#10b981", border: "none" }}>
               📥 Export CSV Report
             </button>
          </div>

          <div className="content-card" style={{ padding: "24px", background: "#f8fafc", border: "1px solid var(--border)", marginBottom: "32px", display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "end" }}>
             <div style={{ flex: 1, minWidth: "200px" }}>
               <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "6px", fontWeight: 700 }}>Search User ID (Object ID)</p>
               <input 
                 type="text" 
                 placeholder="Paste User ID..." 
                 value={bookingUserSearch}
                 onChange={(e) => setBookingUserSearch(e.target.value)}
                 style={{ padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px", width: "100%" }}
               />
             </div>
             <div style={{ flex: 1, minWidth: "200px" }}>
               <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "6px", fontWeight: 700 }}>Filter by Event</p>
               <select 
                 value={bookingEventFilter}
                 onChange={(e) => setBookingEventFilter(e.target.value)}
                 style={{ padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px", width: "100%" }}
               >
                 <option value="">All Events</option>
                 {events.map(ev => <option key={ev._id} value={ev._id}>{ev.title}</option>)}
               </select>
             </div>
             <div style={{ display: "flex", gap: "8px" }}>
               <div style={{ width: "140px" }}>
                 <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "6px", fontWeight: 700 }}>From</p>
                 <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px", width: "100%" }} />
               </div>
               <div style={{ width: "140px" }}>
                 <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "6px", fontWeight: 700 }}>To</p>
                 <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px", width: "100%" }} />
               </div>
             </div>
             <div style={{ width: "160px" }}>
               <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "6px", fontWeight: 700 }}>Status</p>
               <select 
                 value={bookingStatusFilter} 
                 onChange={(e) => setBookingStatusFilter(e.target.value)}
                 style={{ padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "14px", width: "100%" }}
               >
                 <option value="">All Payment</option>
                 <option value="PAID">Paid</option>
                 <option value="PENDING">Pending</option>
                 <option value="REFUNDED">Refunded</option>
                 <option value="FAILED">Failed</option>
               </select>
             </div>
             <button className="btn-secondary" onClick={() => { setBookingUserSearch(""); setBookingEventFilter(""); setBookingStatusFilter(""); setStartDate(""); setEndDate(""); }} style={{ padding: "10px 20px" }}>Reset</button>
          </div>

          <div style={{ display: "grid", gap: "16px" }}>
            {bookings.length === 0 ? (
              <div className="content-card" style={{ padding: "48px", textAlign: "center", background: "#fff" }}>
                <p style={{ color: "var(--text-muted)" }}>No transactions found for the selected filters.</p>
              </div>
            ) : (
              bookings.map(b => (
                <div key={b._id} className="content-card" style={{ padding: "20px 24px", background: "#fff", border: "1px solid var(--border)", display: "grid", gridTemplateColumns: "1.5fr 1.5fr 1fr 1fr 1fr", gap: "24px", alignItems: "center" }}>
                   <div>
                     <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>User</p>
                     <p style={{ fontSize: "14px", fontWeight: 700 }}>{b.user?.name || 'Deleted User'}</p>
                     <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>ID: {b.user?._id}</p>
                   </div>
                   <div>
                     <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>Event / Ticket</p>
                     <p style={{ fontSize: "14px", fontWeight: 700 }}>{b.event?.title || 'Unknown Event'}</p>
                     <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>{b.ticketType?.name} (x{b.quantity})</p>
                   </div>
                   <div>
                     <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>Amount</p>
                     <p style={{ fontSize: "18px", fontWeight: 800, color: "#10b981" }}>₹{b.totalAmount}</p>
                     <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>{new Date(b.createdAt).toLocaleDateString()}</p>
                   </div>
                   <div>
                     <p style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>Status</p>
                     <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", borderRadius: "12px", background: b.paymentStatus === 'PAID' ? '#dcfce7' : b.paymentStatus === 'REFUNDED' ? '#fee2e2' : '#f1f5f9' }}>
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: b.paymentStatus === 'PAID' ? '#10b981' : b.paymentStatus === 'REFUNDED' ? '#ef4444' : '#94a3b8' }}></span>
                        <span style={{ fontSize: "11px", fontWeight: 800, color: b.paymentStatus === 'PAID' ? '#166534' : b.paymentStatus === 'REFUNDED' ? '#991b1b' : '#475569' }}>{b.paymentStatus}</span>
                     </div>
                   </div>
                   <div style={{ textAlign: "right" }}>
                     {b.paymentStatus === 'PAID' ? (
                       <button className="btn-secondary btn-logout" style={{ padding: "8px 16px", fontSize: "12px", fontWeight: 800 }} onClick={() => handleRefund(b._id)}>
                         Refund
                       </button>
                     ) : (
                       <span style={{ fontSize: "12px", color: "var(--text-muted)", fontStyle: "italic" }}>No action available</span>
                     )}
                   </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default AdminDashboard;
