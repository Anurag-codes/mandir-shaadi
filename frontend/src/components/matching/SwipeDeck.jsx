import { useState, useRef } from 'react'
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion'
import { Heart, X, MapPin, GraduationCap, Briefcase, ChevronUp } from 'lucide-react'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${MEDIA_URL}${path}`
}

function SwipeCard({ profile, onSwipeLeft, onSwipeRight, isTop }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 0, 300], [-25, 0, 25])
  const opacity = useTransform(x, [-300, -200, 0, 200, 300], [0, 1, 1, 1, 0])
  const likeOpacity = useTransform(x, [0, 100], [0, 1])
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0])
  const controls = useAnimation()
  const [showDetail, setShowDetail] = useState(false)

  const photo = profile?.profile_photo
    ? getPhotoUrl(profile.profile_photo)
    : profile?.photos?.[0]?.image
    ? getPhotoUrl(profile.photos[0].image)
    : null

  const handleDragEnd = async (_, info) => {
    const threshold = 150
    if (info.offset.x > threshold) {
      await controls.start({ x: 600, opacity: 0, rotate: 30 })
      onSwipeRight?.(profile)
    } else if (info.offset.x < -threshold) {
      await controls.start({ x: -600, opacity: 0, rotate: -30 })
      onSwipeLeft?.(profile)
    } else {
      controls.start({ x: 0, rotate: 0 })
    }
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <motion.div
      className="swipe-card select-none"
      style={{ x, rotate, opacity }}
      animate={controls}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      whileTap={{ cursor: 'grabbing' }}
    >
      {/* LIKE indicator */}
      <motion.div
        className="swipe-like-indicator"
        style={{ opacity: likeOpacity }}
      >
        LIKE ❤️
      </motion.div>

      {/* NOPE indicator */}
      <motion.div
        className="swipe-nope-indicator"
        style={{ opacity: nopeOpacity }}
      >
        NOPE ✕
      </motion.div>

      {/* Photo */}
      <div className="relative w-full h-full">
        {photo ? (
          <img
            src={photo}
            alt={profile?.full_name}
            className="w-full h-full object-cover pointer-events-none"
            draggable={false}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-maroon/10 to-gold/10 flex items-center justify-center">
            <span className="text-7xl font-bold text-maroon/20">{initials}</span>
          </div>
        )}

        {/* Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Profile info overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-white font-bold text-2xl">
                {profile?.full_name}, {profile?.age}
              </h2>
              {profile?.city && (
                <p className="text-white/80 flex items-center gap-1 mt-1">
                  <MapPin className="w-4 h-4" />
                  {profile.city}, {profile.state}
                </p>
              )}
              <div className="flex flex-wrap gap-2 mt-2">
                {profile?.religion && (
                  <span className="bg-white/20 backdrop-blur text-white text-xs px-2 py-1 rounded-full capitalize">
                    {profile.religion}
                  </span>
                )}
                {profile?.education && (
                  <span className="bg-white/20 backdrop-blur text-white text-xs px-2 py-1 rounded-full">
                    <GraduationCap className="w-3 h-3 inline mr-1" />
                    {profile.education.replace('_', ' ')}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => setShowDetail(!showDetail)}
              className="bg-white/20 backdrop-blur rounded-full p-2 text-white hover:bg-white/30"
            >
              <ChevronUp className={`w-5 h-5 transition-transform ${showDetail ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Expandable detail */}
          {showDetail && profile?.about_me && (
            <div className="mt-3 bg-white/10 backdrop-blur rounded-xl p-3">
              <p className="text-white/90 text-sm line-clamp-3">{profile.about_me}</p>
              <div className="flex gap-3 mt-2 text-white/80 text-xs">
                {profile.occupation && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3 h-3" />{profile.occupation}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default function SwipeDeck({ profiles, onSwipeLeft, onSwipeRight, isLoading }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-maroon/20 border-t-maroon rounded-full animate-spin mx-auto" />
          <p className="text-gray-500">Finding your matches...</p>
        </div>
      </div>
    )
  }

  if (!profiles || profiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
        <div className="w-20 h-20 bg-maroon/10 rounded-full flex items-center justify-center">
          <Heart className="w-10 h-10 text-maroon/40" />
        </div>
        <h3 className="text-xl font-bold text-gray-700">No more profiles</h3>
        <p className="text-gray-500">Check back later or adjust your filters to find more matches.</p>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      {/* Render top 3 cards in stack */}
      {profiles.slice(0, 3).map((profile, index) => (
        <div
          key={profile.user_id || profile.id}
          className="absolute inset-0"
          style={{
            zIndex: 3 - index,
            transform: `scale(${1 - index * 0.04}) translateY(${index * 12}px)`,
            transition: 'transform 0.3s ease',
          }}
        >
          <SwipeCard
            profile={profile}
            onSwipeLeft={onSwipeLeft}
            onSwipeRight={onSwipeRight}
            isTop={index === 0}
          />
        </div>
      ))}
    </div>
  )
}
