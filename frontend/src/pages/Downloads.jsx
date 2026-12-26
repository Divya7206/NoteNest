

import { useEffect, useState } from "react";
import axios from "axios";
import "./Downloads.css";

function Downloads() {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDownloads = async () => {
      const token = localStorage.getItem("token");

      try {
        const response = await axios.get(
          "http://127.0.0.1:5000/api/downloads",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setDownloads(response.data.downloads || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load download history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDownloads();
  }, []);

  const downloadAgain = async (note) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `http://127.0.0.1:5000/api/notes/download/${note.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = `${note.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Unable to download PDF.");
    }
  };

  return (
    <div className="downloads-container">
      <h1>My Downloads 📥</h1>
      <p>Access all your downloaded study materials.</p>

      {loading ? (
        <p>Loading download history...</p>
      ) : error ? (
        <p>{error}</p>
      ) : downloads.length === 0 ? (
        <p>You haven't downloaded any notes yet.</p>
      ) : (
        <div className="downloads-list">
          {downloads.map((item) => (
            <div className="download-card" key={item.id}>
              <div>
                <h3>📄 {item.note.title}</h3>
                <p>Subject: {item.note.subject}</p>
                <p>
                  Downloaded:{" "}
                  {new Date(item.downloaded_at).toLocaleString()}
                </p>
              </div>

              <button
                onClick={() => downloadAgain(item.note)}
              >
                Download Again
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Downloads;

