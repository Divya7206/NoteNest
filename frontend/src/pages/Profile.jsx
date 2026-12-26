
import { useEffect, useState } from "react";
import axios from "axios";

function Profile() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "{}")
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      try {
        const response = await axios.get(
          "http://localhost:5000/api/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const profile = response.data.user || response.data;
        setUser(profile);
      } catch (error) {
        setMessage("Unable to load profile. Please login again.");
      }
    };

    fetchProfile();
  }, []);

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h1>👤 My Profile</h1>
      <h2>{user.name || "Student"}</h2>
      <p>Email: {user.email || "Not available"}</p>
      {message && <p>{message}</p>}
    </div>
  );
}

export default Profile;
