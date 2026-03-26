import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import BookTicket from "./pages/BookTicket";
import MyBookings from "./pages/MyBookings";

import CreateEvent from "./pages/CreateEvent";
import EditEvent from "./pages/EditEvent";
import OrganizerDashboard from "./pages/OrganizerDashboard";
import OrganizerAnalytics from "./pages/OrganizerAnalytics";
import ScanTicket from "./pages/ScanTicket";
import AttendeeList from "./pages/AttendeeList";
import Payouts from "./pages/Payouts";

import AdminDashboard from "./pages/AdminDashboard";
import Wishlist from "./pages/Wishlist";

import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

function App() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main style={{ flex: 1 }}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Events */}
          <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
          <Route path="/events/:id" element={<ProtectedRoute><EventDetails /></ProtectedRoute>} />

          {/* User */}
          <Route path="/book/:eventId/:ticketId" element={<ProtectedRoute><BookTicket /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />

          {/* Organizer */}
          <Route path="/organizer/create" element={<ProtectedRoute role="organizer"><CreateEvent /></ProtectedRoute>} />
          <Route path="/organizer/edit/:id" element={<ProtectedRoute role="organizer"><EditEvent /></ProtectedRoute>} />
          <Route path="/organizer/dashboard" element={<ProtectedRoute role="organizer"><OrganizerDashboard /></ProtectedRoute>} />
          <Route path="/organizer/analytics" element={<ProtectedRoute role="organizer"><OrganizerAnalytics /></ProtectedRoute>} />
          <Route path="/organizer/scan" element={<ProtectedRoute role="organizer"><ScanTicket /></ProtectedRoute>} />
          <Route path="/organizer/event/:id/attendees" element={<ProtectedRoute role="organizer"><AttendeeList /></ProtectedRoute>} />
          <Route path="/organizer/payouts" element={<ProtectedRoute role="organizer"><Payouts /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
