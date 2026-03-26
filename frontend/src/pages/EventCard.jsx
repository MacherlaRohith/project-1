// import { Link } from "react-router-dom";

// const EventCard = ({ event }) => {
//   return (
//     <div style={styles.card}>
//       <img
//         src={event.image || "https://source.unsplash.com/600x400/?event,concert"}
//         alt={event.title}
//         style={styles.image}
//       />

//       <div style={styles.body}>
//         <h3 style={styles.title}>{event.title}</h3>

//         <p style={styles.meta}>
//           📍 {event.location || "Online"} <br />
//           📅 {new Date(event.date).toLocaleDateString()}
//         </p>

//         <Link to={`/events/${event._id}`} style={styles.button}>
//           View Details
//         </Link>
//       </div>
//     </div>
//   );
// };

// const styles = {
//   card: {
//     background: "#fff",
//     borderRadius: "16px",
//     overflow: "hidden",
//     boxShadow: "0 12px 30px rgba(0,0,0,0.1)",
//     transition: "transform 0.3s ease, box-shadow 0.3s ease",
//     cursor: "pointer"
//   },
//   image: {
//     width: "100%",
//     height: "180px",
//     objectFit: "cover"
//   },
//   body: {
//     padding: "20px"
//   },
//   title: {
//     fontSize: "18px",
//     fontWeight: "600",
//     marginBottom: "8px"
//   },
//   meta: {
//     fontSize: "14px",
//     color: "#555",
//     marginBottom: "15px",
//     lineHeight: "1.6"
//   },
//   button: {
//     display: "inline-block",
//     padding: "10px 16px",
//     background: "#00e5ff",
//     color: "#000",
//     textDecoration: "none",
//     borderRadius: "8px",
//     fontWeight: "600"
//   }
// };

// /* Hover effect */
// styles.card[":hover"] = {
//   transform: "translateY(-6px)",
//   boxShadow: "0 18px 40px rgba(0,0,0,0.15)"
// };

// export default EventCard;
