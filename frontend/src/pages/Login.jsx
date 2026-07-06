import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, LogIn, Mail, Lock, AlertCircle } from "lucide-react";

function Login({ addToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const { login, currentUser } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) {
      navigate("/dashboard", { replace: true });
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      await login(email, password);
      addToast("Successfully logged in!", "success");
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      // Friendly messages for common Firebase errors
      if (err.code === "auth/invalid-email" || err.code === "auth/invalid-credential" || err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setErrorMsg("Invalid email or password.");
      } else {
        setErrorMsg("Failed to sign in. Please try again.");
      }
      addToast("Login failed.", "error");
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
          <h2 style={{ fontSize: "28px", marginBottom: "8px", fontWeight: "700" }}>Welcome Back</h2>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: 0 }}>
            Sign in to continue your StudyAI learning companion.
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <LogIn size={18} />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--text-muted)" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--primary)", textDecoration: "none", fontWeight: "600" }}>
            Create one free
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
