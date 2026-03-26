import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import api from "../utils/api";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  // Re-fetch wishlist whenever the user changes (login/logout)
  useEffect(() => {
    if (user) {
      setLoading(true);
      api.get("/wishlist")
        .then(res => setWishlist(res.data))
        .catch(() => setWishlist([]))
        .finally(() => setLoading(false));
    } else {
      // Clear wishlist on logout
      setWishlist([]);
      setLoading(false);
    }
  }, [user]);

  const add = async (eventId) => {
    try {
      await api.post("/wishlist/add", { eventId });
      // Refetch to get fully populated event data
      const res = await api.get("/wishlist");
      setWishlist(res.data);
    } catch (err) {
      console.error("Failed to add to wishlist:", err);
    }
  };

  const remove = async (eventId) => {
    try {
      await api.delete(`/wishlist/${eventId}`);
      setWishlist(prev => prev.filter(e => e._id !== eventId));
    } catch (err) {
      console.error("Failed to remove from wishlist:", err);
    }
  };

  const isInWishlist = (eventId) =>
    wishlist.some(e => e._id === eventId);

  const toggleWishlist = async (event) => {
    if (isInWishlist(event._id)) {
      await remove(event._id);
    } else {
      await add(event._id);
    }
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, add, remove, isInWishlist, toggleWishlist, loading }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
