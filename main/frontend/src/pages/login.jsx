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
      const loginResponse = await login(email, password);
      setMsg("✅ Logged in successfully!");
      
      // Check if user is a superuser/admin
      if (loginResponse.user && loginResponse.user.is_superuser) {
        console.log(loginResponse);
        console.log(loginResponse.user);
        localStorage.setItem("admin_id", loginResponse.user.admin_id);

        // Redirect to admin dashboard
        navigate("/admin/users");
      } else {
        // Redirect to regular user profile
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
