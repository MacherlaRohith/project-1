import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

const CreateEvent = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    category: "Technology",
    image: ""
  });
  const [ticketTypes, setTicketTypes] = useState([{ name: "", price: "", capacity: "" }]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const addTicketType = () => setTicketTypes([...ticketTypes, { name: "", price: "", capacity: "" }]);
  const removeTicket = (index) => setTicketTypes(ticketTypes.filter((_, i) => i !== index));
  const updateTicket = (index, field, value) => {
    const newTickets = [...ticketTypes];
    newTickets[index][field] = value;
    setTicketTypes(newTickets);
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (!formData.title || !formData.description || !formData.date || !formData.location) {
      alert("Please fill in all mandatory fields (Title, Description, Date, Location)");
      return;
    }

    if (ticketTypes.some(t => !t.name || t.price < 0 || t.capacity <= 0)) {
      alert("Please ensure all tickets have a name, valid price, and capacity > 0");
      return;
    }

    setLoading(true);
    try {
      const formattedTickets = ticketTypes.map(t => ({
        name: t.name,
        price: Number(t.price),
        totalSeats: Number(t.capacity)
      }));
      await api.post("/events", { ...formData, ticketTypes: formattedTickets });
      alert("Event created successfully! ✨");
      navigate("/organizer/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create event. Please check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container animate-entrance">
      <div style={{ marginBottom: "48px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 800 }}>Create New Event</h1>
        <p style={{ color: "var(--text-slate)" }}>Fill in the details to publish your next experience.</p>
      </div>

      <form onSubmit={handleCreate} style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: "48px" }}>
        {/* MAIN DETAILS */}
        <div className="content-card" style={{ padding: "40px", background: "#fff" }}>
           <div style={{ display: "grid", gap: "24px" }}>
              <div>
                <label className="form-label">Event Title</label>
                <input className="form-input" placeholder="e.g. Tech Conference 2024" required onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>

              <div>
                <label className="form-label">Description</label>
                <textarea className="form-input" style={{ minHeight: "150px", resize: "vertical" }} placeholder="Tell people about your event..." required onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div>
                   <label className="form-label">Date</label>
                   <input type="date" className="form-input" required onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
                <div>
                   <label className="form-label">Category</label>
                   <select className="form-input" onChange={e => setFormData({...formData, category: e.target.value})}>
                      {["Technology", "Music", "Business", "Workshop", "Health", "Social"].map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>
              </div>

              <div>
                <label className="form-label">Location</label>
                <input className="form-input" placeholder="Physical address or online link" required onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>

              <div>
                <label className="form-label">Header Image URL</label>
                <input className="form-input" placeholder="https://example.com/image.jpg" onChange={e => setFormData({...formData, image: e.target.value})} />
              </div>
           </div>
        </div>

        {/* TICKET TYPES */}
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
                           <input className="form-input" style={{ padding: "8px", fontSize: "14px" }} placeholder="e.g. Early Bird, VIP" value={t.name} onChange={e => updateTicket(i, 'name', e.target.value)} />
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                           <div>
                              <label style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>No of tickets</label>
                              <input type="text" className="form-input" style={{ padding: "8px", fontSize: "13px" }} placeholder="Quantity" value={t.capacity} onChange={e => updateTicket(i, 'capacity', e.target.value.replace(/[^0-9]/g, ''))} />
                           </div>
                           <div>
                              <label style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Price</label>
                              <input type="text" className="form-input" style={{ padding: "8px", fontSize: "13px" }} placeholder="Price ₹" value={t.price} onChange={e => updateTicket(i, 'price', e.target.value.replace(/[^0-9]/g, ''))} />
                           </div>
                        </div>
                     </div>
                  ))}
                  <button type="button" className="btn-secondary" style={{ width: "100%", padding: "10px", fontSize: "13px" }} onClick={addTicketType}>
                     + Add More Tickets
                  </button>
               </div>

               <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
                  {loading ? "Creating..." : "Publish Event"}
               </button>
            </div>
        </aside>

      </form>
    </div>
  );
};

export default CreateEvent;
