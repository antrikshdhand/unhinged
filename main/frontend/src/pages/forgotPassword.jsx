import { useState } from "react";
import { requestPasswordReset } from "../lib/authApi";
import "../styles/login.css";

export default function ForgotPassword() {
    const[email, setEmail] = useState("");
    const[msg, setMsg] = useState("")

    async function onSubmit(e) {
        e.preventDefault();
        setMsg("");
        try {
          await requestPasswordReset(email);
          setMsg("If user exists, we sent a reset link. Check your inbox");
        } catch (err) {
          setMsg(
            "Could not reset, try again." +
              (err?.response?.data
                ? JSON.stringify(err.response.data)
                : err.message)
          );
        }
      }

      return (
        <div className="register-page">
          <div className="register-box">
            <h1>Forgot Password</h1>
            <form onSubmit={onSubmit}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit">Send reset link</button>
            </form>
            <p className="msg">{msg}</p>
          </div>
        </div>
      );
}