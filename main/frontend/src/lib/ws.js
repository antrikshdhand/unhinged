// src/lib/ws.js
import { getToken } from "./auth";

const WS_BASE =
  import.meta.env.VITE_WS_BASE_URL ||
  ((window.location.protocol === "https:" ? "wss://" : "ws://") +
    window.location.host +
    "/ws");

export function openChatSocket(
  chatId,
  { onMessage, onTyping, onOnlineStatus, onOpen, onClose } = {}
) {
  let ws;
  let retry = 0;
  const maxRetry = 5;

  function connect() {
    const token = getToken();
    if (!token) {
      // Wait until bootAuth/login sets the access token, then try again.
      setTimeout(connect, 300);
      return;
    }

    const url = `${WS_BASE}/ws/chats/${chatId}/?token=${encodeURIComponent(token)}`;
    ws = new WebSocket(url);

    ws.onopen = () => {
      retry = 0;
      onOpen && onOpen();
    };

    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data?.type === "chat_message") onMessage && onMessage(data);
        else if (data?.type === "typing") onTyping && onTyping(data);
        else if (data?.type === "online_status") onOnlineStatus && onOnlineStatus(data);
      } catch (_) {}
    };

    ws.onclose = () => {
      onClose && onClose();
      // backoff reconnect; will also pick up a newly refreshed token from getToken()
      retry = Math.min(retry + 1, maxRetry);
      setTimeout(connect, 500 * retry);
    };
  }

  connect();

  return {
    sendChatMessage(message) {
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "chat_message", message }));
      }
    },
    sendTyping(receiver) {
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "typing", receiver, is_typing: true }));
      }
    },
    reconnectNow() {
      // Call this after you rotate tokens to reconnect immediately.
      try { ws?.close(); } catch (_) {}
    },
    close() {
      try { ws?.close(); } catch (_) {}
    },
  };
}
