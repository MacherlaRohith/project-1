import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../services/eventService";
import { getAdminDashboardStats } from "../services/adminService";
import DiscoveryCard from "../components/DiscoveryCard";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        if (user) {
          if (user.role === "admin") {
            const stats = await getAdminDashboardStats();
            setAdminStats(stats);
          } else {
            // Fetch all active events once for fallback
            const allEvents = await getEvents();

            // Smart Recommendations: Featured events
            try {
              const featuredData = await getEvents({ isFeatured: true });
              setRecommendations(featuredData.length > 0 ? featuredData.slice(0, 3) : allEvents.slice(0, 3));
            } catch {
              setRecommendations(allEvents.slice(0, 3));
            }

            // Upcoming Highlights: Flagged events
            try {
              const flaggedData = await getEvents({ isFlagged: true });
              setUpcoming(flaggedData.length > 0 ? flaggedData.slice(0, 3) : allEvents.slice(0, 3));
            } catch {
              setUpcoming(allEvents.slice(0, 3));
            }
          }
        } else {
          // Guest: show all active events
          const data = await getEvents();
          setFeatured(data.slice(0, 6));
        }
      } catch (err) {
        console.error("Home feed error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, [user]);

  return (
    <div className="animate-entrance">
      {/* HERO SECTION */}
      <section className="hero">
        <h1>Discover <span>Unforgettable</span> Events</h1>
        <p>Book tickets for the most exclusive concerts, conferences, and workshops happening around you.</p>
        <div className="btn-group" style={{ display: "flex", gap: "20px", justifyContent: "center" }}>
          <Link to="/events" className="btn-primary">Explore Events</Link>
          {!user && <Link to="/register" className="btn-secondary">Join Community</Link>}
        </div>
      </section>

      {/* DASHBOARD PREVIEW FOR LOGGED IN USERS */}
      {user && (
        <section className="page-container" style={{ paddingBottom: "40px" }}>
          <div className="glass-infinity" style={{ padding: "40px", borderRadius: "var(--radius-lg)", textAlign: "center", background: "#fff" }}>
             <h2 style={{ marginBottom: "16px" }}>Welcome Back, {user.name}</h2>
             <p style={{ color: "var(--text-slate)", marginBottom: "32px" }}>
               {user.role === "admin" 
                 ? "Ready to oversee the platform's performance?" 
                 : "Ready to discover your next great experience?"}
             </p>
             <div className="btn-group" style={{ display: "flex", gap: "16px", justifyContent: "center" }}>
                {user.role === "user" ? (
                  <>
                    <Link to="/my-bookings" className="btn-secondary">My Bookings</Link>
                    <Link to="/wishlist" className="btn-secondary">My Wishlist</Link>
                  </>
                ) : user.role === "organizer" ? (
                  <>
                    <Link to="/organizer/dashboard" className="btn-secondary">Organizer Dashboard</Link>
                    <Link to="/organizer/create" className="btn-primary">Create New Event</Link>
                  </>
                ) : (
                  <Link to="/admin" className="btn-primary">Admin Control Panel</Link>
                )}
             </div>
          </div>
        </section>
      )}

      {/* CONTENT FEED */}
      <section className="page-container" style={{ paddingTop: user ? "40px" : "100px" }}>
        {loading ? (
          <div className="card-grid">
            {[...Array(3)].map((_, i) => <div key={i} className="content-card skeleton" style={{ height: "400px" }}></div>)}
          </div>
        ) : user?.role === "admin" ? (
          /* ADMIN PLATFORM OVERVIEW */
          <div style={{ marginBottom: "80px" }}>
             <h2 className="section-title" style={{ textAlign: "left", marginBottom: "32px" }}>Platform Overview</h2>
             <div className="card-grid">
                <div className="content-card" style={{ padding: "32px", background: "#fff" }}>
                   <div style={{ color: "var(--primary)", fontWeight: 800, fontSize: "12px", textTransform: "uppercase", marginBottom: "8px" }}>Total Platform Users</div>
                   <div style={{ fontSize: "36px", fontWeight: 800 }}>{adminStats?.totalUsers || 0}</div>
                   <div style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "8px" }}>{adminStats?.dau || 0} recently active</div>
                </div>
                <div className="content-card" style={{ padding: "32px", background: "#fff" }}>
                   <div style={{ color: "var(--secondary)", fontWeight: 800, fontSize: "12px", textTransform: "uppercase", marginBottom: "8px" }}>Platform Events</div>
                   <div style={{ fontSize: "36px", fontWeight: 800 }}>{adminStats?.totalEvents || 0}</div>
                   <div style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "8px" }}>Total active events listed</div>
                </div>
                <div className="content-card" style={{ padding: "32px", background: "#fff" }}>
                   <div style={{ color: "#10b981", fontWeight: 800, fontSize: "12px", textTransform: "uppercase", marginBottom: "8px" }}>Total Eco-Revenue</div>
                   <div style={{ fontSize: "36px", fontWeight: 800 }}>₹{adminStats?.totalRevenue?.toLocaleString() || 0}</div>
                   <div style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "8px" }}>Lifetime transaction volume</div>
                </div>
             </div>
          </div>
        ) : user ? (
          /* USER/ORGANIZER PERSONALIZED DISCOVERY */
          <>
            <div style={{ marginBottom: "80px" }}>
              <div style={{ marginBottom: "32px" }}>
                <h2 className="section-title" style={{ margin: 0 }}>Smart Recommendations</h2>
              </div>
              <div className="card-grid sliding-grid">
                {recommendations.map((event) => (
                  <DiscoveryCard key={event._id} event={event} />
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "40px" }}>
              <div style={{ marginBottom: "32px" }}>
                <h2 className="section-title" style={{ margin: 0 }}>Upcoming Highlights</h2>
              </div>
              <div className="card-grid sliding-grid">
                {upcoming.map((event) => (
                  <DiscoveryCard key={event._id} event={event} />
                ))}
              </div>
            </div>
          </>
        ) : (
          /* GUEST FEATURED EVENTS */
          <>
            <h2 className="section-title">Featured Events</h2>
            <div className="card-grid sliding-grid">
              {featured.map((event) => (
                <DiscoveryCard key={event._id} event={event} />
              ))}
            </div>
          </>
        )}

        {/* BOTTOM ACTION - Hide for Admin since they have the panel link above */}
        {user?.role !== "admin" && (
          <div style={{ textAlign: "center", marginTop: "60px" }}>
            <Link to="/events" className="btn-secondary" style={{ padding: "16px 48px" }}>
              {user ? "Explore More Experiences" : "View All Events"}
            </Link>
          </div>
        )}
      </section>

      {/* ECOSYSTEM STATS - Hide for Admin since they have the platform overview above */}
      {user?.role !== "admin" && (
        <section className="page-container" style={{ background: "rgba(59, 130, 246, 0.03)", borderRadius: "var(--radius-lg)", margin: "80px auto" }}>
           <div className="footer-grid" style={{ textAlign: "center" }}>
              <div className="stat-card" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
                 <h3>50k+</h3>
                 <p>Happy Users</p>
              </div>
              <div className="stat-card" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
                 <h3>1k+</h3>
                 <p>Active Events</p>
              </div>
              <div className="stat-card" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
                 <h3>24/7</h3>
                 <p>Expert Support</p>
              </div>
           </div>
        </section>
      )}
    </div>
  );
};

export default Home;
