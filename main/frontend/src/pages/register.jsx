// src/pages/register.jsx
import { useState } from "react";
import "../styles/register.css";
import { register } from "../lib/authApi";

export default function Register() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    re_password: "",
    dob: "",
    phone: "",
    terms: false,
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false); 

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Clear any previous messages
    setMsg("");

    // Check password match
    if (formData.password !== formData.re_password) {
      setMsg("❌ Passwords do not match");
      return;
    }

    // Check phone number is exactly 10 digits
    if (!/^\d{10}$/.test(formData.phone)) {
      setMsg("❌ Phone number must be exactly 10 digits");
      return;
    }

    // Check if email is a student (.edu) email
    if (!formData.email.endsWith(".edu.au")) {
      setMsg("❌ Please use a valid student (.edu) email address");
      return;
    }

    // Check age 18+
    const dobDate = new Date(formData.dob);
    const today = new Date();
    let age = today.getFullYear() - dobDate.getFullYear();
    const m = today.getMonth() - dobDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) {
      age--;
    }
    if (age < 18) {
      setMsg("❌ You must be at least 18 years old to register");
      return;
    }

    // Start loading
    setLoading(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
        re_password: formData.re_password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        dob: formData.dob,
        phone: formData.phone,
      });

      setMsg("✅ Registration successful! Please check your email to activate your account.");
    } catch (err) {
      let errorList = ["An unknown error occurred."];

      if (err?.response?.data) {
        const data = err.response.data;

        if (typeof data === "object") {
          // Just grab the messages (ignore field names)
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
      setLoading(false); // Stop loading regardless of outcome
    }
  };

  return (
    <div className="register-page">
      <div className="register-box">
        <h1>Create Account</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="first_name"
            placeholder="First Name"
            value={formData.first_name}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="last_name"
            placeholder="Last Name"
            value={formData.last_name}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="date"
            name="dob"
            placeholder="Date of Birth"
            value={formData.dob}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="re_password"
            placeholder="Confirm Password"
            value={formData.re_password}
            onChange={handleChange}
            required
          />
          <label className="terms">
            <input
              type="checkbox"
              name="terms"
              checked={formData.terms}
              onChange={handleChange}
              required
            />
            I agree to the terms and conditions
          </label>

          <button type="submit" disabled={loading}>
            {loading ? <div className="spinner"></div> : "Sign Up"}
          </button>
        </form>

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
