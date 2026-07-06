import { useState, useEffect } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import Summary from "./pages/Summary";
import Flashcards from "./pages/Flashcards";
import QuizPage from "./pages/QuizPage";
import Schedule from "./pages/Schedule";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const [activeMaterialId, setActiveMaterialId] = useState("");
  const [activeFilename, setActiveFilename] = useState("");
  const [toasts, setToasts] = useState([]);

  // Load active material from localStorage on start
  useEffect(() => {
    const savedId = localStorage.getItem("activeMaterialId");
    const savedName = localStorage.getItem("activeFilename");
    if (savedId) {
      setActiveMaterialId(savedId);
    }
    if (savedName) {
      setActiveFilename(savedName);
    }
  }, []);

  const changeActiveMaterial = (id, filename) => {
    setActiveMaterialId(id);
    setActiveFilename(filename);
    if (id) {
      localStorage.setItem("activeMaterialId", id);
      localStorage.setItem("activeFilename", filename);
    } else {
      localStorage.removeItem("activeMaterialId");
      localStorage.removeItem("activeFilename");
    }
  };

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  return (
    <AuthProvider>
      <HashRouter>
        <Layout activeFilename={activeFilename}>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login addToast={addToast} />} />
            <Route path="/register" element={<Register addToast={addToast} />} />

            {/* Protected Routes */}
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/upload" 
              element={
                <ProtectedRoute>
                  <Upload 
                    activeMaterialId={activeMaterialId}
                    activeFilename={activeFilename}
                    onUploadSuccess={changeActiveMaterial}
                    addToast={addToast}
                  />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/summary" 
              element={
                <ProtectedRoute>
                  <Summary 
                    activeMaterialId={activeMaterialId}
                    activeFilename={activeFilename}
                    onSelectMaterial={changeActiveMaterial}
                    addToast={addToast}
                  />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/flashcards" 
              element={
                <ProtectedRoute>
                  <Flashcards 
                    activeMaterialId={activeMaterialId}
                    activeFilename={activeFilename}
                    onSelectMaterial={changeActiveMaterial}
                    addToast={addToast}
                  />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/quiz" 
              element={
                <ProtectedRoute>
                  <QuizPage 
                    activeMaterialId={activeMaterialId}
                    activeFilename={activeFilename}
                    onSelectMaterial={changeActiveMaterial}
                    addToast={addToast}
                  />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/schedule" 
              element={
                <ProtectedRoute>
                  <Schedule />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard 
                    onSelectMaterial={changeActiveMaterial}
                    addToast={addToast}
                  />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>

        {/* Toast Notifications */}
        <div className="toast-container">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast toast-${toast.type}`}>
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      </HashRouter>
    </AuthProvider>
  );
}

export default App;