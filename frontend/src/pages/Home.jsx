import { useNavigate } from "react-router-dom";
import { 
  UploadCloud, 
  FileText, 
  Layers, 
  HelpCircle, 
  Calendar, 
  LayoutDashboard, 
  ArrowRight,
  BookOpen
} from "lucide-react";

function Home() {
  const navigate = useNavigate();

  const features = [
    {
      title: "Upload Material",
      desc: "Drag & drop textbooks, summaries, syllabus guidelines, and lecture notes in PDF, DOCX, or TXT formats.",
      path: "/upload",
      icon: UploadCloud,
      color: "var(--primary)"
    },
    {
      title: "AI Summary",
      desc: "Instantly condense complex textbooks and chapters into structured high-yield outlines and key highlights.",
      path: "/summary",
      icon: FileText,
      color: "#60a5fa"
    },
    {
      title: "Flashcards",
      desc: "Practice with custom interactive 3D flip cards generated from your notes to reinforce definitions and active recall.",
      path: "/flashcards",
      icon: Layers,
      color: "#a78bfa"
    },
    {
      title: "Quiz Generator",
      desc: "Challenge yourself with custom multiple-choice question tests generated directly from your uploaded materials.",
      path: "/quiz",
      icon: HelpCircle,
      color: "#f59e0b"
    },
    {
      title: "Study Schedule",
      desc: "Generate priority checklists and personalized weekly revision courses mapped to document subjects (Coming Soon).",
      path: "/schedule",
      icon: Calendar,
      color: "#10b981"
    },
    {
      title: "Analytics Dashboard",
      desc: "Track completed quizzes, performance charts, mastery metrics, and identify study areas requiring review.",
      path: "/dashboard",
      icon: LayoutDashboard,
      color: "#ec4899"
    }
  ];

  return (
    <div>
      <div className="hero">
        <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", padding: "8px 16px", borderRadius: "30px", background: "rgba(124, 92, 255, 0.1)", color: "var(--primary)", border: "1px solid rgba(124, 92, 255, 0.2)", fontSize: "14px", fontWeight: "600", marginBottom: "24px" }}>
          <BookOpen size={16} />
          <span>Your AI-Powered Classroom</span>
        </div>
        
        <h1>
          Study <span className="gradient-text">Smarter</span>,<br />
          Not Harder
        </h1>
        
        <p className="hero-subtitle">
          StudyAI is a smart study companion that digests your reading materials, creates key summaries, designs flashcards, and checks your comprehension with custom quizzes.
        </p>
        
        <button className="btn btn-primary btn-lg" onClick={() => navigate("/upload")}>
          Get Started <ArrowRight size={20} />
        </button>
      </div>

      <div style={{ marginTop: "40px" }}>
        <h2 style={{ textAlign: "center", marginBottom: "32px", fontSize: "22px" }}>Platform Capabilities</h2>
        
        <div className="grid-cols-3 feature-grid">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div 
                key={feat.title}
                className="card card-hover feature-card"
                onClick={() => navigate(feat.path)}
              >
                <div className="feature-icon" style={{ backgroundColor: `rgba(124, 92, 255, 0.08)`, color: feat.color }}>
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: "18px", margin: "8px 0 4px" }}>{feat.title}</h3>
                <p style={{ fontSize: "14px", margin: 0, lineHeight: "1.5" }}>{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Home;
