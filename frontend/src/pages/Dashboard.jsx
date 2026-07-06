import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  ArcElement, 
  Title, 
  Tooltip, 
  Legend 
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { 
  LayoutDashboard, 
  UploadCloud, 
  BookOpen, 
  HelpCircle, 
  Percent, 
  FileText, 
  Activity, 
  AlertTriangle,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import api from "../services/api";

// Register ChartJS elements
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard({ onSelectMaterial, addToast }) {
  const [stats, setStats] = useState(null);
  const [progressList, setProgressList] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    setLoading(true);
    try {
      // Parallel requests to dashboard status and progress lists
      const [dashRes, progRes] = await Promise.all([
        api.get("/dashboard"),
        api.get("/get-progress")
      ]);

      if (dashRes.data && dashRes.data.dashboard) {
        setStats(dashRes.data.dashboard);
      }
      
      if (progRes.data && progRes.data.progress) {
        setProgressList(progRes.data.progress);
      }
    } catch (error) {
      console.error("Dashboard data load error:", error);
      addToast("Failed to reload analytics.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleStudyMaterial = (id, filename) => {
    onSelectMaterial(id, filename);
    addToast(`Selected "${filename}" for study.`, "info");
  };

  if (loading) {
    return (
      <div style={{ padding: "40px 0" }}>
        <h1>Study Dashboard</h1>
        <div className="grid-cols-2" style={{ gap: "20px", marginBottom: "24px" }}>
          <div className="skeleton" style={{ height: "120px" }}></div>
          <div className="skeleton" style={{ height: "120px" }}></div>
        </div>
        <div className="card">
          <div className="skeleton skeleton-title" style={{ width: "30%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "100%" }}></div>
          <div className="skeleton skeleton-text" style={{ width: "80%" }}></div>
        </div>
      </div>
    );
  }

  const hasHistory = progressList && progressList.length > 0;

  // Compile Chart Data
  // 1. Line Chart: Quiz scores progression (%)
  const lineChartData = {
    labels: progressList.map((p, idx) => `Quiz ${idx + 1}`),
    datasets: [
      {
        label: "Performance Percentage",
        data: progressList.map((p) => p.progress?.percentage || 0),
        borderColor: "#7c5cff",
        backgroundColor: "rgba(124, 92, 255, 0.15)",
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "#7c5cff",
        pointBorderColor: "#fff",
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { min: 0, max: 100, grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8" } },
      x: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8" } }
    }
  };

  // 2. Bar Chart: Correct Answers vs Total Questions
  const barChartData = {
    labels: progressList.map((p) => p.filename.length > 15 ? p.filename.substring(0, 12) + "..." : p.filename),
    datasets: [
      {
        label: "Correct Answers",
        data: progressList.map((p) => p.progress?.quiz_score || 0),
        backgroundColor: "rgba(16, 185, 129, 0.75)",
        borderRadius: 4,
      },
      {
        label: "Total Questions",
        data: progressList.map((p) => p.progress?.total_questions || 10),
        backgroundColor: "rgba(255, 255, 255, 0.08)",
        borderRadius: 4,
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "#94a3b8" } }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8" } },
      x: { grid: { display: false }, ticks: { color: "#94a3b8" } }
    }
  };

  // 3. Doughnut Chart: Overall correct vs incorrect answer ratio
  let totalCorrect = 0;
  let totalIncorrect = 0;
  
  progressList.forEach((p) => {
    const score = p.progress?.quiz_score || 0;
    const total = p.progress?.total_questions || 10;
    totalCorrect += score;
    totalIncorrect += (total - score);
  });

  const doughnutChartData = {
    labels: ["Correct", "Incorrect"],
    datasets: [
      {
        data: [totalCorrect || 0, totalIncorrect || 0],
        backgroundColor: ["#10b981", "#ef4444"],
        borderColor: "#1e293b",
        borderWidth: 2,
      }
    ]
  };

  const doughnutChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "bottom", labels: { color: "#94a3b8" } }
    }
  };

  return (
    <div>
      <h1>Dashboard Overview</h1>
      
      {/* KPI Stats Grid */}
      <div className="grid-cols-3" style={{ marginBottom: "24px" }}>
        <div className="card card-hover" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div className="feature-icon" style={{ background: "rgba(124, 92, 255, 0.1)", color: "var(--primary)" }}>
            <BookOpen size={20} />
          </div>
          <div>
            <h4 style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: "500", marginBottom: "4px" }}>Documents Uploaded</h4>
            <h2 style={{ margin: 0, fontSize: "28px" }}>{stats?.materials_uploaded || 0}</h2>
          </div>
        </div>

        <div className="card card-hover" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div className="feature-icon" style={{ background: "rgba(16, 185, 129, 0.1)", color: "var(--success)" }}>
            <HelpCircle size={20} />
          </div>
          <div>
            <h4 style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: "500", marginBottom: "4px" }}>Quizzes Evaluated</h4>
            <h2 style={{ margin: 0, fontSize: "28px" }}>{stats?.quizzes_taken || 0}</h2>
          </div>
        </div>

        <div className="card card-hover" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div className="feature-icon" style={{ background: "rgba(245, 158, 11, 0.1)", color: "var(--warning)" }}>
            <Percent size={20} />
          </div>
          <div>
            <h4 style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: "500", marginBottom: "4px" }}>Average Grade</h4>
            <h2 style={{ margin: 0, fontSize: "28px" }}>{stats?.average_percentage || 0}%</h2>
          </div>
        </div>
      </div>

      {/* Analytics Visualizations */}
      {hasHistory ? (
        <div className="grid-cols-2">
          {/* Progress Timeline */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <TrendingUp size={18} style={{ color: "var(--primary)" }} />
              <h3 style={{ margin: 0, fontSize: "16px" }}>Quiz Scores Progression</h3>
            </div>
            <div style={{ height: "230px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </div>

          {/* Scores Breakdown */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <Activity size={18} style={{ color: "var(--success)" }} />
              <h3 style={{ margin: 0, fontSize: "16px" }}>Correct answers per Deck</h3>
            </div>
            <div style={{ height: "230px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bar data={barChartData} options={barChartOptions} />
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: "40px", textAlign: "center", marginBottom: "24px" }}>
          <AlertTriangle size={36} style={{ color: "var(--warning)", marginBottom: "12px" }} />
          <h3>No Study Analytics Available</h3>
          <p style={{ maxWidth: "500px", margin: "8px auto 20px" }}>
            Complete your first text quiz to start tracking performance metrics, answer percentages, and topic success curves.
          </p>
          <Link to="/upload" className="btn btn-primary">
            Upload and Quiz Now
          </Link>
        </div>
      )}

      {/* Detail Sections: Materials list, History, Weak Topics */}
      <div className="grid-cols-3" style={{ alignItems: "stretch" }}>
        
        {/* Recent Materials */}
        <div className="card" style={{ gridColumn: "span 2", display: "flex", flexDirection: "column" }}>
          <h3 style={{ fontSize: "17px", marginBottom: "16px" }}>Uploaded Documents</h3>
          <div style={{ flex: 1 }}>
            {stats?.recent_materials && stats.recent_materials.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Filename</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_materials.map((material) => (
                      <tr key={material.material_id}>
                        <td style={{ fontWeight: "500" }}>{material.filename}</td>
                        <td style={{ textAlign: "right" }}>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                            onClick={() => handleStudyMaterial(material.material_id, material.filename)}
                          >
                            Study File
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: "30px 0", textAlign: "center" }}>
                <p>No materials uploaded yet.</p>
                <Link to="/upload" className="btn btn-secondary" style={{ fontSize: "13px" }}>
                  Upload File
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Weak Topics Card (Placeholder) */}
        <div className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <h3 style={{ fontSize: "17px", marginBottom: "8px" }}>Weak Topic Analysis</h3>
            <span className="badge badge-topic" style={{ marginBottom: "16px" }}>Coming Soon</span>
            <p style={{ fontSize: "14px", lineHeight: "1.5" }}>
              Our upcoming revision compiler will evaluate your incorrect quiz selections to build a heat-map of topics requiring textbook review.
            </p>
          </div>
          
          {hasHistory ? (
            <div style={{ width: "100%", height: "130px", marginTop: "16px" }}>
              <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
            </div>
          ) : (
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", fontSize: "12px", color: "var(--text-muted)" }}>
              Requires at least one saved quiz.
            </div>
          )}
        </div>
      </div>

      {/* Quiz History table */}
      {hasHistory && (
        <div className="card" style={{ marginTop: "24px" }}>
          <h3 style={{ fontSize: "17px", marginBottom: "16px" }}>Recent Quiz Performance</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Study File</th>
                  <th>Questions</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th style={{ textAlign: "right" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {progressList.map((record, index) => (
                  <tr key={index}>
                    <td style={{ fontWeight: "500" }}>{record.filename}</td>
                    <td>{record.progress?.total_questions || 10}</td>
                    <td>{record.progress?.quiz_score || 0}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "60px", height: "6px", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ 
                            height: "100%", 
                            width: `${record.progress?.percentage}%`, 
                            backgroundColor: record.progress?.percentage >= 70 ? "var(--success)" : record.progress?.percentage >= 50 ? "var(--warning)" : "var(--danger)" 
                          }}></div>
                        </div>
                        <strong>{record.progress?.percentage}%</strong>
                      </div>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <span className={`badge`} style={{
                        backgroundColor: record.progress?.percentage >= 70 ? "rgba(16,185,129,0.15)" : record.progress?.percentage >= 50 ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                        color: record.progress?.percentage >= 70 ? "var(--success)" : record.progress?.percentage >= 50 ? "var(--warning)" : "var(--danger)"
                      }}>
                        {record.progress?.percentage >= 70 ? "Passed" : record.progress?.percentage >= 50 ? "Review" : "Retake"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;