import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { chatsApi } from "../lib/chatsApi";

export default function Chats() {
  const navigate = useNavigate();

  const [meId, setMeId] = useState(null);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [receiverId, setReceiverId] = useState("");

  // Load current user
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/me/");
        setMeId(String(data?.id || data?.user?.id || ""));
      } catch (e) {
        console.warn("Failed to load /me:", e);
      }
    })();
  }, []);

  // Load all chats
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await chatsApi.listChats();
        setChats(Array.isArray(data) ? data : []);
      } catch (e) {
        setError("Failed to load chats");
        console.error("listChats failed", e?.response || e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Create chat with another user by UUID
  async function handleCreateChat() {
    const id = receiverId.trim();
    if (!id) return;
    setCreating(true);
    setError("");
    try {
      const chat = await chatsApi.createChat(id);
      navigate(`/chats/${chat.id}`);
    } catch (e) {
      setError(e?.response?.data?.detail || "Could not create chat");
      console.error("createChat failed", e?.response || e);
    } finally {
      setCreating(false);
    }
  }

  // Helper to pick "other" participant in 1–1 chat
  const otherParticipant = (chat) => {
    const ps = Array.isArray(chat?.participants)
      ? chat.participants.map(p => p?.user ?? p)
      : [];
    if (!meId) return ps[0] || null;
    return ps.find(p => String(p?.id) !== String(meId)) || ps[0] || null;
  };

  // Sort chats by recency
  const sorted = useMemo(() => {
    return [...chats].sort((a, b) => {
      const aT = new Date(a?.last_message?.created_at || a?.created_at || 0).getTime();
      const bT = new Date(b?.last_message?.created_at || b?.created_at || 0).getTime();
      return bT - aT;
    });
  }, [chats]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: "100vw",
        backgroundColor: "#fafafa",
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid #ddd",
          backgroundColor: "#fff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2 style={{ margin: 0 }}>Chats</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={receiverId}
            onChange={(e) => setReceiverId(e.target.value)}
            placeholder="Enter other user's UUID"
            style={{
              width: 280,
              padding: "8px 10px",
              border: "1px solid #ddd",
              borderRadius: 6,
            }}
          />
          <button
            disabled={creating || !receiverId.trim()}
            onClick={handleCreateChat}
            style={{
              padding: "8px 14px",
              backgroundColor: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            {creating ? "Creating…" : "Start"}
          </button>
        </div>
      </header>

      {/* Body */}
      <main style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
        {error && (
          <div style={{ color: "#b00", marginBottom: 12 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div>Loading chats…</div>
        ) : sorted.length === 0 ? (
          <div style={{ color: "#777" }}>
            No chats yet. Paste a user UUID above to start a new 1-1 chat.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {sorted.map((c) => {
              const other = otherParticipant(c);
              const name =
                (other?.first_name && other?.last_name && `${other.first_name} ${other.last_name}`) ||
                other?.first_name ||
                other?.email ||
                "Chat";
              const preview = c?.last_message?.content || c?.last_message?.body || "";
              return (
                <button
                  key={c.id}
                  onClick={() => navigate(`/chats/${c.id}`)}
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    background: "#fff",
                    borderRadius: 8,
                    border: "1px solid #eee",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                    cursor: "pointer",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = "#f8fafc")}
                  onMouseOut={(e) => (e.currentTarget.style.background = "#fff")}
                >
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{name}</div>
                  <div
                    style={{
                      opacity: 0.7,
                      fontSize: 13,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {preview || "Start the conversation…"}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

