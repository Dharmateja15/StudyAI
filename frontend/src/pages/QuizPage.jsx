import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, AlertTriangle, ArrowRight, Book, Check, X, Award, RotateCcw, AlertCircle } from "lucide-react";
import api from "../services/api";

function QuizPage({ activeMaterialId, activeFilename, onSelectMaterial, addToast }) {
  const [step, setStep] = useState(1); // 1: Setup, 2: Active Quiz, 3: Results
  const [quizType, setQuizType] = useState("MCQ");
  const [questionCount, setQuestionCount] = useState(10);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  // Results details
  const [results, setResults] = useState(null);
  const [savingProgress, setSavingProgress] = useState(false);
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

  // Reset quiz states if material changes
  useEffect(() => {
    setStep(1);
    setQuizQuestions([]);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setResults(null);
  }, [activeMaterialId]);

  const handleGenerateQuiz = async () => {
    if (!activeMaterialId) return;

    setLoading(true);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setResults(null);

    try {
      const response = await api.post("/generate-quiz", {
        material_id: activeMaterialId,
      });

      if (response.data && response.data.quiz) {
        setQuizQuestions(response.data.quiz);
        setStep(2);
        addToast(`Quiz generated! Good luck!`, "success");
      } else {
        addToast("Failed to generate quiz questions.", "error");
      }
    } catch (err) {
      console.error("Error generating quiz:", err);
      addToast("Failed to connect to AI engine.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (optionText) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: optionText,
    });
  };

  const handleSubmitQuiz = async () => {
    let score = 0;
    const incorrectQuestions = [];

    quizQuestions.forEach((q, index) => {
      const userAnswer = selectedAnswers[index];
      if (userAnswer === q.answer) {
        score++;
      } else {
        incorrectQuestions.push(q.question);
      }
    });

    const percentage = Math.round((score / quizQuestions.length) * 100);
    
    // Set local results
    const resultsObj = {
      score,
      total: quizQuestions.length,
      percentage,
      incorrectQuestions
    };
    setResults(resultsObj);
    setStep(3);
    addToast("Quiz completed!", "success");

    // Post progress to backend
    setSavingProgress(true);
    try {
      await api.post("/save-progress", {
        material_id: activeMaterialId,
        quiz_score: score,
        total_questions: quizQuestions.length,
        percentage: percentage,
        incorrect_questions: incorrectQuestions
      });
      addToast("Study progress saved!", "success");
    } catch (err) {
      console.error("Error saving progress:", err);
      addToast("Could not save progress to dashboard.", "warning");
    } finally {
      setSavingProgress(false);
    }
  };

  const handleRetakeQuiz = () => {
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setResults(null);
    setStep(2);
  };

  const handleConfigureNew = () => {
    setStep(1);
    setQuizQuestions([]);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setResults(null);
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
        <h1>AI Quiz Companion</h1>
        <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <AlertTriangle size={48} style={{ color: "var(--warning)", marginBottom: "16px" }} />
          <h2>No Active Material Selected</h2>
          <p style={{ margin: "12px 0 24px" }}>
            To generate an interactive quiz, please upload a file first or select a recently uploaded document.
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
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <div>
          <h1>AI Quiz Companion</h1>
          <p style={{ margin: 0 }}>
            Material: <strong style={{ color: "var(--primary)" }}>{activeFilename}</strong>
          </p>
        </div>
        
        {recentMaterials.length > 1 && step === 1 && (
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

      {/* STEP 1: SETUP */}
      {step === 1 && !loading && (
        <div className="card">
          <h2>Quiz Configuration</h2>
          <p>Configure the study test parameters. Our AI will pull definitions, facts, and concepts from the file.</p>
          
          <div className="form-group">
            <label className="form-label">Quiz Question Type</label>
            <select 
              className="form-input form-select"
              value={quizType}
              onChange={(e) => setQuizType(e.target.value)}
            >
              <option value="MCQ">Multiple Choice Questions (MCQs) - Supported</option>
              <option value="TF" disabled>True / False (Placeholder Only)</option>
              <option value="SA" disabled>Short Answer (Placeholder Only)</option>
            </select>
            <span style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
              * Multiple Choice is fully integrated with Groq LLM parsing.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Number of Questions</label>
            <select 
              className="form-input form-select"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
            >
              <option value={10}>10 Questions (Recommended)</option>
              <option value={5} disabled>5 Questions</option>
              <option value={15} disabled>15 Questions</option>
            </select>
          </div>

          <button 
            className="btn btn-primary btn-lg" 
            style={{ width: "100%", marginTop: "12px" }}
            onClick={handleGenerateQuiz}
          >
            Generate Study Quiz
          </button>
        </div>
      )}

      {/* LOADING SCREEN */}
      {loading && (
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div className="spinner" style={{ margin: "0 auto 20px" }}></div>
          <h3>Generating Quiz Questions...</h3>
          <p style={{ maxWidth: "450px", margin: "12px auto 0" }}>
            The AI engine is digesting the textbook materials and composing challenging multiple choice questions. This will take a few seconds.
          </p>
        </div>
      )}

      {/* STEP 2: ACTIVE QUIZ */}
      {step === 2 && quizQuestions.length > 0 && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "var(--text-muted)", marginBottom: "8px" }}>
            <span>Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
            <span>Answered: {Object.keys(selectedAnswers).length} / {quizQuestions.length}</span>
          </div>

          <div className="progress-bar-container" style={{ marginBottom: "24px" }}>
            <div 
              className="progress-bar-fill" 
              style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
            ></div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: "20px", fontSize: "18px", fontWeight: "500", lineHeight: "1.4" }}>
              {currentQuestionIndex + 1}. {quizQuestions[currentQuestionIndex].question}
            </h3>

            <div>
              {quizQuestions[currentQuestionIndex].options.map((option, idx) => {
                const isSelected = selectedAnswers[currentQuestionIndex] === option;
                return (
                  <div 
                    key={idx}
                    className={`quiz-option ${isSelected ? "selected" : ""}`}
                    onClick={() => handleOptionSelect(option)}
                  >
                    <input 
                      type="radio" 
                      name={`question-${currentQuestionIndex}`}
                      checked={isSelected}
                      onChange={() => {}} // handled by div click
                    />
                    <span className="quiz-option-text">{option}</span>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "24px" }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
              >
                Previous Question
              </button>

              {currentQuestionIndex < quizQuestions.length - 1 ? (
                <button 
                  className="btn btn-secondary"
                  onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                  disabled={!selectedAnswers[currentQuestionIndex]}
                >
                  Next Question
                </button>
              ) : (
                <button 
                  className="btn btn-primary"
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: RESULTS */}
      {step === 3 && results && (
        <div>
          <div className="card" style={{ textAlign: "center" }}>
            <Award size={48} style={{ color: "var(--primary)", marginBottom: "12px" }} />
            <h2>Quiz Results</h2>
            <p style={{ marginBottom: "24px" }}>Progress automatically synchronized with your Study Dashboard.</p>

            <div className="score-circle-container">
              <div 
                className="score-circle" 
                style={{ 
                  background: `conic-gradient(var(--primary) ${results.percentage}%, rgba(255,255,255,0.08) ${results.percentage}%)` 
                }}
              >
                <div className="score-circle-value">
                  {results.score} / {results.total}
                </div>
              </div>
              <h3 style={{ margin: 0 }}>{results.percentage}% Grade</h3>
            </div>

            <div style={{ padding: "16px", background: "rgba(0,0,0,0.15)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", display: "inline-block", maxWidth: "450px", margin: "0 auto 24px" }}>
              {results.percentage === 100 && <p style={{ color: "var(--success)", margin: 0 }}>🏆 Perfect Score! You have fully mastered this section.</p>}
              {results.percentage >= 70 && results.percentage < 100 && <p style={{ color: "var(--success)", margin: 0 }}>🎉 Excellent Job! Ready for exam evaluation.</p>}
              {results.percentage >= 50 && results.percentage < 70 && <p style={{ color: "var(--warning)", margin: 0 }}>👍 Good effort. Reread sections with red question markings.</p>}
              {results.percentage < 50 && <p style={{ color: "var(--danger)", margin: 0 }}>📚 Study revision is recommended. Try review sheets or summaries.</p>}
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: "16px" }}>
              <button className="btn btn-secondary" onClick={handleRetakeQuiz}>
                <RotateCcw size={16} /> Retake Quiz
              </button>
              <button className="btn btn-primary" onClick={handleConfigureNew}>
                Configure New Test
              </button>
            </div>
          </div>

          <h2 style={{ marginTop: "32px", marginBottom: "16px" }}>Question Breakdown</h2>
          
          {quizQuestions.map((q, index) => {
            const userAnswer = selectedAnswers[index];
            const isCorrect = userAnswer === q.answer;
            return (
              <div 
                key={index} 
                className="card" 
                style={{ 
                  borderColor: isCorrect ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)",
                  background: isCorrect ? "rgba(16, 185, 129, 0.02)" : "rgba(239, 68, 68, 0.02)"
                }}
              >
                <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <div style={{ 
                    background: isCorrect ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
                    color: isCorrect ? "var(--success)" : "var(--danger)",
                    borderRadius: "50%",
                    width: "24px",
                    height: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifycontent: "center",
                    flexShrink: 0,
                    fontSize: "12px",
                    fontWeight: "bold",
                    marginTop: "2px"
                  }}>
                    {isCorrect ? <Check size={14} style={{ margin: "auto" }} /> : <X size={14} style={{ margin: "auto" }} />}
                  </div>
                  
                  <div style={{ flex: 1, textAlign: "left" }}>
                    <h4 style={{ fontSize: "16px", marginBottom: "12px", color: "var(--text-main)" }}>
                      {index + 1}. {q.question}
                    </h4>
                    
                    <div style={{ fontSize: "14px" }}>
                      <div style={{ marginBottom: "6px" }}>
                        <span style={{ color: "var(--text-muted)" }}>Your Answer: </span>
                        <strong style={{ color: isCorrect ? "var(--success)" : "var(--danger)" }}>{userAnswer || "(No Answer)"}</strong>
                      </div>
                      {!isCorrect && (
                        <div>
                          <span style={{ color: "var(--text-muted)" }}>Correct Answer: </span>
                          <strong style={{ color: "var(--success)" }}>{q.answer}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default QuizPage;
