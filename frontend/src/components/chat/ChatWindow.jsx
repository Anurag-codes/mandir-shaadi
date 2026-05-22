import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Send, ArrowLeft, MoreVertical, Phone, Video } from 'lucide-react'
import { useWebSocket } from '../../hooks/useWebSocket'
import { addMessage, setMessages, selectMessages, updateConversationLastMessage } from '../../store/chatSlice'
import { chatService } from '../../services/chatService'
import { selectUser } from '../../store/authSlice'
import MessageBubble from './MessageBubble'
import Loader from '../common/Loader'
import { format } from 'date-fns'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function ChatWindow({ conversation, onBack }) {
  const dispatch = useDispatch()
  const currentUser = useSelector(selectUser)
  const messages = useSelector(selectMessages(conversation?.id))
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [otherIsTyping, setOtherIsTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  const other = conversation?.other_participant

  // Load messages on mount
  useEffect(() => {
    if (!conversation?.id) return
    setIsLoading(true)
    chatService.getMessages(conversation.id)
      .then((res) => {
        dispatch(setMessages({ conversationId: conversation.id, messages: res.data }))
      })
      .finally(() => setIsLoading(false))
  }, [conversation?.id, dispatch])

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // WebSocket for real-time
  const handleWsMessage = (data) => {
    if (data.type === 'message') {
      const msg = {
        id: data.message_id,
        conversation: conversation.id,
        sender_id: data.sender_id,
        sender_name: data.sender_name,
        content: data.content,
        message_type: data.message_type,
        is_read: false,
        is_mine: data.is_mine,
        created_at: data.created_at,
      }
      dispatch(addMessage({ conversationId: conversation.id, message: msg }))
      dispatch(updateConversationLastMessage({
        conversationId: conversation.id,
        message: { content: data.content, is_mine: data.is_mine, created_at: data.created_at },
      }))
    } else if (data.type === 'typing') {
      setOtherIsTyping(data.is_typing)
    }
  }

  const { sendMessage: wsSend, sendTyping } = useWebSocket(conversation?.id, handleWsMessage)

  const handleSend = async () => {
    const content = input.trim()
    if (!content) return
    setInput('')

    // Optimistically add message
    const tempMsg = {
      id: `temp_${Date.now()}`,
      conversation: conversation.id,
      sender_id: currentUser.id,
      sender_name: `${currentUser.first_name} ${currentUser.last_name}`,
      content,
      message_type: 'text',
      is_read: false,
      is_mine: true,
      created_at: new Date().toISOString(),
    }
    dispatch(addMessage({ conversationId: conversation.id, message: tempMsg }))

    // Send via WebSocket (preferred) or REST
    const sent = wsSend({ type: 'message', content })
    if (!sent) {
      // Fallback to REST if WS not connected
      await chatService.sendMessage(conversation.id, content)
    }
  }

  const handleTyping = (e) => {
    setInput(e.target.value)
    if (!isTyping) {
      setIsTyping(true)
      sendTyping(true)
    }
    clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false)
      sendTyping(false)
    }, 1500)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const photoUrl = other?.profile_photo
    ? (other.profile_photo.startsWith('http') ? other.profile_photo : `${MEDIA_URL}${other.profile_photo}`)
    : null

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white shadow-sm">
        {onBack && (
          <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 md:hidden">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
        )}
        <div className="w-10 h-10 rounded-full bg-maroon/10 overflow-hidden flex-shrink-0">
          {photoUrl ? (
            <img src={photoUrl} alt={other?.full_name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-sm font-bold text-maroon">
                {other?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'}
              </span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{other?.full_name || 'Chat'}</h3>
          <p className="text-xs text-gray-500">
            {otherIsTyping ? (
              <span className="text-green-600 animate-pulse">typing...</span>
            ) : (
              other?.city ? `${other.city}, ${other.state}` : 'Active'
            )}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-hide">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader text="Loading messages..." />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-16 h-16 bg-maroon/10 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">💬</span>
            </div>
            <p className="text-gray-500 font-medium">Start the conversation!</p>
            <p className="text-gray-400 text-sm mt-1">Say hello to {other?.full_name?.split(' ')[0]}</p>
          </div>
        ) : (
          <>
            {messages.map((msg, index) => {
              const prev = messages[index - 1]
              const showDate = !prev || (
                new Date(msg.created_at).toDateString() !== new Date(prev.created_at).toDateString()
              )
              return (
                <div key={msg.id}>
                  {showDate && (
                    <div className="text-center my-4">
                      <span className="bg-gray-100 text-gray-500 text-xs px-3 py-1 rounded-full">
                        {format(new Date(msg.created_at), 'EEEE, MMM d')}
                      </span>
                    </div>
                  )}
                  <MessageBubble message={msg} />
                </div>
              )
            })}
            {otherIsTyping && (
              <div className="flex items-center gap-2 px-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gray-200 bg-white">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={handleTyping}
            onKeyDown={handleKeyPress}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 input-field resize-none py-2.5 min-h-[44px] max-h-32"
            style={{ overflowY: input.split('\n').length > 3 ? 'scroll' : 'hidden' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-11 h-11 bg-maroon text-white rounded-xl flex items-center justify-center
                       hover:bg-maroon-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
