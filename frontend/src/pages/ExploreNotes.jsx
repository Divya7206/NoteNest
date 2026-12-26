

import { useEffect, useState } from "react";
import axios from "axios";
import "./ExploreNotes.css";

function ExploreNotes() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Current logged-in user
  const currentUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  // Edit Modal States
  const [editNote, setEditNote] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    subject: "",
    description: "",
  });

  const [saving, setSaving] = useState(false);

  // Fetch all notes
  useEffect(() => {
    const fetchNotes = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("Please login to explore notes.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/notes",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setNotes(response.data.notes || []);
      } catch (error) {
        console.log("Fetch Notes Error:", error);

        setMessage(
          error.response?.data?.msg ||
          "Unable to load notes. Please login again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  // Search notes
  const filteredNotes = notes.filter((note) =>
    [
      note.title,
      note.subject,
      note.description,
      note.uploaded_by,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  // Download PDF
  const handleDownload = async (note) => {
    const token = localStorage.getItem("token");

    try {
      const response = await axios.get(
        `http://localhost:5000/api/notes/download/${note.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${note.title}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log("Download Error:", error);

      alert("Unable to download note. Please try again.");
    }
  };

  // Open Edit Note Modal
  const handleEdit = (note) => {
    setEditNote(note);

    setEditForm({
      title: note.title,
      subject: note.subject,
      description: note.description || "",
    });
  };

  // Save Updated Note
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editNote) return;

    if (
      !editForm.title.trim() ||
      !editForm.subject.trim()
    ) {
      alert("Title and subject are required!");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      setSaving(true);

      const response = await axios.put(
        `http://localhost:5000/api/notes/${editNote.id}`,
        {
          title: editForm.title.trim(),
          subject: editForm.subject.trim(),
          description: editForm.description.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      // Update the note immediately on the page
      setNotes((prevNotes) =>
        prevNotes.map((item) =>
          item.id === editNote.id
            ? response.data.note
            : item
        )
      );

      // Close the modal
      setEditNote(null);

      alert("Note updated successfully!");
    } catch (error) {
      console.log(
        "Edit Error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Unable to update note. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete uploaded note
  const handleDelete = async (note) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${note.title}"?`
    );

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    try {
      await axios.delete(
        `http://localhost:5000/api/notes/${note.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotes((prevNotes) =>
        prevNotes.filter((item) => item.id !== note.id)
      );

      alert("Note deleted successfully!");
    } catch (error) {
      console.log(
        "Delete Error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Unable to delete note. Please try again."
      );
    }
  };

  return (
    <div className="explore-container">

      <h1>📚 Explore Notes</h1>

      <p className="explore-subtitle">
        Discover and download notes shared by students.
      </p>

      {/* Search Input */}
      <input
        type="text"
        className="search-input"
        placeholder="Search by title, subject or description..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Notes Display */}
      {loading ? (
        <p>Loading notes...</p>
      ) : message ? (
        <p className="explore-message">{message}</p>
      ) : filteredNotes.length === 0 ? (
        <p className="explore-message">
          No notes found. Be the first to upload one!
        </p>
      ) : (
        <div className="notes-grid">

          {filteredNotes.map((note) => (
            <div className="note-card" key={note.id}>

              <div className="pdf-icon">📄</div>

              <h2>{note.title}</h2>

              <span className="note-subject">
                {note.subject}
              </span>

              <p>
                {note.description || "No description available."}
              </p>

              <div className="note-details">
                <span>👤 {note.uploaded_by}</span>

                <span>
                  {new Date(note.created_at).toLocaleDateString()}
                </span>
              </div>

              <div className="note-actions">

                {/* Download Button */}
                <button
                  className="download-button"
                  onClick={() => handleDownload(note)}
                >
                  ⬇ Download PDF
                </button>

                {/* Edit and Delete Buttons */}
                {Number(currentUser.id) === Number(note.user_id) && (
                  <>
                    <button
                      className="edit-button"
                      onClick={() => handleEdit(note)}
                    >
                      ✏️ Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => handleDelete(note)}
                    >
                      🗑 Delete
                    </button>
                  </>
                )}

              </div>
            </div>
          ))}

        </div>
      )}

      {/* Edit Note Modal */}
      {editNote && (
        <div className="edit-modal-overlay">

          <div className="edit-modal">

            <h2>✏️ Edit Note</h2>

            <p>Update your note details below.</p>

            <form onSubmit={handleUpdate}>

              {/* Note Title */}
              <label>Note Title</label>

              <input
                type="text"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    title: e.target.value,
                  })
                }
                maxLength={150}
                required
              />

              {/* Subject */}
              <label>Subject</label>

              <input
                type="text"
                value={editForm.subject}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    subject: e.target.value,
                  })
                }
                maxLength={100}
                required
              />

              {/* Description */}
              <label>Description</label>

              <textarea
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    description: e.target.value,
                  })
                }
                rows={4}
              />

              {/* Modal Buttons */}
              <div className="edit-modal-actions">

                <button
                  type="button"
                  className="cancel-edit-button"
                  onClick={() => setEditNote(null)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-edit-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default ExploreNotes;

