import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const { isLoggedIn, isAdmin, handleLogout } = useAuth();

  const Item = ({ to, children }) => (
    <Link
      to={to}
      className="badge"
      style={{
        marginRight: 10,
        opacity: pathname === to ? 1 : 0.75,
      }}
    >
      {children}
    </Link>
  );

  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(8px)",
        fontSize: "1.5rem",
        fontFamily: "var(--font-ui, Inter, sans-serif)",
      }}
    >
      <div className="surface">
        <div
          className="container"
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
          }}
        >
          {/* Brand */}
          <Link
            to="/landing"
            style={{
              fontWeight: 700,
              textDecoration: "none",
              color: "inherit",
            }}
          >
            UnHinged
          </Link>

          <div style={{ marginLeft: "auto" }}>
            {/* CASE 1: Admin logged in */}
            {isLoggedIn && isAdmin && (
              <>
                <Item to="/admin/users">Admin Portal</Item>
                <span
                  onClick={handleLogout}
                  className="badge"
                  style={{ cursor: "pointer" }}
                >
                  Logout
                </span>
              </>
            )}

            {/* CASE 2: Regular user logged in */}
            {isLoggedIn && !isAdmin && (
              <>
                <Item to="/home">Home</Item>
                <Item to="/profile">Profile</Item>
                <Item to="/chats">Chat</Item>
                <span
                  onClick={handleLogout}
                  className="badge"
                  style={{ cursor: "pointer"}}
                >
                  Logout
                </span>
              </>
            )}

            {/* CASE 3: Not logged in */}
            {!isLoggedIn && (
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
