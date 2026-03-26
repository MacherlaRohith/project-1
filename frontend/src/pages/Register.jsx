import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "user" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login: setAuthUser } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      console.log("Registering with:", formData);
      const data = await registerUser(formData);
      setAuthUser(data.token);
      navigate("/");
    } catch (err) {
      alert("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container animate-entrance">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Join the community today.</p>
        </div>

        <form onSubmit={handleRegister} className="auth-form">
          <div>
            <label className="form-label">Full Name</label>
            <input 
              className="form-input" 
              placeholder="John Doe" 
              required 
              onChange={e => setFormData({ ...formData, name: e.target.value })} 
            />
          </div>

          <div>
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="name@example.com" 
              required 
              onChange={e => setFormData({ ...formData, email: e.target.value })} 
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <div style={{ position: "relative" }}>
              <input 
                type={showPassword ? "text" : "password"} 
                className="form-input" 
                placeholder="Min. 8 characters" 
                required 
                onChange={e => setFormData({ ...formData, password: e.target.value })} 
                style={{ paddingRight: "44px" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "18px",
                  color: "var(--text-muted)",
                  padding: "4px"
                }}
                tabIndex={-1}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div>
            <label className="form-label">I want to...</label>
            <div className="role-selector">
               <button 
                 type="button"
                 onClick={() => setFormData({ ...formData, role: "user" })}
                 className={`role-btn ${formData.role === "user" ? "active" : ""}`}
               >
                 Book Events
               </button>
               <button 
                 type="button"
                 onClick={() => setFormData({ ...formData, role: "organizer" })}
                 className={`role-btn ${formData.role === "organizer" ? "active" : ""}`}
               >
                 Host Events
               </button>
            </div>
          </div>

          {/* ORGANIZER VERIFICATION FIELDS */}
          {formData.role === "organizer" && (
            <>
              <div style={{ 
                padding: "16px", 
                background: "#f0f9ff", 
                border: "1px solid #bae6fd", 
                borderRadius: "8px", 
                marginBottom: "8px" 
              }}>
                <p style={{ fontSize: "13px", color: "#0369a1", fontWeight: 600 }}>
                  To verify your identity as an organizer, please provide the following details. An admin will review your application.
                </p>
              </div>

              <div>
                <label className="form-label">Business Bio / Pitch</label>
                <textarea
                  className="form-input"
                  placeholder="Describe your business, events you plan to host, and your experience..."
                  required
                  rows={3}
                  style={{ resize: "vertical", minHeight: "80px" }}
                  onChange={e => setFormData({ ...formData, businessBio: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Verification Document Link</label>
                <input
                  className="form-input"
                  placeholder="Link to your business registration, portfolio, or social media"
                  required
                  onChange={e => setFormData({ ...formData, documentLink: e.target.value })}
                />
                <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                  Provide a link to a Google Drive document, LinkedIn profile, website, or any proof of business.
                </p>
              </div>
            </>
          )}

          <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
            {loading ? "Processing..." : formData.role === "organizer" ? "Submit Application" : "Sign Up"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
