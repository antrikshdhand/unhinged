import { useState } from "react";
import { login } from "../lib/authApi";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await login(email, password);
      setMsg("Logged in! ✅");
    } catch (err) {
      setMsg("Login failed: " + (err?.response?.data ? JSON.stringify(err.response.data) : err.message));
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Login</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8 }}>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="email" />
        <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="password" />
        <button type="submit">Login</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}
