import { useEffect, useState } from "react";
import { getEvents } from "../services/eventService";
import EventCard from "../components/EventCard";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 20000 });

  useEffect(() => {
    getEvents()
      .then((data) => {
        setEvents(data);
        setFiltered(data);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = events;

    if (search) {
      result = result.filter((e) =>
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.location.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category !== "All") {
      result = result.filter((e) => e.category === category);
    }

    result = result.filter((e) => {
      const price = e.ticketTypes?.[0]?.price || 0;
      return price >= priceRange.min && price <= priceRange.max;
    });

    setFiltered(result);
  }, [search, category, priceRange, events]);

  return (
    <div className="page-container animate-entrance">
      <div style={{ marginBottom: "60px", textAlign: "center" }}>
         <h1 className="section-title">Explore Events</h1>
         <p style={{ color: "var(--text-slate)", fontSize: "18px" }}>Find and book the best experiences happening near you.</p>
      </div>

      <div className="events-layout" style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "48px" }}>
        {/* FILTERS SIDEBAR */}
        <aside style={{ position: "sticky", top: "120px", height: "fit-content" }}>
           <div className="glass-infinity" style={{ padding: "32px", borderRadius: "var(--radius-md)", background: "#fff" }}>
              <div style={{ marginBottom: "32px" }}>
                 <label className="form-label">Search</label>
                 <input 
                   className="form-input" 
                   placeholder="Event name or location..." 
                   value={search}
                   onChange={e => setSearch(e.target.value)}
                 />
              </div>

              <div style={{ marginBottom: "32px" }}>
                 <label className="form-label">Category</label>
                 <div style={{ display: "grid", gap: "8px" }}>
                    {["All", "Technology", "Music", "Business", "Workshop", "Health", "Social"].map(cat => (
                       <button 
                         key={cat}
                         onClick={() => setCategory(cat)}
                         style={{ 
                           textAlign: "left", 
                           padding: "10px 16px", 
                           borderRadius: "var(--radius-sm)", 
                           background: category === cat ? "var(--primary-glow)" : "transparent",
                           border: "none",
                           color: category === cat ? "var(--primary)" : "var(--text-slate)",
                           fontWeight: category === cat ? 700 : 500,
                           fontSize: "14px",
                           cursor: "pointer",
                           transition: "var(--transition-fast)"
                         }}
                       >
                         {cat}
                       </button>
                    ))}
                 </div>
              </div>

              <div>
                 <label className="form-label">Price Range (₹)</label>
                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <input 
                      type="number" 
                      className="form-input" 
                      style={{ padding: "8px" }}
                      placeholder="Min" 
                      onChange={e => setPriceRange({...priceRange, min: Number(e.target.value)})}
                    />
                    <input 
                      type="number" 
                      className="form-input" 
                      style={{ padding: "8px" }}
                      placeholder="Max" 
                      onChange={e => setPriceRange({...priceRange, max: Number(e.target.value) || 20000})}
                    />
                 </div>
              </div>
           </div>
        </aside>

        {/* EVENTS GRID */}
        <main>
          {loading ? (
            <div className="card-grid">
              {[...Array(6)].map((_, i) => <div key={i} className="content-card skeleton" style={{ height: "400px" }}></div>)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="glass-infinity" style={{ textAlign: "center", padding: "80px 40px", borderRadius: "var(--radius-lg)", background: "#fff" }}>
               <h3 style={{ marginBottom: "16px" }}>No Events Found</h3>
               <p style={{ color: "var(--text-slate)", marginBottom: "32px" }}>Try adjusting your filters to find what you're looking for.</p>
               <button className="btn-primary" onClick={() => { setSearch(""); setCategory("All"); }}>
                  Reset Filters
               </button>
            </div>
          ) : (
            <div className="card-grid sliding-grid">
              {filtered.map(event => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Events;
