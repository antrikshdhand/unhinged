// src/pages/login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom"; // import navigate
import "../styles/login.css";
import { login } from "../lib/authApi";
import { Link } from "react-router-dom"

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate(); // initialize navigate

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await login(email, password);
      setMsg("✅ Logged in successfully!");
      
      // Redirect to user profile
      navigate("/profile"); // adjust path if needed
    } catch (err) {
      setMsg(
        "❌ Login failed: " +
          (err?.response?.data
            ? JSON.stringify(err.response.data)
            : err.message)
      );
    }
  }

  return (
    <div className="register-page">
      <div className="register-box">
        <h1>Login</h1>
        <form onSubmit={onSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
        </form>

        <div style={{marginTop: 8}}>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <p className="msg">{msg}</p>
      </div>
    </div>
  );
}
