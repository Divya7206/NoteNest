
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentNotes = async () => {
      const token = localStorage.getItem("token");

      try {
        const response = await axios.get(
          "http://localhost:5000/api/notes",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setRecentNotes(
          (response.data.notes || []).slice(0, 3)
        );
      } catch (error) {
        console.error("Error loading recent notes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentNotes();
  }, []);

  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <div>
          <h1>Welcome to NoteNest! 👋</h1>
          <p>Your learning journey starts here.</p>
        </div>

        <div className="dashboard-user">
          👤 {user.name || "Student"}
        </div>
      </div>

      <div className="dashboard-stats">

        <div className="stat-card">
          <h2>📚</h2>
          <h3>Explore Notes</h3>
          <p>Discover study materials shared by students.</p>
          <button onClick={() => navigate("/explore")}>
            Explore Notes
          </button>
        </div>

        <div className="stat-card">
          <h2>📤</h2>
          <h3>Upload Notes</h3>
          <p>Share your notes with other students.</p>
          <button onClick={() => navigate("/upload")}>
            Upload Notes
          </button>
        </div>

        <div className="stat-card">
          <h2>⬇️</h2>
          <h3>My Downloads</h3>
          <p>Access your downloaded study materials.</p>
          <button onClick={() => navigate("/downloads")}>
            My Downloads
          </button>
        </div>

        <div className="stat-card">
          <h2>👤</h2>
          <h3>My Profile</h3>
          <p>View and manage your account.</p>
          <button onClick={() => navigate("/profile")}>
            My Profile
          </button>
        </div>

      </div>

      <div className="recent-notes">
        <h2>Recent Notes</h2>

        {loading ? (
          <p>Loading recent notes...</p>
        ) : recentNotes.length === 0 ? (
          <p>No notes uploaded yet.</p>
        ) : (
          <div className="recent-note-list">

            {recentNotes.map((note) => (
              <div className="recent-note-item" key={note.id}>

                <div className="recent-note-info">
                  <h3>📄 {note.title}</h3>
                  <span>{note.subject}</span>
                  <p>Uploaded by: {note.uploaded_by}</p>
                </div>

                <button
                  onClick={() => navigate("/explore")}
                >
                  View Notes
                </button>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default Dashboard;
