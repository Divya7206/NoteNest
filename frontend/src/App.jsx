
import ExploreNotes from "./pages/ExploreNotes.jsx";
import UploadNotes from "./pages/UploadNotes.jsx";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Profile from "./pages/Profile.jsx";
import Downloads from "./pages/Downloads.jsx";

import Navbar from "./components/Navbar.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import "./App.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">YOUR STUDY SPACE, REIMAGINED</span>

          <h1>
            Welcome to <span>NoteNest</span> 📚
          </h1>

          <h2>Share Knowledge. Learn Together.</h2>

          <p>
            Discover, share, and explore study materials with students.
            Make learning easier through a community that grows together.
          </p>

          <div className="hero-buttons">
            <button
              className="hero-button primary-button"
              onClick={() => navigate("/explore")}
            >
              Explore Notes →
            </button>

            <button
              className="hero-button secondary-button"
              onClick={() => navigate("/upload")}
            >
              Upload Notes
            </button>
          </div>

          <div className="hero-note">
            <span>📖</span> Learn together. Grow together.
          </div>
        </div>

        <div className="hero-visual">
          <div className="note-illustration">
            <div className="note-icon">📚</div>
            <h3>Your Knowledge Hub</h3>
            <p>Everything you need to learn, all in one place.</p>

            <div className="note-preview">
              <span>📄</span>
              <div>
                <strong>Study Materials</strong>
                <small>Learn at your own pace</small>
              </div>
            </div>

            <div className="note-preview">
              <span>✏️</span>
              <div>
                <strong>Share Your Notes</strong>
                <small>Help others learn better</small>
              </div>
            </div>

            <div className="note-preview">
              <span>🎓</span>
              <div>
                <strong>Grow Together</strong>
                <small>Knowledge has no limits</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section">
        <div className="section-heading">
          <span>WHY NOTENEST?</span>
          <h2>Learning is better together.</h2>
          <p>Everything you need to make your learning journey easier.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📤</div>
            <h3>Upload Notes</h3>
            <p>
              Share your study materials and help other students learn.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔍</div>
            <h3>Explore Notes</h3>
            <p>
              Discover useful notes and study resources shared by students.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📥</div>
            <h3>Download Easily</h3>
            <p>
              Access and download study materials whenever you need them.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="how-section">
        <div className="section-heading">
          <span>GET STARTED</span>
          <h2>How NoteNest works</h2>
          <p>Three simple steps to make learning easier.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Create an Account</h3>
            <p>Register and become part of the NoteNest community.</p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Share & Explore</h3>
            <p>Upload your notes or explore resources shared by others.</p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Learn Together</h3>
            <p>Download useful materials and make your learning better.</p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="cta-section">
        <h2>Ready to make learning easier?</h2>
        <p>Join NoteNest and start sharing knowledge today.</p>
        <button
          className="cta-button"
          onClick={() => navigate("/register")}
        >
          Get Started →
        </button>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <h2>NoteNest 📚</h2>
        <p>Share Knowledge. Learn Together.</p>
        <small>© 2026 NoteNest. Built for students, powered by knowledge.</small>
      </footer>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      
<Routes>
  <Route path="/" element={<Home />} />

  <Route path="/register" element={<Register />} />
  <Route path="/login" element={<Login />} />

  <Route path="/explore" element={<ExploreNotes />} />

  <Route
    path="/dashboard"
    element={
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    }
  />

  <Route
    path="/upload"
    element={
      <ProtectedRoute>
        <UploadNotes />
      </ProtectedRoute>
    }
  />

  <Route
    path="/profile"
    element={
      <ProtectedRoute>
        <Profile />
      </ProtectedRoute>
    }
  />

  <Route
    path="/downloads"
    element={
      <ProtectedRoute>
        <Downloads />
      </ProtectedRoute>
    }
  />
</Routes>

    </BrowserRouter>
  );
}

export default App;



