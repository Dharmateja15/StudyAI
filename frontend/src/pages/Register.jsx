import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, UserPlus, Mail, Lock, AlertCircle } from "lucide-react";

function Register({ addToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const { register, currentUser } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) {
      navigate("/dashboard", { replace: true });
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      await register(email, password);
      addToast("Account registered successfully!", "success");
      navigate("/dashboard");
    } catch (err) {
      console.error("Registration error:", err);
      // Friendly message based on Firebase auth errors
      if (err.code === "auth/email-already-in-use") {
        setErrorMsg("Email address is already in use.");
      } else if (err.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else if (err.code === "auth/weak-password") {
        setErrorMsg("Password is too weak.");
      } else {
        setErrorMsg("Failed to create an account. Please try again.");
      }
      addToast("Registration failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center", 
      minHeight: "85vh",
      maxWidth: "480px",
      margin: "0 auto",
      padding: "20px"
    }}>
      <div className="card" style={{ width: "100%", padding: "40px 30px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            justifyContent: "center", 
            width: "56px", 
            height: "56px", 
            borderRadius: "14px", 
            background: "rgba(124, 92, 255, 0.1)", 
            color: "var(--primary)",
            marginBottom: "16px"
          }}>
            <BookOpen size={28} />
          </div>
          <h2 style={{ fontSize: "28px", marginBottom: "8px", fontWeight: "700" }}>Create Account</h2>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: 0 }}>
            Sign up to get access to all StudyAI services.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: "relative" }}>
              <input 
                type="email" 
                className="form-input" 
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                style={{ paddingLeft: "40px" }}
                required
              />
              <Mail size={18} style={{ position: "absolute", left: "14px", top: "14px", color: "var(--text-muted)" }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: "relative" }}>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                style={{ paddingLeft: "40px" }}
                required
              />
              <Lock size={18} style={{ position: "absolute", left: "14px", top: "14px", color: "var(--text-muted)" }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div style={{ position: "relative" }}>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                style={{ paddingLeft: "40px" }}
                required
              />
              <Lock size={18} style={{ position: "absolute", left: "14px", top: "14px", color: "var(--text-muted)" }} />
            </div>
          </div>

          {errorMsg && (
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "8px", 
              color: "var(--danger)", 
              marginBottom: "20px", 
              fontSize: "14px",
              background: "rgba(239, 68, 68, 0.05)",
              padding: "10px 14px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid rgba(239, 68, 68, 0.15)"
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", height: "48px", marginTop: "8px" }}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: "18px", height: "18px", borderWidth: "2px", borderTopColor: "#fff" }}></div>
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Sign Up</span>
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--primary)", textDecoration: "none", fontWeight: "600" }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
