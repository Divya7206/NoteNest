
import { useState } from "react";
import axios from "axios";
import "./UploadNotes.css";

function UploadNotes() {
  const [form, setForm] = useState({
    title: "",
    subject: "",
    description: ""
  });

  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  function handleFileChange(e) {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" ||
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a valid PDF file.");
      setFile(null);
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 16 * 1024 * 1024) {
      setMessage("File size must be less than 16 MB.");
      setFile(null);
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a PDF file.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login before uploading notes.");
      return;
    }

    const formData = new FormData();

    formData.append("title", form.title);
    formData.append("subject", form.subject);
    formData.append("description", form.description);
    formData.append("file", file);

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(
        "http://localhost:5000/api/notes/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(response.data.message);

      setForm({
        title: "",
        subject: "",
        description: ""
      });

      setFile(null);

      e.target.reset();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Note upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="upload-container">

      <form
        className="upload-card"
        onSubmit={handleSubmit}
      >

        <h1>📚 Upload Your Notes</h1>

        <p>Share your knowledge with other students.</p>

        <label>Note Title</label>

        <input
          type="text"
          name="title"
          placeholder="Enter note title"
          value={form.title}
          onChange={handleChange}
          maxLength="150"
          required
        />

        <label>Subject</label>

        <input
          type="text"
          name="subject"
          placeholder="Enter subject name"
          value={form.subject}
          onChange={handleChange}
          maxLength="100"
          required
        />

        <label>Description</label>

        <textarea
          name="description"
          placeholder="Write a short description..."
          value={form.description}
          onChange={handleChange}
          rows="4"
        />

        <label>Select PDF File</label>

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          required
        />

        {file && (
          <p className="selected-file">
            Selected: {file.name}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Upload Notes"}
        </button>

        {message && (
          <p className="upload-message">
            {message}
          </p>
        )}

      </form>

    </div>
  );
}

export default UploadNotes;
