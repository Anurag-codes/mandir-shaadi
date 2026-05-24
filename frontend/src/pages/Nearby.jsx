import { useState, useEffect, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import {
  MapPin, Navigation, RefreshCw, SlidersHorizontal,
  Heart, X, Wifi, WifiOff, Users
} from 'lucide-react'
import { matchingService } from '../services/matchingService'
import { profileService } from '../services/profileService'
import LikeModal from '../components/matching/LikeModal'
import Loader from '../components/common/Loader'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${MEDIA_URL}${path}`
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km} km`
}

const RADIUS_OPTIONS = [
  { label: 'Same room', value: 0.1 },
  { label: '500 m', value: 0.5 },
  { label: '1 km', value: 1 },
  { label: '5 km', value: 5 },
  { label: '10 km', value: 10 },
  { label: '25 km', value: 25 },
  { label: '50 km', value: 50 },
]

function DistanceBadge({ km }) {
  const isVeryClose = km < 0.1
  const isClose = km < 1

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
      isVeryClose ? 'bg-green-100 text-green-700' :
      isClose ? 'bg-blue-100 text-blue-700' :
      'bg-gray-100 text-gray-600'
    }`}>
      <MapPin className="w-2.5 h-2.5" />
      {formatDistance(km)}
    </span>
  )
}

function NearbyCard({ profile, onLike }) {
  const photoUrl = getPhotoUrl(profile.profile_photo || profile.photos?.[0]?.image)
  const initials = profile.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="card flex items-center gap-4 hover:shadow-md transition-shadow"
    >
      {/* Photo */}
      <div className="w-16 h-16 rounded-full overflow-hidden bg-maroon/10 flex-shrink-0">
        {photoUrl ? (
          <img src={photoUrl} alt={profile.full_name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-bold text-maroon">
            {initials}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-bold text-gray-900 truncate">
            {profile.full_name}{profile.age ? `, ${profile.age}` : ''}
          </h3>
          <DistanceBadge km={profile.distance_km} />
        </div>
        {profile.occupation && (
          <p className="text-sm text-gray-500 truncate">{profile.occupation}</p>
        )}
        {profile.about_me && (
          <p className="text-xs text-gray-400 truncate mt-0.5">{profile.about_me}</p>
        )}
        {profile.like_status && (
          <span className={`text-xs font-medium mt-0.5 inline-block ${
            profile.like_status === 'accepted' ? 'text-green-600' :
            profile.like_status === 'pending' ? 'text-yellow-600' :
            'text-gray-400'
          }`}>
            {profile.like_status === 'accepted' ? '✓ Matched' :
             profile.like_status === 'pending' ? '⏳ Interest sent' :
             ''}
          </span>
        )}
      </div>

      {/* Like button */}
      {profile.like_status !== 'accepted' && (
        <button
          onClick={() => onLike(profile)}
          className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
            profile.like_status === 'pending'
              ? 'bg-gray-100 text-gray-400 cursor-default'
              : 'bg-maroon/10 hover:bg-maroon hover:text-white text-maroon active:scale-90'
          }`}
          disabled={profile.like_status === 'pending'}
        >
          <Heart className={`w-4 h-4 ${profile.like_status === 'pending' ? '' : 'group-hover:fill-white'}`} />
        </button>
      )}
    </motion.div>
  )
}

export default function Nearby() {
  const dispatch = useDispatch()
  const [location, setLocation] = useState(null)          // { lat, lng }
  const [locationError, setLocationError] = useState(null)
  const [isLocating, setIsLocating] = useState(false)
  const [profiles, setProfiles] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [radius, setRadius] = useState(1)                  // km
  const [likeTarget, setLikeTarget] = useState(null)
  const [showRadiusPicker, setShowRadiusPicker] = useState(false)
  const [locationWatchId, setLocationWatchId] = useState(null)

  const fetchNearby = useCallback(async (lat, lng, r = radius) => {
    setIsLoading(true)
    try {
      const res = await matchingService.nearby(lat, lng, r)
      setProfiles(res.data.results || res.data)
    } catch {
      toast.error('Failed to load nearby profiles.')
    } finally {
      setIsLoading(false)
    }
  }, [radius])

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.')
      return
    }
    setIsLocating(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setLocation({ lat, lng })
        setIsLocating(false)

        // Push live location to backend silently
        profileService.updateLocation(lat, lng).catch(() => {})

        fetchNearby(lat, lng, radius)
      },
      (err) => {
        setIsLocating(false)
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setLocationError('Location permission denied. Please enable it in your browser settings.')
            break
          case err.POSITION_UNAVAILABLE:
            setLocationError('Location unavailable. Try again.')
            break
          default:
            setLocationError('Could not get your location.')
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    )
  }, [radius, fetchNearby])

  // Request location on mount
  useEffect(() => {
    requestLocation()
    return () => {
      if (locationWatchId) navigator.geolocation.clearWatch(locationWatchId)
    }
  }, [])

  const handleRadiusChange = (r) => {
    setRadius(r)
    setShowRadiusPicker(false)
    if (location) fetchNearby(location.lat, location.lng, r)
  }

  const handleLikeConfirm = async (profile, message) => {
    setLikeTarget(null)
    try {
      await matchingService.sendLike(profile.user_id, message)
      toast.success(`Interest sent to ${profile.full_name}! 💌`)
      // Update local like_status to pending
      setProfiles((prev) =>
        prev.map((p) => p.user_id === profile.user_id ? { ...p, like_status: 'pending' } : p)
      )
    } catch (err) {
      const msg = err.response?.data?.non_field_errors?.[0] || 'Failed to send interest.'
      toast.error(msg)
    }
  }

  const selectedRadius = RADIUS_OPTIONS.find(o => o.value === radius)

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Navigation className="w-5 h-5 text-maroon" />
          <h1 className="font-bold text-xl text-gray-900">Nearby</h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Radius picker */}
          <div className="relative">
            <button
              onClick={() => setShowRadiusPicker(!showRadiusPicker)}
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 rounded-xl px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {selectedRadius?.label || `${radius} km`}
            </button>
            <AnimatePresence>
              {showRadiusPicker && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  className="absolute right-0 top-10 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50 w-40"
                >
                  {RADIUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleRadiusChange(opt.value)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                        radius === opt.value ? 'bg-maroon text-white' : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Refresh */}
          <button
            onClick={requestLocation}
            disabled={isLocating}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-gray-700 ${isLocating ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Location status */}
      <div className={`flex items-center gap-2 text-xs mb-5 ${location ? 'text-green-600' : 'text-gray-400'}`}>
        {location ? (
          <>
            <Wifi className="w-3.5 h-3.5" />
            <span>Showing profiles within <strong>{selectedRadius?.label || `${radius} km`}</strong></span>
          </>
        ) : (
          <>
            <WifiOff className="w-3.5 h-3.5" />
            <span>Waiting for location…</span>
          </>
        )}
      </div>

      {/* Error state */}
      {locationError && !location && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center mb-6">
          <MapPin className="w-10 h-10 text-red-300 mx-auto mb-2" />
          <p className="font-semibold text-red-700 mb-1">Location access needed</p>
          <p className="text-sm text-red-500 mb-4">{locationError}</p>
          <button onClick={requestLocation} className="btn-primary text-sm">
            Try Again
          </button>
        </div>
      )}

      {/* Locating spinner */}
      {isLocating && (
        <div className="flex flex-col items-center py-12 text-center">
          <div className="w-14 h-14 bg-maroon/10 rounded-full flex items-center justify-center mb-3 animate-pulse">
            <Navigation className="w-7 h-7 text-maroon" />
          </div>
          <p className="font-medium text-gray-700">Getting your location…</p>
          <p className="text-sm text-gray-400 mt-1">Please allow location access</p>
        </div>
      )}

      {/* Loading profiles */}
      {!isLocating && isLoading && (
        <div className="flex justify-center py-10">
          <Loader text="Finding people nearby…" />
        </div>
      )}

      {/* Empty state */}
      {!isLocating && !isLoading && location && profiles.length === 0 && (
        <div className="text-center py-14">
          <div className="w-20 h-20 bg-maroon/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-10 h-10 text-maroon/20" />
          </div>
          <h3 className="font-bold text-gray-700 text-lg mb-2">No one nearby</h3>
          <p className="text-gray-500 text-sm mb-5">
            No profiles found within {selectedRadius?.label || `${radius} km`}.<br />
            Try expanding the radius.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {RADIUS_OPTIONS.filter(o => o.value > radius).slice(0, 3).map(opt => (
              <button
                key={opt.value}
                onClick={() => handleRadiusChange(opt.value)}
                className="px-4 py-2 border-2 border-maroon/30 rounded-xl text-sm font-medium text-maroon hover:bg-maroon hover:text-white transition-all"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Profile list */}
      {!isLocating && !isLoading && profiles.length > 0 && (
        <>
          <p className="text-xs text-gray-400 mb-3">
            {profiles.length} {profiles.length === 1 ? 'person' : 'people'} nearby
          </p>
          <div className="space-y-3">
            <AnimatePresence>
              {profiles.map((profile) => (
                <NearbyCard
                  key={profile.user_id}
                  profile={profile}
                  onLike={setLikeTarget}
                />
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Like modal */}
      {likeTarget && (
        <LikeModal
          profile={likeTarget}
          onConfirm={handleLikeConfirm}
          onCancel={() => setLikeTarget(null)}
        />
      )}

      {/* Backdrop for radius picker */}
      {showRadiusPicker && (
        <div className="fixed inset-0 z-40" onClick={() => setShowRadiusPicker(false)} />
      )}
    </div>
  )
}
