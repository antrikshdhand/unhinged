import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/login.css";
import { login } from "../lib/authApi";
import { useAuth } from "../context/AuthContext";
import { me } from "../lib/profileApi";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    setLoading(true);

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
      let errorList = ["An unknown error occurred."];

      if (err?.response?.data) {
        const data = err.response.data;

        if (typeof data === "object") {
          // Flatten and ignore field keys
          errorList = Object.values(data).flatMap((errors) =>
            Array.isArray(errors) ? errors : [errors]
          );
        } else if (typeof data === "string") {
          errorList = [data];
        }
      } else if (err.message) {
        errorList = [err.message];
      }

      setMsg(errorList);
    } finally {
      setLoading(false);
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
          <button type="submit" disabled={loading}>
            {loading ? <div className="spinner"></div> : "Login"}
          </button>
        </form>

        <div style={{ marginTop: 20 }}>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <div className="msg" role="alert" aria-live="polite">
          {Array.isArray(msg) ? (
            <div style={{ marginTop: "10px" }}>
              <strong>❌ Error:</strong>
              <div style={{ marginTop: "6px" }}>
                {msg.map((m, i) => (
                  <div key={i}>{m}</div>
                ))}
              </div>
            </div>
          ) : (
            msg && <div style={{ marginTop: "10px" }}>{msg}</div>
          )}
        </div>
      </div>
    </div>
  );
}
