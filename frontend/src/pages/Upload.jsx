import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, File, Book, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../services/api";

function Upload({ activeMaterialId, activeFilename, onUploadSuccess, addToast }) {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setErrorMsg("");
    const fileExtension = selectedFile.name.split(".").pop().toLowerCase();
    const allowedExtensions = ["pdf", "docx", "txt"];
    
    if (!allowedExtensions.includes(fileExtension)) {
      setErrorMsg("Invalid file type. Please upload PDF, DOCX, or TXT.");
      setFile(null);
      addToast("Invalid file type.", "error");
      return;
    }
    
    setFile(selectedFile);
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Please select a file to upload.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    const formData = new FormData();
    formData.append("file", file);
    // Subject is purely client side since backend API doesn't store/take it,
    // but we can log it or show it in active material state.
    
    try {
      const response = await api.post("/upload-material", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.status === "success" && response.data.material) {
        const matId = response.data.material.material_id;
        const filename = response.data.material.filename;
        
        onUploadSuccess(matId, filename);
        addToast("Material uploaded successfully!", "success");
        setFile(null);
        setSubject("");
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setErrorMsg("Failed to upload file. Please ensure the backend server is running.");
      addToast("Upload failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "0 auto" }}>
      <h1>Upload Study Material</h1>
      <p>Upload your syllabus, lecture notes, textbook chapters, or articles to instantly generate study helpers.</p>
      
      <div className="card">
        <form onSubmit={handleUpload}>
          <div className="form-group">
            <label className="form-label">Subject / Topic (Optional)</label>
            <div style={{ position: "relative" }}>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g., Computer Science, World History..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={loading}
                style={{ paddingLeft: "40px" }}
              />
              <Book size={18} style={{ position: "absolute", left: "14px", top: "14px", color: "var(--text-muted)" }} />
            </div>
          </div>

          <div 
            className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
          >
            <input 
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
              accept=".pdf,.docx,.txt"
              disabled={loading}
            />
            
            <UploadCloud size={48} />
            
            {file ? (
              <div>
                <p style={{ color: "var(--text-main)", fontWeight: "600", marginBottom: "4px" }}>
                  Selected File:
                </p>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.05)", padding: "8px 16px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
                  <File size={16} style={{ color: "var(--primary)" }} />
                  <span>{file.name}</span>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ color: "var(--text-main)", fontWeight: "600", marginBottom: "4px" }}>
                  Drag & Drop your file here
                </p>
                <p style={{ fontSize: "13px", marginBottom: 0 }}>
                  or click to browse from device (PDF, DOCX, TXT)
                </p>
              </div>
            )}
          </div>

          {errorMsg && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--danger)", marginBottom: "20px", fontSize: "14px" }}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", height: "48px" }}
            disabled={loading || !file}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: "18px", height: "18px", borderWidth: "2px", borderTopColor: "#fff" }}></div>
                <span>Uploading to server...</span>
              </>
            ) : (
              <span>Upload Material</span>
            )}
          </button>
        </form>
      </div>

      {activeMaterialId && (
        <div className="card upload-success-panel">
          <div className="upload-success-title">
            <CheckCircle2 size={24} />
            <h3 style={{ margin: 0, color: "var(--success)" }}>Active Study Material Loaded</h3>
          </div>
          
          <div style={{ margin: "16px 0", fontSize: "14px", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "16px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ color: "var(--text-muted)" }}>Filename:</span>
              <strong style={{ color: "var(--text-main)" }}>{activeFilename}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Material ID:</span>
              <code style={{ fontSize: "12px", background: "rgba(0,0,0,0.2)", padding: "2px 6px" }}>{activeMaterialId}</code>
            </div>
          </div>

          <h4 style={{ fontSize: "15px", marginBottom: "12px" }}>Quick Study Actions</h4>
          <div className="upload-actions">
            <button className="btn btn-secondary" onClick={() => navigate("/summary")}>
              Generate Summary <ArrowRight size={14} />
            </button>
            <button className="btn btn-secondary" onClick={() => navigate("/flashcards")}>
              Generate Flashcards <ArrowRight size={14} />
            </button>
            <button className="btn btn-secondary" onClick={() => navigate("/quiz")}>
              Generate Quiz <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Upload;