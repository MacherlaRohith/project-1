import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPassword, verifyOtp, resetPasswordWithOtp } from "../services/authService";

// Step indicator component
const StepIndicator = ({ current }) => {
  const steps = ["Email", "OTP", "New Password"];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: "28px" }}>
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={idx} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <div style={{
                width: "34px", height: "34px", borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: "14px",
                background: done ? "var(--primary)" : active ? "var(--primary)" : "rgba(255,255,255,0.06)",
                color: done || active ? "#000" : "var(--text-muted)",
                border: active ? "2px solid var(--primary)" : "2px solid transparent",
                boxShadow: active ? "0 0 12px var(--primary-glow)" : "none",
                transition: "all 0.3s"
              }}>
                {done ? "✓" : idx}
              </div>
              <span style={{ fontSize: "11px", color: active ? "var(--primary)" : "var(--text-muted)", fontWeight: active ? 600 : 400 }}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                width: "60px", height: "2px", margin: "0 4px 18px",
                background: done ? "var(--primary)" : "rgba(255,255,255,0.08)",
                transition: "background 0.3s"
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
};

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // ── Step 1: Send OTP ──────────────────────────────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return setError("Please enter your email address");
    setLoading(true);
    setError("");
    try {
      await forgotPassword({ email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ────────────────────────────────────────────
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return setError("Please enter the 6-digit OTP");
    setLoading(true);
    setError("");
    try {
      await verifyOtp({ email, otp });
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Reset Password ────────────────────────────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) return setError("Password must be at least 6 characters");
    if (newPassword !== confirmPassword) return setError("Passwords do not match");
    setLoading(true);
    setError("");
    try {
      await resetPasswordWithOtp({ email, otp, newPassword });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password. OTP may have expired.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-container animate-entrance">
        <div className="auth-card auth-card-compact" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "56px", marginBottom: "16px" }}>✅</div>
          <h2 style={{ color: "var(--primary)", marginBottom: "8px" }}>Password Reset!</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "20px" }}>
            Your password has been updated successfully. Redirecting to login…
          </p>
          <Link to="/login" className="btn-primary" style={{ display: "inline-block" }}>
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container animate-entrance">
      <div className="auth-card auth-card-compact">
        <div className="auth-header">
          <h1>
            {step === 1 && "Forgot Password"}
            {step === 2 && "Enter OTP"}
            {step === 3 && "New Password"}
          </h1>
          <p>
            {step === 1 && "We'll send a 6-digit OTP to your email."}
            {step === 2 && `OTP sent to ${email}. Check your inbox.`}
            {step === 3 && "Create a strong new password."}
          </p>
        </div>

        <StepIndicator current={step} />

        {error && (
          <div style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.3)",
            color: "#f87171",
            borderRadius: "10px",
            padding: "10px 14px",
            fontSize: "13px",
            marginBottom: "16px"
          }}>
            {error}
          </div>
        )}

        {/* ── STEP 1: Email ── */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="auth-form">
            <div>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
              {loading ? "Sending OTP…" : "Send OTP"}
            </button>
          </form>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="auth-form">
            <div>
              <label className="form-label">6-Digit OTP</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                inputMode="numeric"
                autoFocus
                style={{ letterSpacing: "8px", fontSize: "24px", textAlign: "center", fontWeight: 700 }}
              />
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "6px", textAlign: "right" }}>
                Didn't receive?{" "}
                <button
                  type="button"
                  style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", fontSize: "12px", padding: 0 }}
                  onClick={() => { setStep(1); setOtp(""); setError(""); }}
                >
                  Resend OTP
                </button>
              </div>
            </div>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading || otp.length !== 6}>
              {loading ? "Verifying…" : "Verify OTP"}
            </button>
          </form>
        )}

        {/* ── STEP 3: New Password ── */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="auth-form">
            <div>
              <label className="form-label">New Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="Min. 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  autoFocus
                  style={{ paddingRight: "60px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: "13px", color: "var(--text-muted)" }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <div>
              <label className="form-label">Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            {newPassword && confirmPassword && newPassword !== confirmPassword && (
              <p style={{ color: "#f87171", fontSize: "12px", margin: "-8px 0" }}>Passwords do not match</p>
            )}
            <button
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
              disabled={loading || !newPassword || !confirmPassword || newPassword !== confirmPassword}
            >
              {loading ? "Resetting…" : "Reset Password"}
            </button>
          </form>
        )}

        <div className="auth-footer">
          Remember your password?{" "}
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
