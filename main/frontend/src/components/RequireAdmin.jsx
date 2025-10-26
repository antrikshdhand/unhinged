import { useEffect, useState } from "react";
import { bootAuth } from "../lib/authApi";

export default function RequireAdmin({ children }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      const ok = await bootAuth();
      if (!ok) {
        window.location.href = "/login";
        return;
      }
      setReady(true);
    };
    init();
  }, []);

  if (!ready) return <div className="flex justify-center items-center min-h-screen">Loading...</div>;

  return children;
}