import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import "../styles/register.css";
import api from "../lib/api"; 

export default function NotFound() {
  const errorId = useMemo(() => Math.random().toString(36).slice(2, 10), []);

  useEffect(() => {
    api.post("/logs/frontend", {             
      type: "client_500", 
      path: window.location.pathname,
      errorId,
      message: "Client-side 500 error"
    }).catch(() => {});
  }, [errorId]);

  return (
    <div className="register-page">
      <div className="register-box" style={{ textAlign: "center" }}>
        <h1>500</h1>
        <p>We have an issue with the internal server.</p>
        <p>Our team is working on it. Please try again later.</p>
        <div style={{ marginTop: 20 }}>
          <Link to="/home" className="btn btn-primary btn-lg">Return to home page</Link>
        </div>
      </div>
    </div>
  );
}
