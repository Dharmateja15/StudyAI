import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { FileText, Copy, Check, RotateCcw, AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";
import api from "../services/api";

function Summary({ activeMaterialId, activeFilename, onSelectMaterial, addToast }) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [recentMaterials, setRecentMaterials] = useState([]);
  const [fetchingRecent, setFetchingRecent] = useState(false);

  // Fetch recent materials if there's no active one, so the user can choose one
  useEffect(() => {
    async function fetchRecent() {
      setFetchingRecent(true);
      try {
        const response = await api.get("/dashboard");
        if (response.data && response.data.dashboard) {
          setRecentMaterials(response.data.dashboard.recent_materials || []);
        }
      } catch (err) {
        console.error("Error fetching recent materials:", err);
      } finally {
        setFetchingRecent(false);
      }
    }
    fetchRecent();
  }, [activeMaterialId]);

  // Load summary if already generated (mock/cached check or retrieve)
  // Since the backend doesn't have a direct "GET /summary" endpoint, we trigger generation
  // or let the user click "Generate Summary". Let's clear the state when active material changes.
  useEffect(() => {
    setSummary("");
  }, [activeMaterialId]);

  const handleGenerate = async () => {
    if (!activeMaterialId) return;

    setLoading(true);
    try {
      const response = await api.post("/generate-summary", {
        material_id: activeMaterialId,
      });

      if (response.data && response.data.summary) {
        setSummary(response.data.summary);
        addToast("Summary generated successfully!", "success");
      } else {
        addToast("Failed to generate summary.", "error");
      }
    } catch (err) {
      console.error("Error generating summary:", err);
      addToast("Failed to connect to AI engine.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    addToast("Copied to clipboard!", "info");
    setTimeout(() => setCopied(false), 2000);
  };

  const selectPreviousMaterial = (e) => {
    const selected = recentMaterials.find(m => m.material_id === e.target.value);
    if (selected) {
      onSelectMaterial(selected.material_id, selected.filename);
    }
  };

  // If no material is active
  if (!activeMaterialId) {
    return (
      <div style={{ maxWidth: "750px", margin: "0 auto" }}>
        <h1>AI Summary Generator</h1>
        <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <AlertTriangle size={48} style={{ color: "var(--warning)", marginBottom: "16px" }} />
          <h2>No Active Material Selected</h2>
          <p style={{ margin: "12px 0 24px" }}>
            To generate a study summary, please upload a file first or select a recently uploaded document.
          </p>

          {recentMaterials.length > 0 ? (
            <div className="form-group" style={{ maxWidth: "400px", margin: "0 auto 24px" }}>
              <label className="form-label">Select a Recent Document</label>
              <select className="form-input form-select" onChange={selectPreviousMaterial} defaultValue="">
                <option value="" disabled>Choose a file...</option>
                {recentMaterials.map((mat) => (
                  <option key={mat.material_id} value={mat.material_id}>
                    {mat.filename}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            fetchingRecent && <p>Loading recent materials...</p>
          )}

          <Link to="/upload" className="btn btn-primary">
            Upload Document <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <div>
          <h1>AI Summary</h1>
          <p style={{ margin: 0 }}>
            Analyzing: <strong style={{ color: "var(--primary)" }}>{activeFilename}</strong>
          </p>
        </div>
        
        {recentMaterials.length > 1 && (
          <div className="form-group" style={{ margin: 0, minWidth: "220px" }}>
            <select 
              className="form-input form-select" 
              onChange={selectPreviousMaterial} 
              value={activeMaterialId}
              style={{ padding: "8px 12px", fontSize: "14px" }}
            >
              {recentMaterials.map((mat) => (
                <option key={mat.material_id} value={mat.material_id}>
                  {mat.filename}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {!summary && !loading && (
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <FileText size={48} style={{ color: "var(--primary)", marginBottom: "16px" }} />
          <h3>Ready to Summarize</h3>
          <p style={{ margin: "12px auto 24px", maxWidth: "450px" }}>
            Our AI study assistant will analyze the contents of your document and generate a structured summary highlighting core concepts.
          </p>
          <button className="btn btn-primary btn-lg" onClick={handleGenerate}>
            Generate Summary
          </button>
        </div>
      )}

      {loading && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
            <div className="skeleton skeleton-title" style={{ width: "30%" }}></div>
            <div className="skeleton" style={{ width: "80px", height: "32px" }}></div>
          </div>
          <div className="skeleton skeleton-text" style={{ width: "100%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "95%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "90%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "98%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "85%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "92%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "60%" }}></div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "40px", alignItems: "center" }}>
            <div className="spinner"></div>
            <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: 0 }}>
              AI is reading your document and structuring insights. Please hold on...
            </p>
          </div>
        </div>
      )}

      {summary && !loading && (
        <>
          <div className="toolbar">
            <button className="btn btn-secondary" onClick={handleCopy}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button className="btn btn-secondary" onClick={handleGenerate}>
              <RotateCcw size={16} />
              <span>Regenerate</span>
            </button>
          </div>
          
          <div className="card markdown-card">
            <ReactMarkdown>{summary}</ReactMarkdown>
          </div>
        </>
      )}
    </div>
  );
}

export default Summary;
