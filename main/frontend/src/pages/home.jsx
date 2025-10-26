import { useState, useEffect } from "react";
import "../styles/home.css";
import { useNavigate } from "react-router-dom";
import { me, getLookups, getPhotos, getPromptResponses, getNextProfile } from "../lib/profileApi";
import { chatsApi } from "../lib/chatsApi";

export default function HomePage() {
  const [lookups, setLookups] = useState({});
  const [viewer, setViewer] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [prompts, setPrompts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loggedUserId, setLoggedUserId] = useState(null);
  const [hasActed, setHasActed] = useState(false);

  const [reportedUserId, setReportedUserId] = useState(null);

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/"); 
  };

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
        const [lookupRes, meRes, photoRes, promptRes] = await Promise.all([
          getLookups(),
          me(),
          getPhotos(),
          getPromptResponses(),
        ]);
        setLookups(lookupRes.data);
        setViewer(meRes.data);
        setPhotos(photoRes.data || []);
        setPrompts(promptRes.data || []);
        setLoggedUserId(meRes.data.id);
      } catch (e) {
        console.error("init load error:", e.response?.data || e.message);
      }
    })();
  }, []);

  const loadNextProfile = async (bypass = false) => {
    const viewingOther = viewer && viewer.id !== loggedUserId;

    
    if (viewingOther && !bypass && !hasActed && reportedUserId !== viewer?.id) {
      alert("Please select Connect, Reject, or Report before viewing the next profile.");
      return;
    }

    try {
      const res = await getNextProfile(cursor);
      setCursor(res.data.cursor);
      setViewer(res.data.profile);
      setPhotos(res.data.photos || []);
      setPrompts(res.data.prompts || []);
      setHasActed(false);
      setReportedUserId(null); 
    } catch (e) {
      alert(e.response?.data?.detail || "No more profiles found.");
    }
  };

    const handleConnect = async () => {
        try {
          const chat = await chatsApi.createChat(viewer.id); 
          navigate(`/chats/${chat.id}`); 
        } catch (e) {
          console.error("Failed to create chat:", e);
          alert("Couldn't open chat with this user.");
        }
      };

  const handleReject = async () => {
    try {
      const res = await getNextProfile(cursor);
      setCursor(res.data.cursor);
      setViewer(res.data.profile);
      setPhotos(res.data.photos || []);
      setPrompts(res.data.prompts || []);
      setHasActed(false);
      setReportedUserId(null);
    } catch (e) {
      alert(e.response?.data?.detail || "No more profiles found.");
    }
  };

  const handleReport = async () => {
    const reason = prompt("Please enter a reason for reporting this user:");
    if (reason && reason.trim() !== "") {
      console.log(`User has been reported for: ${reason}`);
      alert("User has been reported. Thank you!");
      if (viewer?.id) setReportedUserId(viewer.id);
      setHasActed(true);
      loadNextProfile(true); 
    } else {
      alert("Report cancelled or reason was empty.");
    }
  };

  if (!viewer) return <p>Loading…</p>;

  const u = viewer.userdetails || {};
  const name = `${viewer.first_name || ""} ${viewer.last_name || ""}`.trim();
  const age = u.age || "—";
  const mainPhoto = photos.find((p) => p.slot === 1);
  const isOwnProfile = viewer.id === loggedUserId;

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
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 16 }}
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
              <strong>University:</strong> {u.university?.name || getLookupName("university", u.university)}
            </p>
            <p>
              <strong>Ethnicity:</strong> {u.ethnicity?.name || getLookupName("ethnicity", u.ethnicity)}
            </p>
            <p>
              <strong>Sexuality:</strong> {u.sexuality?.name || getLookupName("sexuality", u.sexuality)}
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
