import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, CheckCircle, XCircle, MessageSquare, MapPin, Clock } from 'lucide-react'
import { matchingService } from '../services/matchingService'
import { setReceivedLikes, setSentLikes, removeReceivedLike, addMatch } from '../store/matchingSlice'
import { selectReceivedLikes } from '../store/matchingSlice'
import Loader from '../components/common/Loader'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${MEDIA_URL}${path}`
}

export default function Likes() {
  const dispatch = useDispatch()
  const receivedLikes = useSelector(selectReceivedLikes)
  const [sentLikes, setSentLikesState] = useState([])
  const [activeTab, setActiveTab] = useState('received')
  const [isLoading, setIsLoading] = useState(true)
  const [respondingId, setRespondingId] = useState(null)

  useEffect(() => {
    Promise.all([
      matchingService.getReceivedLikes(),
      matchingService.getSentLikes(),
    ]).then(([receivedRes, sentRes]) => {
      dispatch(setReceivedLikes(receivedRes.data.results || receivedRes.data))
      setSentLikesState(sentRes.data.results || sentRes.data)
    }).finally(() => setIsLoading(false))
  }, [dispatch])

  const handleRespond = async (like, action) => {
    setRespondingId(like.id)
    try {
      const res = await matchingService.respondToLike(like.id, action)
      dispatch(removeReceivedLike(like.id))
      if (action === 'accept') {
        toast.success("🎉 It's a match! You can now chat.")
        if (res.data.match_id) {
          dispatch(addMatch({ id: res.data.match_id, ...res.data }))
        }
      } else {
        toast('Profile passed.')
      }
    } catch {
      toast.error('Failed to respond. Try again.')
    } finally {
      setRespondingId(null)
    }
  }

  const LikeCard = ({ like, isReceived }) => {
    const profile = isReceived ? like.sender_profile : like.receiver_profile
    const photoUrl = getPhotoUrl(profile?.profile_photo || profile?.photos?.[0]?.image)
    const initials = profile?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'

    return (
      <div className="card space-y-3">
        <div className="flex items-start gap-3">
          {/* Photo */}
          <div className="w-14 h-14 rounded-full overflow-hidden bg-maroon/10 flex-shrink-0">
            {photoUrl ? (
              <img src={photoUrl} alt={profile?.full_name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-maroon">
                {initials}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 truncate">
              {profile?.full_name}{profile?.age ? `, ${profile.age}` : ''}
            </h3>
            {profile?.city && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="w-3 h-3" />{profile.city}, {profile.state}
              </p>
            )}
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" />
              {formatDistanceToNow(new Date(like.created_at), { addSuffix: true })}
            </p>
          </div>

          {/* Status badge for sent */}
          {!isReceived && (
            <span className={`badge capitalize font-medium text-xs ${
              like.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
              like.status === 'accepted' ? 'bg-green-100 text-green-700' :
              'bg-red-100 text-red-700'
            }`}>
              {like.status}
            </span>
          )}
        </div>

        {/* Message */}
        {like.message && (
          <div className="bg-gray-50 rounded-xl p-3 flex gap-2">
            <MessageSquare className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-600 italic">"{like.message}"</p>
          </div>
        )}

        {/* Actions (received only, pending) */}
        {isReceived && like.status === 'pending' && (
          <div className="flex gap-3">
            <button
              onClick={() => handleRespond(like, 'reject')}
              disabled={respondingId === like.id}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 border-2 border-gray-200 rounded-xl text-gray-600 hover:border-red-300 hover:text-red-500 font-medium text-sm transition-all disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              Pass
            </button>
            <button
              onClick={() => handleRespond(like, 'accept')}
              disabled={respondingId === like.id}
              className="flex-1 btn-primary flex items-center justify-center gap-2 py-2.5 text-sm"
            >
              <CheckCircle className="w-4 h-4" />
              {respondingId === like.id ? 'Accepting...' : 'Accept'}
            </button>
          </div>
        )}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader text="Loading likes..." />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <Heart className="w-5 h-5 text-maroon fill-maroon" />
        <h1 className="font-bold text-xl text-gray-900">Likes</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
        <button
          onClick={() => setActiveTab('received')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'received' ? 'bg-white shadow-sm text-maroon' : 'text-gray-500'
          }`}
        >
          Received
          {receivedLikes.length > 0 && (
            <span className="ml-2 bg-maroon text-white text-xs rounded-full px-1.5 py-0.5">
              {receivedLikes.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'sent' ? 'bg-white shadow-sm text-maroon' : 'text-gray-500'
          }`}
        >
          Sent
          {sentLikes.length > 0 && (
            <span className="ml-2 bg-gray-400 text-white text-xs rounded-full px-1.5 py-0.5">
              {sentLikes.length}
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      {activeTab === 'received' ? (
        receivedLikes.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-12 h-12 text-maroon/20 mx-auto mb-3" />
            <h3 className="font-bold text-gray-700">No pending likes</h3>
            <p className="text-gray-500 text-sm mt-1">When someone likes you, they'll appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {receivedLikes.map((like) => (
              <LikeCard key={like.id} like={like} isReceived={true} />
            ))}
          </div>
        )
      ) : (
        sentLikes.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-12 h-12 text-maroon/20 mx-auto mb-3" />
            <h3 className="font-bold text-gray-700">No likes sent yet</h3>
            <p className="text-gray-500 text-sm mt-1">Discover profiles and send your interest!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sentLikes.map((like) => (
              <LikeCard key={like.id} like={like} isReceived={false} />
            ))}
          </div>
        )
      )}
    </div>
  )
}
