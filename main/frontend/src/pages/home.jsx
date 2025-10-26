import { useState, useEffect } from "react";
import "../styles/home.css";
import { useNavigate } from "react-router-dom";
import { me, getLookups, getPhotos, getPromptResponses, getNextProfile } from "../lib/profileApi";
import { chatsApi } from "../lib/chatsApi";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const [lookups, setLookups] = useState({});
  const [currentUser, setCurrentUser] = useState(null); // Logged-in user
  const [viewer, setViewer] = useState(null); // Currently viewed profile
  const [photos, setPhotos] = useState([]);
  const [prompts, setPrompts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasActed, setHasActed] = useState(false);
  const [reportedUserId, setReportedUserId] = useState(null);

  const navigate = useNavigate();
  const { handleLogout } = useAuth();

  const getLookupName = (field, idOrObj) => {
    if (!idOrObj) return "—";
    if (typeof idOrObj === "object" && idOrObj.name) return idOrObj.name;
    const list = lookups[field] || [];
    const match = list.find((o) => o.id === idOrObj);
    return match ? match.name : "—";
  };

  useEffect(() => {
    (async () => {
      try {
        // Step 1: Get user info first
        const { data } = await me();
        const user = data
        console.log(user);
        setCurrentUser(user);

        // Step 2: Load lookups, photos, prompts in parallel
        const [lookupRes, photoRes, promptRes] = await Promise.all([
          getLookups(),
          getPhotos(),
          getPromptResponses(),
        ]);

        setLookups(lookupRes.data);
        setViewer(user); // start by viewing own profile
        setPhotos(photoRes.data || []);
        setPrompts(promptRes.data || []);
      } catch (e) {
        console.error("Init load error:", e.response?.data || e.message);
      }
    })();
  }, []);

  const loadNextProfile = async (bypass = false) => {
    if (!currentUser) return;

    const viewingOther = viewer && viewer.id !== currentUser.id;

    if (viewingOther && !bypass && !hasActed && reportedUserId !== viewer?.id) {
      alert("Please select Connect, Reject, or Report before viewing the next profile.");
      return;
    }

    try {
      const { data } = await getNextProfile(cursor);

      if (!data || !data.profile) {
        alert("No more profiles found.");
        return;
      }

      setCursor(data.cursor || null);
      setViewer(data.profile);
      setPhotos(data.photos || []);
      setPrompts(data.prompts || []);
      setHasActed(false);
      setReportedUserId(null);
    } catch (e) {
      alert(e.response?.data?.detail || "No more profiles found.");
    }
  };

  const handleConnect = async () => {
    if (!viewer || !viewer.id) return;

    try {
      const chat = await chatsApi.createChat(viewer.id);
      navigate(`/chats/${chat.id}`);
    } catch (e) {
      console.error("Failed to create chat:", e);
      alert("Couldn't open chat with this user.");
    }
  };

  const handleReject = async () => {
    await loadNextProfile(true);
  };

  const handleReport = async () => {
    const reason = prompt("Please enter a reason for reporting this user:");
    if (reason && reason.trim() !== "") {
      console.log(`User has been reported for: ${reason}`);
      alert("User has been reported. Thank you!");
      if (viewer?.id) setReportedUserId(viewer.id);
      setHasActed(true);
      await loadNextProfile(true);
    } else {
      alert("Report cancelled or reason was empty.");
    }
  };

 if (!viewer) return <p>Loading…</p>;

  const u = viewer.userdetails || {};
  const name = `${viewer.first_name || ""} ${viewer.last_name || ""}`.trim();
  const age = u.age || "—";
  const mainPhoto = photos.find((p) => p.slot === 1);
  const isOwnProfile = viewer.id === currentUser?.id;
  const isCurrentReported = reportedUserId === viewer.id;

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-right">
          <button className="logout-btn" onClick={() => loadNextProfile()}>
            Next Profile
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="home-main card">
        <section className="left-section">
          <div className="display-photo">
            {mainPhoto ? (
              <img
                src={mainPhoto.url}
                alt=""
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 16,
                }}
              />
            ) : (
              <div className="photo-placeholder">Profile Photo</div>
            )}
          </div>

          <div className="user-info">
            <h2>
              {name}, {age}
            </h2>
            <p>
              <strong>University:</strong>{" "}
              {u.university?.name || getLookupName("university", u.university)}
            </p>
            <p>
              <strong>Ethnicity:</strong>{" "}
              {u.ethnicity?.name || getLookupName("ethnicity", u.ethnicity)}
            </p>
            <p>
              <strong>Sexuality:</strong>{" "}
              {u.sexuality?.name || getLookupName("sexuality", u.sexuality)}
            </p>
          </div>

          {isOwnProfile ? (
            <div className="action-buttons">
              <button className="connect-btn">Connect</button>
              <button className="logout-btn">Reject</button>
              <button className="report-btn">Report</button>
            </div>
          ) : (
            <div className="action-buttons">
              <button className="connect-btn" onClick={handleConnect}>
                Connect
              </button>
              <button className="logout-btn" onClick={handleReject}>
                Reject
              </button>
              <button
                className="report-btn"
                onClick={handleReport}
                disabled={isCurrentReported}
              >
                {isCurrentReported ? "Reported" : "Report"}
              </button>
            </div>
          )}
        </section>

        <section className="right-section">
          <div className="photos-section">
            <h3>Photos</h3>
            <div className="photos-grid">
              {photos
                .filter((p) => p.slot !== 1)
                .map((p) => (
                  <div key={p.id} className="photo-slot">
                    <img
                      src={p.url}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: 10,
                      }}
                    />
                  </div>
                ))}
            </div>
          </div>

          <div className="prompts-section">
            <h3>Prompts</h3>
            {prompts.map((p) => (
              <div key={p.id} className="prompt-card">
                <p className="prompt-question">{p.prompt_question}</p>
                <p className="prompt-answer">{p.response_text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}