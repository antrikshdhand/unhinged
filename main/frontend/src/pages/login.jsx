import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import { login } from "../lib/authApi";
import { Link } from "react-router-dom"

import { useAuth } from "../context/AuthContext";
import { me } from "../lib/profileApi";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const { setUser } = useAuth();

  async function onSubmit(e) {
    e.preventDefault();
    try {
      // Step 1: login (sets cookie + access token)
      await login(email, password);
      setMsg("✅ Logged in successfully!");

      // Step 2: fetch user info
      const { data: user } = await me();
      setUser(user);

      // Step 3: check admin status
      if (user.is_superuser || user.is_staff) {
        console.log("Admin login detected:", user);
        navigate("/admin/users");
      } else {
        navigate("/profile");
      }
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

        <div style={{marginTop: 20}}>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <p className="msg">{msg}</p>
      </div>
    </div>
  );
}
