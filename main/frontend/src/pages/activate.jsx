import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { activate } from "../lib/authApi";

export default function Activate() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("Activating your account…");

  useEffect(() => {
    async function run() {
      try {
        await activate(uid, token);                  // POST /api/auth/users/activation/
        setMsg("Activated! Redirecting to login…");
        navigate("/login", { replace: true });       // go to login
      } catch (e) {
        const err = e?.response?.data || e?.message || "Activation failed";
        setMsg("Activation error: " + JSON.stringify(err));
      }
    }
    run();
  }, [uid, token, navigate]);

  return <p style={{ padding: 16 }}>{msg}</p>;
}
