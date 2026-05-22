import api from './api'

export const chatService = {
  getConversations: () => api.get('/chat/conversations/'),
  getMessages: (conversationId) =>
    api.get(`/chat/conversations/${conversationId}/messages/`),
  sendMessage: (conversationId, content, messageType = 'text') =>
    api.post(`/chat/conversations/${conversationId}/send/`, { content, message_type: messageType }),
  markRead: (conversationId) =>
    api.post(`/chat/conversations/${conversationId}/read/`),
}
