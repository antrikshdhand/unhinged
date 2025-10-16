import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // import navigate
import "../styles/login.css";
import { confirmResetPassword } from "../lib/authApi";

export default function ResetPassword() {
    const {uid, token} = useParams();
    const nav = useNavigate();
    const[password, setPassword] = useState("");
    const[confirm, setConfirm] = useState("");
    const[msg, setMsg] = useState("");
    const[err, setErr] = useState("");
    const[busy, setBusy] = useState(false);

    const MIN_LEN = 8;
    function validate() {
        if(!password || !confirm) return "Please enter new password twice";
        if(password.length < MIN_LEN) return "Password must be at least ${MIN_LEN} characters";
        if(password != confirm) return "Password do not match";
        return "";
    }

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
            await confirmResetPassword(uid, token, password)
            setMsg("Password updated, please log in.");
            setTimeout(()=> nav("/login"), 800);
            return;
        } catch (e) {
            setErr(
                e?.response?.data
                    ? typeof e.response.data == "string"
                        ? e.response.data
                        : JSON.stringify(e.response.data)
                    : "Invalid or expired link, please request a new one."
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
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button type="submit" disabled={busy}>
                {busy ? "Saving...": "Set new password"}
              </button>
            </form>
    
            {err && <p className="msg" style={{color: "crimson"}}>{err}</p>}
            {msg && <p className="msg" style={{color: "seagreen"}}>{msg}</p>}

          </div>
        </div>
      );
} 