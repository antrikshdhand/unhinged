import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import fakeProfiles from "../assets/fakeProfiles.json";
import "../styles/home.css";

export default function GuestDemo() {
  const [index, setIndex] = useState(0);
  const [profile, setProfile] = useState(fakeProfiles[0]);
  const navigate = useNavigate();

  useEffect(() => {
    setProfile(fakeProfiles[index]);
  }, [index]);

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % fakeProfiles.length);
  };

  const handleAction = () => {
    navigate("/register");  
  };

  const mainPhoto = profile.photos.find((p) => p.slot === 1);

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-right">
          <button className="logout-btn" onClick={handleNext}>
            Next Profile
          </button>
        </div>
      </header>

      <main className="home-main card">
        <section className="left-section">
          <div className="display-photo">
            {mainPhoto ? (
              <img
                src={mainPhoto.url}
                alt="Profile"
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 16 }}
              />
            ) : (
              <div className="photo-placeholder">Profile Photo</div>
            )}
          </div>

          <div className="user-info">
            <h2>
              {profile.first_name} {profile.last_name}, {profile.age}
            </h2>
            <p>
              <strong>University:</strong> {profile.university}
            </p>
            <p>
              <strong>Ethnicity:</strong> {profile.ethnicity}
            </p>
            <p>
              <strong>Sexuality:</strong> {profile.sexuality}
            </p>
          </div>

          <div className="action-buttons">
            <button className="connect-btn" onClick={handleAction}>Connect</button>
            <button className="logout-btn" onClick={handleAction}>Reject</button>
            <button className="report-btn" onClick={handleAction}>Report</button>
          </div>
        </section>

        <section className="right-section">
          <div className="photos-section">
            <h3>Photos</h3>
            <div className="photos-grid">
              {profile.photos
                .filter((p) => p.slot !== 1)
                .map((p) => (
                  <div key={p.id} className="photo-slot">
                    <img
                      src={p.url}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 10 }}
                    />
                  </div>
                ))}
            </div>
          </div>

          <div className="prompts-section">
            <h3>Prompts</h3>
            {profile.prompts.map((p) => (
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
