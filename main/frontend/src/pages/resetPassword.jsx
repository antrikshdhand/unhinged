import { useState } from "react";
import { useNavigate } from "react-router-dom"; // import navigate
import "../styles/login.css";
import { confirmResetPassword, login } from "../lib/authApi";

export default function ResetPassword() {
    const {uid, token} = useParams();
    const nav = useNavigate();
    const[password, set_password] = useState("");
    const[confirm, setConfirm] = useState("");
    const[msg, setMsg] = useState("");
    const[err, setErr] = useState("");
    const[busy, setBusy] = useState(false);

    async function onSubmit(e) {
        e.preventDefault();
        setErr("");
        setMsg("");

        const v = validate();
        if (v) {
            setErr(v);
            return;
        }

        setBusy(true);
        try {
            await confirmResetPassword({uid, token, new_password: password})
            setMsg("Password updated, please log in.");
            setTimeout(()=> nav("/login"), 800);
            return;
        } catch (e) {
            setMsg(
                "Invalid or expired link, please request a new one." +
                  (err?.response?.data
                    ? JSON.stringify(err.response.data)
                    : err.message)
              );
        } finally {
            setBusy(false);
        }
    }
    return (
        <div className="register-page">
          <div className="register-box">
            <h1>Reset Password</h1>
            <form onSubmit={onSubmit}>
              <input
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button type="submit" disabled={busy}>
                {busy ? "Saving...": "Set new password"}
              </button>
            </form>
    
            {err && <p className="msg" style={{color: "crimson"}}>{err}</p>}
            {msg && <p className="msg" style={{color: "seagreen"}}>{msg}</p>}
            <p className="msg">{msg}</p>
          </div>
        </div>
      );
} 