import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Layers, ArrowRight, AlertTriangle, ChevronLeft, ChevronRight, Shuffle, RotateCcw, Check, Sparkles, HelpCircle } from "lucide-react";
import api from "../services/api";

function Flashcards({ activeMaterialId, activeFilename, onSelectMaterial, addToast }) {
  const [rawText, setRawText] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCardIds, setKnownCardIds] = useState(new Set());
  const [recentMaterials, setRecentMaterials] = useState([]);
  const [fetchingRecent, setFetchingRecent] = useState(false);

  // Fetch recent materials if there's no active one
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

  // Clean cards state when material switches
  useEffect(() => {
    setRawText("");
    setFlashcards([]);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownCardIds(new Set());
  }, [activeMaterialId]);

  // Parse raw text into structured array
  const parseFlashcardsText = (text) => {
    if (!text) return [];
    
    const cards = [];
    const lines = text.split("\n");
    let currentQ = "";
    let currentA = "";
    
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("Q:") || trimmed.startsWith("q:")) {
        if (currentQ && currentA) {
          cards.push({
            id: cards.length,
            question: currentQ,
            answer: currentA,
            difficulty: cards.length % 3 === 0 ? "Easy" : cards.length % 3 === 1 ? "Medium" : "Hard"
          });
          currentQ = "";
          currentA = "";
        }
        currentQ = trimmed.replace(/^[Qq]:\s*/, "");
      } else if (trimmed.startsWith("A:") || trimmed.startsWith("a:")) {
        currentA = trimmed.replace(/^[Aa]:\s*/, "");
      } else if (trimmed) {
        if (currentA) {
          currentA += " " + trimmed;
        } else if (currentQ) {
          currentQ += " " + trimmed;
        }
      }
    });
    
    if (currentQ && currentA) {
      cards.push({
        id: cards.length,
        question: currentQ,
        answer: currentA,
        difficulty: cards.length % 3 === 0 ? "Easy" : cards.length % 3 === 1 ? "Medium" : "Hard"
      });
    }
    
    return cards;
  };

  const handleGenerate = async () => {
    if (!activeMaterialId) return;

    setLoading(true);
    setIsFlipped(false);
    setCurrentIndex(0);
    setKnownCardIds(new Set());
    
    try {
      const response = await api.post("/generate-flashcards", {
        material_id: activeMaterialId,
      });

      if (response.data && response.data.flashcards) {
        setRawText(response.data.flashcards);
        const parsed = parseFlashcardsText(response.data.flashcards);
        setFlashcards(parsed);
        addToast(`Generated ${parsed.length} flashcards!`, "success");
      } else {
        addToast("Failed to generate flashcards.", "error");
      }
    } catch (err) {
      console.error("Error generating flashcards:", err);
      addToast("Failed to connect to AI engine.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 150); // Small delay to let card unflip first
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev - 1);
      }, 150);
    }
  };

  const handleShuffle = () => {
    if (flashcards.length <= 1) return;
    setIsFlipped(false);
    setTimeout(() => {
      const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
      setFlashcards(shuffled);
      setCurrentIndex(0);
      addToast("Shuffled deck!", "info");
    }, 150);
  };

  const handleRestart = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(0);
      setKnownCardIds(new Set());
      addToast("Restarted session!", "info");
    }, 150);
  };

  const toggleKnownStatus = (e, cardId) => {
    e.stopPropagation(); // Avoid flipping when clicking the button
    const updated = new Set(knownCardIds);
    if (updated.has(cardId)) {
      updated.delete(cardId);
      addToast("Marked card as unlearned", "info");
    } else {
      updated.add(cardId);
      addToast("Mastered this card!", "success");
      // Auto advance to next card after marking known, unless it's the last card
      if (currentIndex < flashcards.length - 1) {
        setTimeout(() => handleNext(), 800);
      }
    }
    setKnownCardIds(updated);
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
        <h1>AI Flashcards Deck</h1>
        <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <AlertTriangle size={48} style={{ color: "var(--warning)", marginBottom: "16px" }} />
          <h2>No Active Material Selected</h2>
          <p style={{ margin: "12px 0 24px" }}>
            To generate study flashcards, please upload a file first or select a recently uploaded document.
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

  const currentCard = flashcards[currentIndex];
  const isCurrentCardKnown = currentCard ? knownCardIds.has(currentCard.id) : false;

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <div>
          <h1>Interactive Flashcards</h1>
          <p style={{ margin: 0 }}>
            Studying: <strong style={{ color: "var(--primary)" }}>{activeFilename}</strong>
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

      {flashcards.length === 0 && !loading && (
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <Layers size={48} style={{ color: "var(--primary)", marginBottom: "16px" }} />
          <h3>Generate AI Flashcards</h3>
          <p style={{ margin: "12px auto 24px", maxWidth: "450px" }}>
            We'll convert the text content of your document into a deck of high-yield study flashcards with quick answers.
          </p>
          <button className="btn btn-primary btn-lg" onClick={handleGenerate}>
            Generate 10 Flashcards
          </button>
        </div>
      )}

      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", alignItems: "center", padding: "40px" }}>
          <div className="card" style={{ width: "100%", maxWidth: "550px", height: "320px", border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "30px" }}>
              <div className="skeleton" style={{ width: "80px", height: "20px" }}></div>
              <div className="skeleton" style={{ width: "60px", height: "20px" }}></div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "center", marginTop: "40px" }}>
              <div className="skeleton skeleton-title" style={{ width: "80%" }}></div>
              <div className="skeleton skeleton-text" style={{ width: "50%" }}></div>
            </div>
          </div>
          <div className="spinner"></div>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: 0 }}>
            AI is creating your active study deck. Please wait...
          </p>
        </div>
      )}

      {flashcards.length > 0 && !loading && (
        <div className="flashcards-container">
          {/* Card Info and Mastery Progress */}
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "14px", color: "var(--text-muted)" }}>
            <span>
              Card {currentIndex + 1} of {flashcards.length}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Sparkles size={14} style={{ color: "var(--primary)" }} />
              <span>Mastery: {knownCardIds.size} / {flashcards.length} learned</span>
            </div>
          </div>

          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
            ></div>
          </div>

          {/* Interactive Card */}
          <div className="flashcard-perspective" onClick={toggleFlip}>
            <div className={`flashcard ${isFlipped ? "flipped" : ""}`}>
              {/* Front Face */}
              <div className="flashcard-face flashcard-front">
                <div className="flashcard-badge-row">
                  <span className="badge badge-topic">Topic Note</span>
                  <span className={`badge badge-difficulty`} style={{
                    color: currentCard.difficulty === "Easy" ? "var(--success)" : currentCard.difficulty === "Medium" ? "var(--warning)" : "var(--danger)"
                  }}>
                    {currentCard.difficulty}
                  </span>
                </div>
                <div className="flashcard-content">
                  {currentCard.question}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <button 
                    className={`btn ${isCurrentCardKnown ? "btn-success" : "btn-secondary"}`}
                    onClick={(e) => toggleKnownStatus(e, currentCard.id)}
                    style={{ padding: "6px 12px", fontSize: "12px" }}
                  >
                    <Check size={12} />
                    <span>{isCurrentCardKnown ? "Mastered" : "Mark as Learned"}</span>
                  </button>
                  <span className="flashcard-hint">Click to reveal answer</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="flashcard-face flashcard-back">
                <div className="flashcard-badge-row">
                  <span className="badge badge-topic" style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-muted)" }}>Answer</span>
                </div>
                <div className="flashcard-content" style={{ fontSize: "16px", color: "var(--text-main)" }}>
                  {currentCard.answer}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="flashcard-hint" style={{ color: "var(--primary)" }}>Correct Answer</span>
                  <span className="flashcard-hint">Click to flip back</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flashcard-controls">
            <button 
              className="btn btn-secondary" 
              onClick={handlePrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={18} />
              <span>Back</span>
            </button>
            
            <button 
              className="btn btn-secondary" 
              onClick={handleShuffle}
              title="Shuffle Deck"
            >
              <Shuffle size={16} />
              <span>Shuffle</span>
            </button>

            <button 
              className="btn btn-secondary" 
              onClick={handleRestart}
              title="Restart Deck"
            >
              <RotateCcw size={16} />
              <span>Restart</span>
            </button>

            <button 
              className="btn btn-primary" 
              onClick={handleNext}
              disabled={currentIndex === flashcards.length - 1}
            >
              <span>Next</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Flashcards;
