import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { MessageCircle, MapPin, Clock } from 'lucide-react'
import { chatService } from '../services/chatService'
import { setConversations, setActiveConversation } from '../store/chatSlice'
import { selectConversations, selectActiveConversationId } from '../store/chatSlice'
import ChatWindow from '../components/chat/ChatWindow'
import Loader from '../components/common/Loader'
import { formatDistanceToNow } from 'date-fns'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${MEDIA_URL}${path}`
}

export default function Chat() {
  const { conversationId } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const conversations = useSelector(selectConversations)
  const activeId = useSelector(selectActiveConversationId)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    chatService.getConversations()
      .then((res) => {
        dispatch(setConversations(res.data.results || res.data))
      })
      .finally(() => setIsLoading(false))
  }, [dispatch])

  useEffect(() => {
    if (conversationId) {
      dispatch(setActiveConversation(parseInt(conversationId)))
    }
  }, [conversationId, dispatch])

  const activeConversation = conversations.find((c) => c.id === (activeId || parseInt(conversationId)))

  const handleSelectConversation = (conv) => {
    dispatch(setActiveConversation(conv.id))
    navigate(`/chat/${conv.id}`)
  }

  const ConversationItem = ({ conv }) => {
    const other = conv.other_participant
    const photoUrl = getPhotoUrl(other?.profile_photo || other?.photos?.[0]?.image)
    const initials = other?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'
    const isActive = conv.id === (activeId || parseInt(conversationId))

    return (
      <button
        onClick={() => handleSelectConversation(conv)}
        className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left ${isActive ? 'bg-maroon/5 border-r-2 border-maroon' : ''}`}
      >
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-maroon/10 overflow-hidden">
            {photoUrl ? (
              <img src={photoUrl} alt={other?.full_name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-maroon text-sm">
                {initials}
              </div>
            )}
          </div>
          {conv.unread_count > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-maroon text-white text-xs rounded-full flex items-center justify-center font-bold">
              {conv.unread_count > 9 ? '9+' : conv.unread_count}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className={`font-semibold text-sm truncate ${conv.unread_count > 0 ? 'text-gray-900' : 'text-gray-700'}`}>
              {other?.full_name}
            </h4>
            {conv.updated_at && (
              <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                {formatDistanceToNow(new Date(conv.updated_at), { addSuffix: false })}
              </span>
            )}
          </div>
          {conv.last_message ? (
            <p className={`text-xs truncate mt-0.5 ${conv.unread_count > 0 ? 'font-semibold text-gray-700' : 'text-gray-500'}`}>
              {conv.last_message.is_mine ? 'You: ' : ''}
              {conv.last_message.content}
            </p>
          ) : (
            <p className="text-xs text-gray-400 italic mt-0.5">Start chatting...</p>
          )}
        </div>
      </button>
    )
  }

  return (
    <div className="h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] flex border-t border-gray-200">
      {/* Sidebar - Conversation list */}
      <div className={`
        ${activeConversation ? 'hidden md:flex' : 'flex'}
        flex-col w-full md:w-80 border-r border-gray-200 bg-white flex-shrink-0
      `}>
        <div className="px-4 py-4 border-b border-gray-100">
          <h2 className="font-bold text-lg text-gray-900 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-maroon" />
            Messages
          </h2>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader size="sm" text="Loading chats..." />
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <MessageCircle className="w-12 h-12 text-maroon/20 mb-3" />
            <h3 className="font-bold text-gray-700">No conversations yet</h3>
            <p className="text-gray-500 text-sm mt-1">
              Match with someone to start chatting!
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {conversations.map((conv) => (
              <ConversationItem key={conv.id} conv={conv} />
            ))}
          </div>
        )}
      </div>

      {/* Chat window */}
      <div className={`
        ${activeConversation ? 'flex' : 'hidden md:flex'}
        flex-1 flex-col
      `}>
        {activeConversation ? (
          <ChatWindow
            conversation={activeConversation}
            onBack={() => {
              dispatch(setActiveConversation(null))
              navigate('/chat')
            }}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageCircle className="w-16 h-16 text-maroon/20 mb-4" />
            <h3 className="text-xl font-bold text-gray-700">Select a conversation</h3>
            <p className="text-gray-500 mt-2">Choose someone from the list to start chatting</p>
          </div>
        )}
      </div>
    </div>
  )
}
