import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, Search, MessageCircle, Star, ChevronRight, Users, Bell } from 'lucide-react'
import { selectUser } from '../store/authSlice'
import { selectMyProfile } from '../store/profileSlice'
import { selectMatches, selectReceivedLikes } from '../store/matchingSlice'
import { selectConversations } from '../store/chatSlice'
import { profileService } from '../services/profileService'
import { matchingService } from '../services/matchingService'
import { chatService } from '../services/chatService'
import { setMyProfile } from '../store/profileSlice'
import { setMatches, setReceivedLikes } from '../store/matchingSlice'
import { setConversations } from '../store/chatSlice'
import Loader from '../components/common/Loader'

export default function Dashboard() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const myProfile = useSelector(selectMyProfile)
  const matches = useSelector(selectMatches)
  const receivedLikes = useSelector(selectReceivedLikes)
  const conversations = useSelector(selectConversations)

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0)

  useEffect(() => {
    // Load data in parallel
    profileService.getMyProfile()
      .then((r) => dispatch(setMyProfile(r.data)))
      .catch(() => {})

    matchingService.getMatches()
      .then((r) => dispatch(setMatches(r.data.results || r.data)))
      .catch(() => {})

    matchingService.getReceivedLikes()
      .then((r) => dispatch(setReceivedLikes(r.data.results || r.data)))
      .catch(() => {})

    chatService.getConversations()
      .then((r) => dispatch(setConversations(r.data.results || r.data)))
      .catch(() => {})
  }, [dispatch])

  const stats = [
    { label: 'Matches', value: matches.length, icon: Star, path: '/matches', color: 'bg-gold/10 text-gold' },
    { label: 'Pending Likes', value: receivedLikes.length, icon: Heart, path: '/likes', color: 'bg-maroon/10 text-maroon' },
    { label: 'Unread Messages', value: totalUnread, icon: MessageCircle, path: '/chat', color: 'bg-blue-50 text-blue-600' },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Welcome */}
      <div className="gradient-maroon rounded-2xl p-6 text-white">
        <p className="text-white/70 text-sm">Welcome back,</p>
        <h1 className="text-2xl font-bold font-serif mt-0.5">
          {user?.first_name} {user?.last_name} 🌸
        </h1>
        {!myProfile?.is_complete && (
          <div className="mt-4 bg-white/10 rounded-xl p-3 flex items-center justify-between">
            <p className="text-white/90 text-sm">Complete your profile to get more matches</p>
            <Link to="/profile/setup" className="bg-white text-maroon text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
              Complete <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, path, color }) => (
          <Link key={label} to={path} className="card hover:shadow-lg transition-shadow text-center group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="font-bold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4">
          <Link
            to="/discover"
            className="card flex items-center gap-3 hover:border-maroon/30 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 bg-maroon/10 rounded-xl flex items-center justify-center group-hover:bg-maroon/20 transition-colors">
              <Search className="w-5 h-5 text-maroon" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">Discover</p>
              <p className="text-gray-500 text-xs">Find new profiles</p>
            </div>
          </Link>
          <Link
            to="/profile/edit"
            className="card flex items-center gap-3 hover:border-maroon/30 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center group-hover:bg-gold/20 transition-colors">
              <Users className="w-5 h-5 text-gold" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">My Profile</p>
              <p className="text-gray-500 text-xs">View & edit</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Matches */}
      {matches.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900">Recent Matches</h2>
            <Link to="/matches" className="text-maroon text-sm font-medium">View all</Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {matches.slice(0, 6).map((match) => {
              const other = match.other_user_profile
              const photoUrl = other?.profile_photo
                ? `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${other.profile_photo}`
                : null
              return (
                <Link
                  key={match.id}
                  to={`/chat/${match.conversation_id}`}
                  className="flex-shrink-0 flex flex-col items-center gap-2"
                >
                  <div className="w-14 h-14 rounded-full bg-maroon/10 overflow-hidden border-2 border-maroon/20">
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
                  <span className="text-xs text-gray-600 font-medium truncate w-16 text-center">
                    {other?.full_name?.split(' ')[0]}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Pending Likes */}
      {receivedLikes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-maroon" />
              {receivedLikes.length} people liked you
            </h2>
            <Link to="/likes" className="text-maroon text-sm font-medium">Respond</Link>
          </div>
        </div>
      )}
    </div>
  )
}
