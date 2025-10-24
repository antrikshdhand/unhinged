import api from "./api";

export const chatsApi = {
    listChats() {
        return api.get('/chats/').then(r=>r.data);
    },
    createChat(receiver_id) {
        return api.post('/chats/', { receiver_id}).then(r=>r.data)
    },
    listMessages(chatId) {
        return api.get(`/chats/${chatId}/messages/`).then(r=>r.data);
    },
    sendMessage(chatId, content) {
        return api.post(`/chats/${chatId}/messages/`, {content}).then(r=>r.data)
    },
    deleteMessage(chatId, messageId) {
        return api.delete(`/chats/${chatId}/messages/${messageId}/`);
    },
};