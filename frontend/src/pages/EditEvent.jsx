import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/api";

const EditEvent = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    category: "Technology",
    image: ""
  });
  const [ticketTypes, setTicketTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(res => {
        const event = res.data;
        // Format date for input field (YYYY-MM-DD)
        const eventDate = new Date(event.date).toISOString().split('T')[0];
        
        setFormData({
          title: event.title,
          description: event.description,
          date: eventDate,
          location: event.location,
          category: event.category,
          image: event.image || ""
        });
        
        // Format ticket types from backend to frontend state
        if (event.ticketTypes?.length) {
          setTicketTypes(event.ticketTypes.map(t => ({
            name: t.name,
            price: t.price.toString(),
            capacity: t.totalSeats.toString()
          })));
        } else {
          setTicketTypes([{ name: "", price: "", capacity: "" }]);
        }
      })
      .catch(err => {
        alert("Failed to load event details.");
        navigate("/organizer/dashboard");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const addTicketType = () => setTicketTypes([...ticketTypes, { name: "", price: "", capacity: "" }]);
  const removeTicket = (index) => setTicketTypes(ticketTypes.filter((_, i) => i !== index));
  const updateTicket = (index, field, value) => {
    const newTickets = [...ticketTypes];
    newTickets[index][field] = value;
    setTicketTypes(newTickets);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.date || !formData.location) {
      alert("Please fill in all mandatory fields");
      return;
    }

    if (ticketTypes.some(t => !t.name || t.price === "" || t.capacity === "")) {
      alert("Please ensure all tickets have a name, price, and quantity");
      return;
    }

    setUpdating(true);
    try {
      const formattedTickets = ticketTypes.map(t => ({
        name: t.name,
        price: Number(t.price),
        totalSeats: Number(t.capacity)
      }));
      
      await api.put(`/events/${id}`, { ...formData, ticketTypes: formattedTickets });
      alert("Event updated successfully! ✨");
      navigate("/organizer/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update event.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="page-container" style={{ textAlign: "center", padding: "100px 0" }}>
      <div className="loader"></div>
      <p>Loading event details...</p>
    </div>
  );

  return (
    <div className="page-container animate-entrance">
      <div style={{ marginBottom: "48px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 800 }}>Edit Event</h1>
        <p style={{ color: "var(--text-slate)" }}>Update the details for your event.</p>
      </div>

      <form onSubmit={handleUpdate} style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: "48px" }}>
        <div className="content-card" style={{ padding: "40px", background: "#fff" }}>
           <div style={{ display: "grid", gap: "24px" }}>
              <div>
                <label className="form-label">Event Title</label>
                <input 
                  className="form-input" 
                  value={formData.title}
                  required 
                  onChange={e => setFormData({...formData, title: e.target.value})} 
                />
              </div>

              <div>
                <label className="form-label">Description</label>
                <textarea 
                  className="form-input" 
                  style={{ minHeight: "150px", resize: "vertical" }} 
                  value={formData.description}
                  required 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div>
                   <label className="form-label">Date</label>
                   <input 
                    type="date" 
                    className="form-input" 
                    value={formData.date}
                    required 
                    onChange={e => setFormData({...formData, date: e.target.value})} 
                   />
                </div>
                <div>
                   <label className="form-label">Category</label>
                   <select 
                    className="form-input" 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                   >
                      {["Technology", "Music", "Business", "Workshop", "Health", "Social"].map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>
              </div>

              <div>
                <label className="form-label">Location</label>
                <input 
                  className="form-input" 
                  value={formData.location}
                  required 
                  onChange={e => setFormData({...formData, location: e.target.value})} 
                />
              </div>

              <div>
                <label className="form-label">Header Image URL</label>
                <input 
                  className="form-input" 
                  value={formData.image}
                  onChange={e => setFormData({...formData, image: e.target.value})} 
                />
              </div>
           </div>
        </div>

        <aside>
           <div className="content-card" style={{ padding: "32px", background: "#fff", position: "sticky", top: "120px" }}>
              <h3 style={{ fontSize: "20px", marginBottom: "24px" }}>Ticket Types</h3>

              <div style={{ display: "grid", gap: "20px", marginBottom: "32px" }}>
                 {ticketTypes.map((t, i) => (
                    <div key={i} style={{ padding: "20px", background: "#f8fafc", borderRadius: "12px", border: "1px solid var(--border)", position: "relative" }}>
                       {ticketTypes.length > 1 && (
                          <button type="button" onClick={() => removeTicket(i)} style={{ position: "absolute", top: "8px", right: "8px", background: "none", border: "none", cursor: "pointer", color: "#ef4444" }}>✕</button>
                       )}
                       <div style={{ marginBottom: "16px" }}>
                          <label style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Ticket Type</label>
                          <input className="form-input" style={{ padding: "8px", fontSize: "14px" }} placeholder="Ticket Type" value={t.name} onChange={e => updateTicket(i, 'name', e.target.value)} />
                       </div>
                       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          <div>
                            <label style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>No of tickets</label>
                            <input type="text" className="form-input" style={{ padding: "8px", fontSize: "13px" }} placeholder="No of tickets" value={t.capacity} onChange={e => updateTicket(i, 'capacity', e.target.value.replace(/[^0-9]/g, ''))} />
                          </div>
                          <div>
                            <label style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Price</label>
                            <input type="text" className="form-input" style={{ padding: "8px", fontSize: "13px" }} placeholder="Price" value={t.price} onChange={e => updateTicket(i, 'price', e.target.value.replace(/[^0-9]/g, ''))} />
                          </div>
                       </div>
                    </div>
                 ))}
                 <button type="button" className="btn-secondary" style={{ width: "100%", padding: "10px", fontSize: "13px" }} onClick={addTicketType}>
                    + Add More Tickets
                 </button>
              </div>

              <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={updating}>
                 {updating ? "Updating..." : "Save Changes"}
              </button>
              <button type="button" className="btn-secondary" style={{ width: "100%", marginTop: "12px" }} onClick={() => navigate("/organizer/dashboard")}>
                 Cancel
              </button>
           </div>
        </aside>
      </form>
    </div>
  );
};

export default EditEvent;
