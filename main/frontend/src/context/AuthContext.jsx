import { createContext, useContext, useEffect, useState } from "react";
import { bootAuth, logout } from "../lib/authApi";
import { me } from "../lib/profileApi";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);

  // boot session on load
  useEffect(() => {
    (async () => {
      const ok = await bootAuth();
      if (ok) {
        try {
          const { data } = await me();
          setUser(data);
        } catch {
          setUser(null);
        }
      }
      setReady(true);
    })();
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  const value = {
    ready,
    user,
    isLoggedIn: !!user,
    isAdmin: user?.is_superuser || user?.is_staff,
    setUser,
    handleLogout,
  };

  if (!ready) return null; // or a loader
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
