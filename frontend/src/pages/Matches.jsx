import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { MessageCircle, MapPin, GraduationCap, Star } from 'lucide-react'
import { matchingService } from '../services/matchingService'
import { setMatches } from '../store/matchingSlice'
import { selectMatches, selectMatchingLoading } from '../store/matchingSlice'
import Loader from '../components/common/Loader'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${MEDIA_URL}${path}`
}

export default function Matches() {
  const dispatch = useDispatch()
  const matches = useSelector(selectMatches)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    matchingService.getMatches()
      .then((res) => dispatch(setMatches(res.data.results || res.data)))
      .finally(() => setIsLoading(false))
  }, [dispatch])

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader text="Loading matches..." />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-6">
        <Star className="w-5 h-5 text-gold fill-gold" />
        <h1 className="font-bold text-xl text-gray-900">Your Matches</h1>
        <span className="ml-auto bg-maroon/10 text-maroon text-sm font-medium px-2.5 py-1 rounded-full">
          {matches.length}
        </span>
      </div>

      {matches.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="w-10 h-10 text-gold/40" />
          </div>
          <h3 className="font-bold text-gray-700 text-lg mb-2">No matches yet</h3>
          <p className="text-gray-500 mb-6">Accept likes you receive or discover new profiles to match!</p>
          <Link to="/likes" className="btn-primary inline-flex items-center gap-2">
            View Received Likes
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => {
            const other = match.other_user_profile
            const photoUrl = getPhotoUrl(other?.profile_photo || other?.photos?.[0]?.image)
            const initials = other?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'

            return (
              <div key={match.id} className="card flex items-center gap-4 hover:shadow-md transition-shadow">
                {/* Photo */}
                <div className="w-16 h-16 rounded-full overflow-hidden bg-maroon/10 flex-shrink-0">
                  {photoUrl ? (
                    <img src={photoUrl} alt={other?.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-bold text-maroon">{initials}</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate">
                    {other?.full_name}, {other?.age}
                  </h3>
                  {other?.city && (
                    <p className="text-sm text-gray-500 flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      {other.city}, {other.state}
                    </p>
                  )}
                  {other?.occupation && (
                    <p className="text-sm text-gray-500 flex items-center gap-1 truncate">
                      <GraduationCap className="w-3 h-3 flex-shrink-0" />
                      {other.occupation}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    {match.unread_count > 0 && (
                      <span className="bg-maroon text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                        {match.unread_count} new
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      Matched {new Date(match.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>

                {/* Chat button */}
                <Link
                  to={`/chat/${match.conversation_id}`}
                  className="w-10 h-10 bg-maroon/10 rounded-full flex items-center justify-center hover:bg-maroon hover:text-white transition-all flex-shrink-0 group"
                >
                  <MessageCircle className="w-5 h-5 text-maroon group-hover:text-white" />
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
