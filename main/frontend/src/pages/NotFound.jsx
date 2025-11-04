import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import "../styles/register.css";
import api from "../lib/api";

export default function NotFound() {
  const errorId = useMemo(() => Math.random().toString(36).slice(2, 10), []);

  useEffect(() => {
    api.post("/logs/frontend", { 
      type: "client_404", 
      path: window.location.pathname,
      errorId,
    }).catch(() => {});
  }, [errorId]);

  return (
    <div className="register-page">
      <div className="register-box" style={{ textAlign: "center" }}>
        <h1>404</h1>
        <p>We Could not find that page.</p>
        <div style={{ marginTop: 20 }}>
          <Link to="/home" className="btn btn-primary btn-lg">Return to home page</Link>
        </div>
      </div>
    </div>
  );
}

