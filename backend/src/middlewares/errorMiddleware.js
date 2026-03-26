const errorHandler = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Server Error";

  // 1. Log for developer
  console.error(`🚩 Error: ${err.message}`);
  if (process.env.NODE_ENV === "development") {
    console.error(err.stack);
  }

  // 2. Mongoose Bad ObjectId (CastError)
  if (err.name === "CastError") {
    message = "Resource not found (Invalid ID)";
    statusCode = 404;
  }

  // 3. Mongoose Duplicate Key (e.g., same email)
  if (err.code === 11000) {
    message = "Duplicate field value entered";
    statusCode = 400;
  }

  // 4. Mongoose Validation Error
  if (err.name === "ValidationError") {
    message = Object.values(err.errors).map((val) => val.message).join(", ");
    statusCode = 400;
  }

  // 5. JWT Errors (Optional but helpful)
  if (err.name === "JsonWebTokenError") {
    message = "Invalid token. Please log in again.";
    statusCode = 401;
  }

  // 6. Final Response
  res.status(statusCode).json({
    success: false,
    message: message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

export default errorHandler;