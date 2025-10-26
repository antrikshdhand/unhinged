import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const { isLoggedIn } = useAuth();

  const Item = ({ to, children }) => (
    <Link
      to={to}
      className="badge"
      style={{ marginRight: 10, opacity: pathname === to ? 1 : 0.75 }}
    >
      {children}
    </Link>
  );

  return (
    <div style={{ position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(8px)" }}>
      <div className="surface">
        <div className="container" style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Link to="/landing" style={{ fontWeight: 700, textDecoration: "none", color: "inherit" }}>
            UnHinged
          </Link>
          <div style={{ marginLeft: "auto" }}>
            {isLoggedIn ? (
              <>
                <Item to="/home">Home</Item>
                <Item to="/profile">Profile</Item>
                <Item to="/chats">Chat</Item>
                <Item to="/api">API</Item>
              </>
            ) : (
              <>
                <Item to="/register">Sign Up</Item>
                <Item to="/login">Login</Item>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
