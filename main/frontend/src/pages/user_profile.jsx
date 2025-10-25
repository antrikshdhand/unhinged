import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/user_profile.css";
import {
  me,
  updateProfile,
  getLookups,
  getPrompts,
  getPromptResponses,
  savePromptResponse,
  getPhotos,
  uploadPhoto,
  deletePhoto
} from "../lib/authApi";

export default function UserProfile() {
  const [loading, setLoading] = useState(true);
  const [lookups, setLookups] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [prompts, setPrompts] = useState([]);
  const [responses, setResponses] = useState([]); 
  const navigate = useNavigate();

  //  STATE 
  const [basic, setBasic] = useState({
    displayName: "",
    dob: "",
    email: "",
    phone: "",
    height_cm: "",
    gender: "",
    sexuality: "",
    ethnicity: "",
    intentions: "",
    wam: "",
    degree_level: "",
    faculty: "",
    university: "",
    religion: "",
    drink: "",
    smoke: "",
    kids: "",
    international_student: "",
  });

  const [prefs, setPrefs] = useState({
    min_age: "",
    max_age: "",
    min_height: "",
    max_height: "",
    gender: "",
    ethnicity: "",
    intentions: "",
    wam: "",
    degree_level: "",
    faculty: "",
    university: "",
    religion: "",
    drink: "",
    smoke: "",
    kids: "",
    international_student: "",
  });

  //INIT 
  useEffect(() => {
    async function init() {
      try {
        const [lookupRes, meRes] = await Promise.all([getLookups(), me()]);
        setLookups(lookupRes.data);

        const user = meRes.data;
        const u = user.userdetails || {};
        const p = user.preferences || {};

        setBasic({
          displayName: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
          dob: user.dob || "",
          email: user.email || "",
          phone: user.phone || "",
          height_cm: u.height_cm || "",
          gender: u.gender || "",
          sexuality: u.sexuality || "",
          ethnicity: u.ethnicity || "",
          intentions: u.intentions || "",
          wam: u.wam || "",
          degree_level: u.degree_level || "",
          faculty: u.faculty || "",
          university: u.university || "",
          religion: u.religion || "",
          drink: u.drink ? "Yes" : (u.drink === false ? "No" : ""),
          smoke: u.smoke ? "Yes" : (u.smoke === false ? "No" : ""),
          kids: u.kids ? "Yes" : (u.kids === false ? "No" : ""),
          international_student: u.international_student ? "Yes" : (u.international_student === false ? "No" : ""),
        });

        setPrefs({
          min_age: p.min_age || "",
          max_age: p.max_age || "",
          min_height: p.min_height || "",
          max_height: p.max_height || "",
          gender: p.gender || "",
          ethnicity: p.ethnicity || "",
          intentions: p.intentions || "",
          wam: p.wam || "",
          degree_level: p.degree_level || "",
          faculty: p.faculty || "",
          university: p.university || "",
          religion: p.religion || "",
          drink: u.drink ? "Yes" : (u.drink === false ? "No" : ""),
          smoke: u.smoke ? "Yes" : (u.smoke === false ? "No" : ""),
          kids: u.kids ? "Yes" : (u.kids === false ? "No" : ""),
          international_student: u.international_student ? "Yes" : (u.international_student === false ? "No" : ""),
        });

        setLastUpdated(u.updated_at || p.updated_at || null);
      } catch (err) {
        console.error("❌ Load error:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // Load photos on mount
  useEffect(() => {
    async function loadPhotos() {
      try {
        const res = await getPhotos();
        setPhotos(res.data || []);
      } catch (err) {
        console.error("❌ Error loading photos:", err.response?.data || err.message);
      }
    }
    loadPhotos();
  }, []);

   const handlePhotoUpload = async (e, slot) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onloadend = async () => {
    const base64String = reader.result; // ✅ "data:image/jpeg;base64,/9j/4AAQSkZJRg..."

    const formData = {
      slot: slot,
      url: base64String, // ✅ TextField stores this string
    };

    try {
      const res = await uploadPhoto(formData);
      setPhotos((prev) => {
        const updated = prev.filter((p) => p.slot !== slot);
        return [...updated, res.data];
      });
    } catch (err) {
      console.error("❌ Upload failed:", err.response?.data || err.message);
      alert("Photo upload failed. Please try again.");
    }
  };

  reader.readAsDataURL(file); // ✅ converts file → Base64 string
};

  // Delet//e photo
  const handleDeletePhoto = async (photo_id) => {
    if (!window.confirm("Delete this photo?")) return;
    try {
      await deletePhoto(photo_id);
      setPhotos((prev) => prev.filter((p) => p.id !== photo_id));
    } catch (err) {
      console.error("❌ Delete failed:", err.response?.data || err.message);
    }
  };

  // PROMPTS 
  useEffect(() => {
    async function loadPrompts() {
      try {
        const [promptRes, promptRespRes] = await Promise.all([
          getPrompts(),
          getPromptResponses(),
        ]);
        setPrompts(promptRes.data || []);
        if (promptRespRes.data?.length > 0) {
          setResponses(
            promptRespRes.data.map((r) => ({
              slot: r.slot,
              prompt: r.prompt.id,
              prompt_question: r.prompt_question,
              response_text: r.response_text,
            }))
          );
        } else {
          
          setResponses([
            { slot: 1, prompt: "", response_text: "" },
            { slot: 2, prompt: "", response_text: "" },
            { slot: 3, prompt: "", response_text: "" },
            { slot: 4, prompt: "", response_text: "" },
            { slot: 5, prompt: "", response_text: "" },
          ]);
        }
      } catch (err) {
        console.error(
          "Could not load prompts:",
          err.response?.data || err.message
        );
      }
    }
    loadPrompts();
  }, []);

  //  HANDLERS 
  const handleBasicChange = (e) => {
    const { name, value } = e.target;
    setBasic((prev) => ({ ...prev, [name]: value }));
  };

  const handlePrefChange = (e) => {
    const { name, value } = e.target;
    setPrefs((prev) => ({ ...prev, [name]: value }));
  };

  const handleResponseChange = (slot, field, value) => {
  setResponses((prev) => {
    const updated = prev.map((r) =>
      r.slot === slot ? { ...r, [field]: value } : r
    );
    
    if (!updated.some((r) => r.slot === slot))
      updated.push({ slot, [field]: value });
    return updated;
  });
};

  const handleSave = async () => {
  //  VALIDATION 
  const errors = [];

  
  if (prefs.min_age && prefs.min_age < 18)
    errors.push("Minimum age must be 18 or higher.");
  if (prefs.max_age && prefs.max_age < prefs.min_age)
    errors.push("Max age cannot be less than min age.");
  if (basic.height_cm && basic.height_cm < 0)
    errors.push("Height cannot be negative.");
  if (prefs.min_height && prefs.min_height < 0)
    errors.push("Minimum height cannot be negative.");
  if (prefs.max_height && prefs.max_height < prefs.min_height)
    errors.push("Max height cannot be less than min height.");

  const requiredFields = [
    "displayName", "dob", "email", "phone", "height_cm",
    "gender", "sexuality", "ethnicity", "intentions",
    "wam", "degree_level", "faculty", "university", "religion",
    "drink", "smoke", "kids", "international_student"
  ];
  requiredFields.forEach((f) => {
    if (!basic[f] || basic[f].toString().trim() === "")
      errors.push(`Please fill out ${f.replace("_", " ")}.`);
  });

  if (photos.length < 6)
    errors.push("Please upload at least 6 photos including a profile photo (slot 1).");
  if (!photos.find((p) => p.slot === 1))
    errors.push("Profile photo (slot 1) is required.");

  const answeredPrompts = responses.filter(
  (r) =>
    (r.prompt || r.prompt_question) && 
    r.response_text && 
    r.response_text.trim().length > 0
);
  if (answeredPrompts.length < 3)
    errors.push("Please answer at least 3 prompts.");

  
  if (errors.length > 0) {
    alert("⚠️ Please fix the following issues:\n\n" + errors.join("\n"));
    return; 
  }

  // SAVE 
  const [first_name, ...last] = basic.displayName.split(" ");
  const payload = {
    first_name: first_name || "",
    last_name: last.join(" ") || "",
    dob: basic.dob,
    email: basic.email,
    phone: basic.phone,
    userdetails: {
      height_cm: parseInt(basic.height_cm) || null,
      gender: basic.gender || null,
      sexuality: basic.sexuality || null,
      ethnicity: basic.ethnicity || null,
      intentions: basic.intentions || null,
      wam: basic.wam || null,
      degree_level: basic.degree_level || null,
      faculty: basic.faculty || null,
      university: basic.university || null,
      religion: basic.religion || null,
      drink: basic.drink === "Yes",
      smoke: basic.smoke === "Yes",
      kids: basic.kids === "Yes",
      international_student: basic.international_student === "Yes",
    },
    preferences: {
      min_age: parseInt(prefs.min_age) || null,
      max_age: parseInt(prefs.max_age) || null,
      min_height: parseInt(prefs.min_height) || null,
      max_height: parseInt(prefs.max_height) || null,
      gender: prefs.gender || null,
      ethnicity: prefs.ethnicity || null,
      intentions: prefs.intentions || null,
      wam: prefs.wam || null,
      degree_level: prefs.degree_level || null,
      faculty: prefs.faculty || null,
      university: prefs.university || null,
      religion: prefs.religion || null,
      drink: prefs.drink === "Yes",
      smoke: prefs.smoke === "Yes",
      kids: prefs.kids === "Yes",
      international_student: prefs.international_student === "Yes",
    },
  };

  try {
    await updateProfile(payload);
    console.log("✅ Profile saved successfully");

    for (const r of responses) {
      const promptValue = r.prompt || r.prompt_question;
      if (promptValue && r.response_text.trim()) {
        try {
          await savePromptResponse({
            prompt: promptValue,
            response_text: r.response_text,
            slot: r.slot,
          });
        } catch (e) {
          console.warn(`⚠️ Skipped saving prompt ${r.slot}:`, e.response?.data || e.message);
        }
      }
    }

    alert("✅ Profile and prompts saved successfully!");
    setLastUpdated(new Date().toLocaleString());

    setTimeout(() => navigate("/home"), 500);
  } catch (err) {
    console.error("❌ Error saving:", err.response?.data || err.message);
    alert("Failed to save profile or prompts. Check console for details.");
  }
};

  const renderSelect = (field, label, value, onChange) =>
    lookups[field] && (
      <select name={field} value={value} onChange={onChange}>
        <option value="">{`Select ${label}`}</option>
        {lookups[field].map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
    );

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="profile-page">
      <h1 className="profile-title">Your Profile</h1>

      <div className="profile-top-box">
        {/* --- BASIC DETAILS --- */}
        <div className="profile-section">
          <h2>Basic Details</h2>
          <div className="profile-inputs">
            <input name="displayName" value={basic.displayName} onChange={handleBasicChange} placeholder="Display Name" />
            <input type="date" name="dob" value={basic.dob} onChange={handleBasicChange} />
            <input type="email" name="email" value={basic.email} onChange={handleBasicChange} placeholder="Email" />
            <input type="tel" name="phone" value={basic.phone} onChange={handleBasicChange} placeholder="Phone" />
            <input type="number" name="height_cm" value={basic.height_cm} onChange={handleBasicChange} placeholder="Height (cm)" />

            {renderSelect("gender", "Gender", basic.gender, handleBasicChange)}
            {renderSelect("sexuality", "Sexuality", basic.sexuality, handleBasicChange)}
            {renderSelect("ethnicity", "Ethnicity", basic.ethnicity, handleBasicChange)}
            {renderSelect("intentions", "Intentions", basic.intentions, handleBasicChange)}
            {renderSelect("wam", "WAM", basic.wam, handleBasicChange)}
            {renderSelect("degree_level", "Degree Level", basic.degree_level, handleBasicChange)}
            {renderSelect("faculty", "Faculty", basic.faculty, handleBasicChange)}
            {renderSelect("university", "University", basic.university, handleBasicChange)}
            {renderSelect("religion", "Religion", basic.religion, handleBasicChange)}

            <select name="drink" value={basic.drink} onChange={handleBasicChange}>
              <option value="">Do you Drink?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <select name="smoke" value={basic.smoke} onChange={handleBasicChange}>
              <option value="">Do you Smoke?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <select name="kids" value={basic.kids} onChange={handleBasicChange}>
              <option value="">Do you have Kids?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <select name="international_student" value={basic.international_student} onChange={handleBasicChange}>
              <option value="">Are you an International Student?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        {/* --- PREFERENCES --- */}
        <div className="profile-section">
          <h2>Preferences</h2>
          <div className="profile-inputs">
            <input type="number" name="min_age" value={prefs.min_age} onChange={handlePrefChange} placeholder="Min Age" />
            <input type="number" name="max_age" value={prefs.max_age} onChange={handlePrefChange} placeholder="Max Age" />
            <input type="number" name="min_height" value={prefs.min_height} onChange={handlePrefChange} placeholder="Min Height (cm)" />
            <input type="number" name="max_height" value={prefs.max_height} onChange={handlePrefChange} placeholder="Max Height (cm)" />

            {renderSelect("gender", "Preferred Gender", prefs.gender, handlePrefChange)}
            {renderSelect("ethnicity", "Preferred Ethnicity", prefs.ethnicity, handlePrefChange)}
            {renderSelect("intentions", "Preferred Intentions", prefs.intentions, handlePrefChange)}
            {renderSelect("wam", "Preferred WAM", prefs.wam, handlePrefChange)}
            {renderSelect("degree_level", "Preferred Degree Level", prefs.degree_level, handlePrefChange)}
            {renderSelect("faculty", "Preferred Faculty", prefs.faculty, handlePrefChange)}
            {renderSelect("university", "Preferred University", prefs.university, handlePrefChange)}
            {renderSelect("religion", "Preferred Religion", prefs.religion, handlePrefChange)}

            <select name="drink" value={prefs.drink} onChange={handlePrefChange}>
              <option value="">Do you Drink?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <select name="smoke" value={prefs.smoke} onChange={handlePrefChange}>
              <option value="">Do you Smoke?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <select name="kids" value={prefs.kids} onChange={handlePrefChange}>
              <option value="">Do you have Kids?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <select name="international_student" value={prefs.international_student} onChange={handlePrefChange}>
              <option value="">Are you an International Student?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>
      </div>
      <div className="profile-photos-box">
        <h2>Upload Photos</h2>
        <div className="photos-grid">
          {Array.from({ length: 6 }).map((_, idx) => {
            const slot = idx + 1;
            const photo = photos.find((p) => p.slot === slot);
            return (
              <div key={slot} className="photo-slot">
                {photo ? (
                  <>
                    <img
                      src={photo.url}
                      alt={`Photo ${slot}`}
                      className="photo-thumb"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "12px",
                        display: "block",
                      }}
                    />
                    <button
                      className="delete-btn"
                      onClick={() => handleDeletePhoto(photo.id)}
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  <label className="upload-label">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, slot)}
                      style={{ display: "none" }}
                    />
                    + Add {slot === 1 ? "Profile Photo" : "Photo"}
                  </label>
                )}
              </div>
            );
          })}
        </div>
        <p className="photo-instructions">
          Must upload 6 photos.
        </p>
      </div>


      <div className="profile-section">
        <h2>Prompts</h2>

        {[
          {
            category: "Student Life",
            slot: 1,
            questions: [
              "The best study snack is…",
              "All-nighter fuel: coffee, tea, or energy drink?",
              "My secret campus hack is…",
              "The course I complain about the most is…",
              "I’ll share my notes if you share your…",
            ],
          },
          {
            category: "Social & Fun",
            slot: 2,
            questions: [
              "The last campus event I went to was…",
              "My ideal Friday night is…",
              "The club/society I’d recruit you into is…",
              "I’m undefeated at…",
              "Spontaneous karaoke pick: ____",
            ],
          },
          {
            category: "Personality & Quirks",
            slot: 3,
            questions: [
              "The hill I will die on is…",
              "Most people don’t know that I…",
              "My love language is…",
              "A weird flex but…",
              "If you laugh at this, we’ll get along: ____",
            ],
          },
          {
            category: "Dating & Connection",
            slot: 4,
            questions: [
              "The way to win me over is…",
              "I’ll fall for you if…",
              "Our first date could be…",
              "My type in three emojis: ___",
              "Green flags I look for are…",
            ],
          },
          {
            category: "Playful & Bold",
            slot: 5,
            questions: [
              "Change my mind: ____",
              "Hot take: ____",
              "The most chaotic thing I’ve done on campus is…",
              "I bet you can’t…",
              "Let’s settle this once and for all: ____",
            ],
          },
            
        ].map(({ category, slot, questions }) => (
          <div key={slot} className="profile-inputs">
            <h3>{category}</h3>
            <select
            value={
              (responses.find(r => r.slot === slot)?.prompt_question) ||
              (responses.find(r => r.slot === slot)?.prompt) || ""
            }
            onChange={(e) => {
              
              handleResponseChange(slot, "prompt_question", e.target.value);
              handleResponseChange(slot, "prompt", ""); 
            }}
          >
            <option value="">Select a question</option>
            {questions.map((q, i) => (
              <option key={i} value={q}>{q}</option>
            ))}
          
          </select>
            <input
              type="text"
              value={responses.find((r) => r.slot === slot)?.response_text || ""}
              onChange={(e) =>
                handleResponseChange(slot, "response_text", e.target.value)
              }
              placeholder="Your answer (max 70 chars)"
              maxLength="70"
            />
          </div>

        ))}
      </div>
      <button onClick={handleSave} className="connect-btn">
        Save All
      </button>

      {lastUpdated && <p>🕒 Last updated: {lastUpdated}</p>}
    </div>
  );
}
