import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // 1. Get token from header
      token = req.headers.authorization.split(" ")[1];

      // 2. Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Get user from the token (attach to req for use in other routes)
      // Note: We check the DB to ensure the user still exists and hasn't been deleted
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User no longer exists" });
      }

      if (req.user.isBanned) {
        return res.status(403).json({ message: "Your account has been banned. Please contact support." });
      }

      next();
    } catch (error) {
      console.error("JWT Auth Error:", error.message);
      
      const message = error.name === "TokenExpiredError" 
        ? "Token expired, please login again" 
        : "Not authorized, token failed";
        
      return res.status(401).json({ message });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};