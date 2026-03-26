import { useEffect, useState } from "react";
import { useWishlist } from "../context/WishlistContext";
import EventCard from "../components/EventCard";

const Wishlist = () => {
  const { wishlist } = useWishlist();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  if (loading) return (
    <div className="page-container">
      <h2 className="section-title">My Wishlist</h2>
      <div className="card-grid">
        {[...Array(3)].map((_, i) => <div key={i} className="content-card skeleton" style={{ height: "400px" }}></div>)}
      </div>
    </div>
  );

  return (
    <div className="page-container animate-entrance">
      <div style={{ marginBottom: "48px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 800 }}>My Wishlist</h1>
        <p style={{ color: "var(--text-slate)" }}>Events you're interested in attending.</p>
      </div>

      {wishlist.length === 0 ? (
        <div className="content-card" style={{ textAlign: "center", padding: "80px 40px", background: "#fff" }}>
           <h3 style={{ marginBottom: "16px" }}>Your wishlist is empty</h3>
           <p style={{ color: "var(--text-slate)", marginBottom: "32px" }}>Save events you love to keep track of them here.</p>
           <button className="btn-primary" onClick={() => window.location.href = "/events"}>
              Browse Events
           </button>
        </div>
      ) : (
        <div className="card-grid">
          {wishlist.map(event => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
