import { useState, useEffect } from "react";
import { register } from "../lib/authApi";

export default function Register() {
  const [form, setForm] = useState({
    email: "", password: "", re_password: "",
    first_name: "", last_name: "", dob: "", phone: "",
  });
  const [msg, setMsg] = useState("");

  function onChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await register(form);
      setMsg("Registered! Check your email (or backend console) for the activation link.");
    } catch (err) {
      setMsg("Register failed: " + (err?.response?.data ? JSON.stringify(err.response.data) : err.message));
    }
  }

  return (
    <div style={{ padding: 16, maxWidth: 520 }}>
      <h2>Register</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8 }}>
        <input name="email" placeholder="email" onChange={onChange} />
        <input name="password" type="password" placeholder="password" onChange={onChange} />
        <input name="re_password" type="password" placeholder="re_password" onChange={onChange} />
        <input name="first_name" placeholder="first name" onChange={onChange} />
        <input name="last_name" placeholder="last name" onChange={onChange} />
        <input name="dob" placeholder="YYYY-MM-DD" onChange={onChange} />
        <input name="phone" placeholder="0412345678" onChange={onChange} />
        <button type="submit">Register</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}
