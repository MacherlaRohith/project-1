import { useParams, useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { resetPassword } from "../services/authService";

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await resetPassword(token, { password });
      alert("Password reset successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container animate-entrance">
      <div className="auth-card auth-card-compact">
        <div className="auth-header">
          <h1>Set New Password</h1>
          <p>Choose a secure password for your account.</p>
        </div>

        <form onSubmit={handleResetPassword} className="auth-form">
          {error && <p style={{ color: "red", fontSize: "13px", textAlign: "center" }}>{error}</p>}
          
          <div>
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Min. 8 characters"
              required
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
            {loading ? "Resetting..." : "Update Password"}
          </button>
        </form>

        <div className="auth-footer">
          Back to <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
