import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { chatsApi } from "../lib/chatsApi";
import { openChatSocket } from "../lib/ws";

export default function ChatRoom() {
  const { chatId } = useParams();
  const navigate = useNavigate();

  // who am I?
  const [me, setMe] = useState(null);             
  // sidebar
  const [chats, setChats] = useState([]);         
  const [loadingChats, setLoadingChats] = useState(true);
  // room
  const [messages, setMessages] = useState([]);   
  const [input, setInput] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const wsRef = useRef(null);

  // load current user
  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const { data } = await api.get("/me/");
        if (on) setMe({ id: String(data?.id), email: data?.email });
      } catch (e) {
        console.warn("Failed to load /me:", e);
      }
    })();
    return () => { on = false; };
  }, []);

  // load chat list
  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const data = await chatsApi.listChats();
        if (!on) return;
        setChats(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("listChats error", e);
      } finally {
        if (on) setLoadingChats(false);
      }
    })();
    return () => { on = false; };
  }, []);

  // load messages for selected chat
  useEffect(() => {
    let on = true;
    (async () => {
      if (!chatId) return;
      try {
        const data = await chatsApi.listMessages(chatId);
        if (on) setMessages(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("listMessages error", e);
      }
    })();
    return () => { on = false; };
  }, [chatId]);

  // open websocket for chat 
  useEffect(() => {
    if (!chatId) return;
    const ws = openChatSocket(chatId, {
      onMessage: ({ message, user, timestamp }) => {
        setMessages((prev) => [
          { id: "tmp-" + Math.random(), content: message, created_at: timestamp, sender: user },
          ...prev,
        ]);
      },
      onTyping: ({ user }) => {
        setTypingUser(user);
        setTimeout(() => setTypingUser(null), 1200);
      },
    });
    wsRef.current = ws;
    return () => ws.close();
  }, [chatId]);

  const activeId = chatId || null;
  const goToChat = (id) => navigate(`/chats/${id}`);

  const otherOf = (chat) => {
    const parts = chat?.participants || [];
    if (!me?.id) return parts[0] || null;
    return parts.find(p => String(p?.id) !== String(me.id)) || parts[0] || null;
  };

  const chatTitle = (chat) => {
    const other = otherOf(chat);
    return other?.first_name || "Chat";
  };

  const otherUserId = useMemo(() => {
    if (!chatId) return null;
    const chat = chats.find(c => String(c.id) === String(chatId));
    return otherOf(chat)?.id || null;
  }, [chatId, chats, me]);

  const ordered = useMemo(() => {
    // show oldest to newest
    return [...messages].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  }, [messages]);

  function send() {
    const text = input.trim();
    if (!text) return;
    wsRef.current?.sendChatMessage(text);
    setInput("");
  }

  function onInput(e) {
    setInput(e.target.value);
    if (otherUserId) {
      wsRef.current?.sendTyping(otherUserId);
    }
  }

  // UI
  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", height: "calc(100vh - 100px)", gap: 12 }}>
      {/* Sidebar */}
      <aside
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 8,
          padding: 8,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "8px 8px 4px", fontWeight: 600 }}>Chats</div>

        <div style={{ overflowY: "auto", padding: 4 }}>
          {loadingChats && <div style={{ padding: 12, opacity: 0.7 }}>Loading…</div>}

          {!loadingChats && chats.length === 0 && (
            <div style={{ padding: 12, opacity: 0.7 }}>No chats yet.</div>
          )}

          {chats.map((c) => {
            const isActive = String(c.id) === String(activeId);
            return (
              <button
                key={c.id}
                onClick={() => goToChat(c.id)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: isActive ? "#f1f5f9" : "transparent",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  padding: "10px 12px",
                  marginBottom: 8,
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: 4,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {chatTitle(c)}
                </div>
                {c.last_message ? (
                  <div
                    style={{
                      fontSize: 12,
                      opacity: 0.7,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {c.last_message?.content || ""}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, opacity: 0.5 }}>No messages yet</div>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Chat panel */}
      <section style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, height: 420, overflowY: "auto" }}>
          {ordered.map((m) => (
            <div key={m.id} style={{ margin: "6px 0" }}>
              <div style={{ fontSize: 12, opacity: 0.6 }}>
                {(m?.sender?.first_name || "Anon")} • {new Date(m.created_at).toLocaleTimeString()}
              </div>
              <div>{m.content}</div>
            </div>
          ))}
        </div>

        {typingUser && (
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
            {typingUser.first_name} is typing…
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <input
            value={input}
            onChange={onInput}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a message"
            style={{ flex: 1, padding: 8, border: "1px solid #e5e7eb", borderRadius: 6 }}
          />
          <button onClick={send} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #e5e7eb" }}>
            Send
          </button>
        </div>
      </section>
    </div>
  );
}
