import { useState, useEffect } from "react";
import "../styles/home.css";
import { useNavigate } from "react-router-dom";
import { 
  me, getLookups, getPhotos, getPromptResponses, getNextProfile,
  getReportReasons, reportUser
} from "../lib/profileApi";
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
  const [reportReasons, setReportReasons] = useState([]);
  const [selectedReason, setSelectedReason] = useState("");
  const [showReportModal, setShowReportModal] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [reportDescription, setReportDescription] = useState("");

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

  const handleReportClick = async () => {
    try {
      const { data } = await getReportReasons();
      console.log(data);
      setReportReasons(data || []);
      setShowReportModal(true);
    } catch (err) {
      console.error("Failed to fetch report reasons:", err);
      alert("Couldn't load report reasons.");
    }
  };

  const submitReport = async () => {
    if (!selectedReason) {
      alert("Please select a reason.");
      return;
    }
    if (!viewer?.id) return;

    setIsReporting(true);
    try {
      await reportUser(viewer.id, selectedReason, reportDescription); // pass description
      alert("User has been reported. Thank you!");
      setReportedUserId(viewer.id);
      setHasActed(true);
      setShowReportModal(false);
      setReportDescription(""); // reset after submission
      await loadNextProfile(true);
    } catch (e) {
      console.error("Report failed:", e);
      alert("Failed to submit report.");
    } finally {
      setIsReporting(false);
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
      {/* <header className="home-header">
        <div className="header-right">
          <button className="" onClick={() => loadNextProfile()}>
            Next Profile
          </button>
        </div>
      </header> */}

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
            <div className="action-buttons-container">
              <div className="action-buttons">
                <button className="connect-btn" disabled>
                  Connect
                </button>
                <button className="logout-btn" disabled>
                  Reject
                </button>
                <button className="report-btn" disabled>
                  Report
                </button>
              </div>

              {/* Next Profile button (only for own profile) */}
              <div className="next-profile-row">
                <button className="next-btn" onClick={() => loadNextProfile(true)}>
                  Next Profile
                </button>
              </div>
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
                onClick={handleReportClick}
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
      {showReportModal && (
        <div className="report-modal-overlay">
          <div className="report-modal">
            <h3>Report User</h3>
            <label htmlFor="reportReason">Select a reason:</label>
            <select
              id="reportReason"
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
            >
              <option value="">-- Choose a reason --</option>
              {reportReasons.map((reason) => (
                <option key={reason.id} value={reason.id}>
                  {reason.reason}
                </option>
              ))}
            </select>

            <label htmlFor="reportDescription" style={{ marginTop: "12px", display: "block" }}>
              Additional details (optional):
            </label>
            <textarea
              id="reportDescription"
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              placeholder="Add more context or details about why you're reporting this user..."
              rows={3}
              style={{
                width: "100%",
                marginTop: "6px",
                padding: "8px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                resize: "none",
                fontFamily: "inherit",
              }}
            />

            <div className="report-modal-actions">
              <button
                className="logout-btn"
                onClick={() => setShowReportModal(false)}
                disabled={isReporting}
              >
                Cancel
              </button>
              <button
                className="report-btn"
                onClick={submitReport}
                disabled={isReporting}
              >
                {isReporting ? "Reporting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}