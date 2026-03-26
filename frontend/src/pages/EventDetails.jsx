import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById, submitReview } from "../services/eventService";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { useWishlist } from "../context/WishlistContext";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ticketType, setTicketType] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventData, reviewsData] = await Promise.all([
          getEventById(id),
          api.get(`/events/${id}/reviews`).then(res => res.data)
        ]);
        
        setEvent({ ...eventData, reviews: reviewsData });
        if (eventData.ticketTypes?.length > 0) setTicketType(eventData.ticketTypes[0]._id);
      } catch (err) {
        console.error("Error loading event details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleBooking = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    const selected = event.ticketTypes?.find(t => t._id === ticketType);
    const params = new URLSearchParams({
      qty: quantity,
      ticketName: selected?.name || "Ticket",
      price: selected?.price || 0,
      eventName: event.title || "Event"
    });
    navigate(`/book/${id}/${ticketType}?${params.toString()}`);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!comment) return;
    setReviewLoading(true);
    try {
      await submitReview(id, { rating, comment });
      const reviewsData = await api.get(`/events/${id}/reviews`).then(res => res.data);
      setEvent(prev => ({ ...prev, reviews: reviewsData }));
      setComment("");
      alert("Review submitted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return (
    <div className="page-container animate-entrance">
      <div className="content-card skeleton" style={{ height: "600px" }}></div>
    </div>
  );

  const selectedTicket = event.ticketTypes?.find(t => t._id === ticketType);
  const isWished = isInWishlist(id);

  return (
    <div className="animate-entrance" style={{ paddingBottom: "100px" }}>
      {/* HEADER SECTION */}
      <section style={{ height: "60vh", position: "relative", overflow: "hidden" }}>
         <img src={event.image || `https://picsum.photos/seed/${id}/1920/1080`} alt={event.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
         <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)" }} />
         <div style={{ position: "absolute", bottom: "64px", left: "5%", color: "#fff" }}>
            <span style={{ background: "var(--primary)", padding: "6px 16px", borderRadius: "20px", fontSize: "12px", fontWeight: 800, marginBottom: "20px", display: "inline-block" }}>
               {event.category}
            </span>
            <h1 style={{ fontSize: "clamp(32px, 5vw, 64px)", marginBottom: "16px" }}>{event.title}</h1>
            <div style={{ display: "flex", gap: "32px", fontSize: "16px", fontWeight: 500, opacity: 0.9 }}>
               <span>📍 {event.location}</span>
               <span>📅 {new Date(event.date).toDateString()}</span>
            </div>
         </div>
      </section>

      {/* CONTENT & BOOKING */}
      <section className="page-container event-details-grid" style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "64px", marginTop: "40px" }}>
         
         <div>
            <div className="content-card" style={{ padding: "48px", background: "#fff" }}>
               <h3 style={{ fontSize: "24px", marginBottom: "24px" }}>About this Event</h3>
               <p style={{ fontSize: "18px", color: "var(--text-slate)", lineHeight: 1.8, marginBottom: "40px" }}>{event.description}</p>
               
               <div style={{ padding: "32px", background: "#f8fafc", borderRadius: "16px", border: "1px solid var(--border)" }}>
                  <h4 style={{ marginBottom: "16px" }}>Organizer</h4>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                     <div style={{ width: "48px", height: "48px", background: "var(--primary-glow)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--primary)" }}>
                        {event.organizer?.name?.[0]}
                     </div>
                     <div>
                        <p style={{ fontWeight: 700 }}>{event.organizer?.name}</p>
                        <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Verified Host</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* REVIEWS SECTION */}
            <div style={{ marginTop: "64px" }}>
                <h3 style={{ fontSize: "28px", marginBottom: "32px" }}>User Reviews</h3>
                
                {user && (
                   <form onSubmit={handleReview} style={{ marginBottom: "48px", background: "#fff", padding: "32px", borderRadius: "20px", border: "1px solid var(--border)" }}>
                      <label className="form-label">Write a Review</label>
                      <div style={{ display: "flex", gap: "16px", marginBottom: "20px" }}>
                         <select className="form-input" style={{ width: "120px" }} value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                            {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                         </select>
                         <input className="form-input" placeholder="Share your thoughts..." value={comment} onChange={(e) => setComment(e.target.value)} />
                      </div>
                      <button className="btn-primary" disabled={reviewLoading}>
                         {reviewLoading ? "Submitting..." : "Post Review"}
                      </button>
                   </form>
                )}

                <div style={{ display: "grid", gap: "20px" }}>
                   {event.reviews?.length > 0 ? (
                      event.reviews.map((r, i) => (
                         <div key={i} className="content-card" style={{ padding: "24px", background: "#fff" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                               <div>
                                 <span style={{ fontWeight: 700 }}>{r.user?.name || "Anonymous"}</span>
                                 {r.user?.email && <span style={{ color: "var(--text-muted)", fontSize: "12px", marginLeft: "8px", fontWeight: "normal" }}>({r.user.email})</span>}
                               </div>
                               <span style={{ color: "#f59e0b" }}>{'★'.repeat(r.rating)}</span>
                            </div>
                            <p style={{ color: "var(--text-slate)" }}>{r.comment}</p>
                         </div>
                      ))
                   ) : (
                      <p style={{ color: "var(--text-muted)" }}>No reviews yet. Be the first to share your experience!</p>
                   )}
                </div>
            </div>
         </div>

         {/* BOOKING SIDEBAR */}
         <aside>
            <div className="content-card" style={{ padding: "32px", background: "#fff", position: "sticky", top: "120px" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                  <h3 style={{ fontSize: "24px" }}>Book Tickets</h3>
                  <button onClick={() => toggleWishlist(event)} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer" }}>
                     {isWished ? "❤️" : "♡"}
                  </button>
               </div>

               <div style={{ marginBottom: "24px" }}>
                  <label className="form-label">Select Ticket Type</label>
                   <select className="form-input" value={ticketType} onChange={e => setTicketType(e.target.value)}>
                      {event.ticketTypes?.map(t => (
                         <option key={t._id} value={t._id}>
                            {t.name} — ₹{t.price} ({t.totalSeats - (t.bookedSeats || 0)} left)
                         </option>
                      ))}
                   </select>
               </div>

               <div style={{ marginBottom: "32px" }}>
                  <label className="form-label">Quantity</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "10px" }}>
                     <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ background: "none", border: "none", fontSize: "18px", width: "32px", cursor: "pointer" }}>−</button>
                     <span style={{ flex: 1, textAlign: "center", fontWeight: 700 }}>{quantity}</span>
                     <button onClick={() => setQuantity(quantity + 1)} style={{ background: "none", border: "none", fontSize: "18px", width: "32px", cursor: "pointer" }}>+</button>
                  </div>
               </div>

               <div style={{ borderTop: "1px dotted var(--border)", paddingTop: "24px", marginBottom: "32px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                     <span style={{ color: "var(--text-slate)" }}>Total Price</span>
                     <span style={{ fontWeight: 800, fontSize: "20px", color: "var(--primary)" }}>₹{(selectedTicket?.price || 0) * quantity}</span>
                  </div>
               </div>

               <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={handleBooking}>
                  Book Now
               </button>
            </div>
         </aside>

      </section>
    </div>
  );
};

export default EventDetails;
