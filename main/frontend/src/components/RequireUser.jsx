import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

export default function RequireUser({ children }) {
  const { isLoggedIn, isAdmin, ready } = useAuth();

  if (!ready) return null;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin/users" replace />;
  return children;
}
