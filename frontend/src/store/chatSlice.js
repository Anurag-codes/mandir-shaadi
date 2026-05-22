import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  conversations: [],
  activeConversationId: null,
  messages: {},      // { [conversationId]: Message[] }
  isLoading: false,
  error: null,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setConversations: (state, action) => {
      state.conversations = action.payload
    },
    updateConversationLastMessage: (state, action) => {
      const { conversationId, message } = action.payload
      const conv = state.conversations.find((c) => c.id === conversationId)
      if (conv) {
        conv.last_message = message
        conv.updated_at = message.created_at
        // Move to top
        state.conversations = [
          conv,
          ...state.conversations.filter((c) => c.id !== conversationId),
        ]
      }
    },
    setMessages: (state, action) => {
      const { conversationId, messages } = action.payload
      state.messages[conversationId] = messages
    },
    addMessage: (state, action) => {
      const { conversationId, message } = action.payload
      if (!state.messages[conversationId]) {
        state.messages[conversationId] = []
      }
      // Avoid duplicates
      const exists = state.messages[conversationId].some((m) => m.id === message.id)
      if (!exists) {
        state.messages[conversationId].push(message)
      }
    },
    setActiveConversation: (state, action) => {
      state.activeConversationId = action.payload
    },
    markConversationRead: (state, action) => {
      const conv = state.conversations.find((c) => c.id === action.payload)
      if (conv) conv.unread_count = 0
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const {
  setConversations, updateConversationLastMessage,
  setMessages, addMessage, setActiveConversation,
  markConversationRead, setLoading, setError,
} = chatSlice.actions

export const selectConversations = (state) => state.chat.conversations
export const selectMessages = (conversationId) => (state) =>
  state.chat.messages[conversationId] || []
export const selectActiveConversationId = (state) => state.chat.activeConversationId
export const selectChatLoading = (state) => state.chat.isLoading

export default chatSlice.reducer
