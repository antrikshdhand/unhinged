// src/pages/activate.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { activate } from "../lib/authApi";

export default function Activate() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("Ready to activate your account.");
  const [busy, setBusy] = useState(false);

  const onActivate = async () => {
    setBusy(true);
    try {
      await activate(uid, token); // POST /api/auth/users/activation/
      setMsg("✅ Activated! Redirecting to login…");
      navigate("/login", { replace: true });
    } catch (e) {
      const err = e?.response?.data || e?.message || "Activation failed";
      setMsg("❌ Activation error: " + JSON.stringify(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <p>{msg}</p>
      <button disabled={busy} onClick={onActivate}>
        {busy ? "Activating…" : "Activate my account"}
      </button>
    </div>
  );
}