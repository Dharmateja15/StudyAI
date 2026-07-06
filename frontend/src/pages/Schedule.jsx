import { useState, useEffect } from "react";
import { Calendar, Sparkles, Clock, AlertCircle } from "lucide-react";
import api from "../services/api";

function Schedule() {
  const [endpointStatus, setEndpointStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkScheduleEndpoint() {
      try {
        const response = await api.post("/get-schedule");
        if (response.data && response.data.message) {
          setEndpointStatus(response.data.message);
        } else {
          setEndpointStatus("Endpoint active");
        }
      } catch (err) {
        console.error("Schedule endpoint error:", err);
        setEndpointStatus("Endpoint offline or unreachable");
      } finally {
        setLoading(false);
      }
    }
    checkScheduleEndpoint();
  }, []);

  return (
    <div style={{ maxWidth: "700px", margin: "0 auto", padding: "40px 0" }}>
      <div className="card coming-soon-container">
        <div style={{ 
          background: "rgba(124, 92, 255, 0.1)",
          color: "var(--primary)",
          width: "72px",
          height: "72px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "20px"
        }}>
          <Calendar size={36} />
        </div>
        
        <h1 style={{ marginBottom: "8px" }}>Study Schedule</h1>
        <span className="badge badge-topic" style={{ marginBottom: "20px" }}>Coming Soon</span>
        
        <p style={{ maxWidth: "500px", margin: "0 auto 24px", lineHeight: "1.6" }}>
          We are building an intelligent, calendar-synced study scheduler. 
          Once available, this tool will parse your study materials and construct a personalized 7-day revision program with priority tasks, focus tips, and completion timelines.
        </p>

        <div style={{ 
          borderTop: "1px solid var(--border)", 
          width: "100%", 
          paddingTop: "24px", 
          marginTop: "12px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          alignItems: "center"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "var(--text-muted)" }}>
            <Clock size={16} />
            <span>Development Roadmap: Phase 2 Integration</span>
          </div>

          <div style={{ 
            fontSize: "12px", 
            background: "rgba(0,0,0,0.2)", 
            padding: "8px 16px", 
            borderRadius: "var(--radius-sm)", 
            border: "1px solid var(--border)",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px"
          }}>
            {loading ? (
              <>
                <div className="spinner" style={{ width: "12px", height: "12px", borderWidth: "1.5px" }}></div>
                <span>Pinging schedule service...</span>
              </>
            ) : (
              <>
                <div style={{ 
                  width: "8px", 
                  height: "8px", 
                  borderRadius: "50%", 
                  backgroundColor: endpointStatus.includes("ready") ? "var(--success)" : "var(--danger)"
                }}></div>
                <span>Backend Status: {endpointStatus}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Schedule;
