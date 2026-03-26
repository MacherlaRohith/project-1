export const allowRoles = (...roles) => {
  return (req, res, next) => {
    // 1. Safety check: ensure 'protect' middleware was called first
    if (!req.user) {
      return res.status(500).json({ 
        message: "Internal Server Error: Auth middleware missing" 
      });
    }

    // 2. Check if user's role is in the allowed list
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied: ${req.user.role} role does not have permission.` 
      });
    }

    next();
  };
};