import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, X, SlidersHorizontal, Grid3X3, Layers } from 'lucide-react'
import { matchingService } from '../services/matchingService'
import { setDiscoverProfiles, removeTopCard } from '../store/matchingSlice'
import { selectDiscoverProfiles, selectMatchingLoading } from '../store/matchingSlice'
import SwipeDeck from '../components/matching/SwipeDeck'
import LikeModal from '../components/matching/LikeModal'
import ProfileCard from '../components/profile/ProfileCard'
import FilterPanel from '../components/filters/FilterPanel'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

export default function Discover() {
  const dispatch = useDispatch()
  const profiles = useSelector(selectDiscoverProfiles)
  const [isLoading, setIsLoading] = useState(true)
  const [view, setView] = useState('swipe') // 'swipe' | 'grid'
  const [showFilters, setShowFilters] = useState(false)
  const [activeFilters, setActiveFilters] = useState({})
  const [likeTarget, setLikeTarget] = useState(null)
  const [swipeAnimation, setSwipeAnimation] = useState(null) // 'like' | 'pass'

  const loadProfiles = async (filters = {}) => {
    setIsLoading(true)
    try {
      const res = await matchingService.discover(filters)
      dispatch(setDiscoverProfiles(res.data.results || res.data))
    } catch {
      toast.error('Failed to load profiles.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadProfiles(activeFilters)
  }, [])

  const handleSwipeRight = (profile) => {
    setSwipeAnimation('like')
    setTimeout(() => setSwipeAnimation(null), 800)
    dispatch(removeTopCard())
    setLikeTarget(profile)
  }

  const handleSwipeLeft = (profile) => {
    setSwipeAnimation('pass')
    setTimeout(() => setSwipeAnimation(null), 800)
    dispatch(removeTopCard())
  }

  const handleLikeConfirm = async (profile, message) => {
    setLikeTarget(null)
    try {
      await matchingService.sendLike(profile.user_id, message)
      toast.success(`Interest sent to ${profile.full_name}! 💌`)
    } catch (err) {
      const msg = err.response?.data?.non_field_errors?.[0] || 'Failed to send interest.'
      toast.error(msg)
    }
  }

  const handleApplyFilters = (filters) => {
    setActiveFilters(filters)
    loadProfiles(filters)
  }

  const topProfile = profiles[0]

  return (
    <div className="h-screen flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 flex-shrink-0">
        <h1 className="font-serif font-bold text-xl text-gray-900">Discover</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView(view === 'swipe' ? 'grid' : 'swipe')}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            {view === 'swipe' ? <Grid3X3 className="w-4 h-4 text-gray-700" /> : <Layers className="w-4 h-4 text-gray-700" />}
          </button>
          <button
            onClick={() => setShowFilters(true)}
            className={`p-2 rounded-xl transition-colors relative ${Object.keys(activeFilters).length > 0 ? 'bg-maroon text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {Object.keys(activeFilters).length > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-gold rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* Swipe animation overlay */}
      <AnimatePresence>
        {swipeAnimation && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
          >
            <div className={`text-6xl font-black rounded-2xl px-8 py-4 border-4 ${
              swipeAnimation === 'like'
                ? 'text-green-500 border-green-500 rotate-[-15deg]'
                : 'text-red-500 border-red-500 rotate-[15deg]'
            }`}>
              {swipeAnimation === 'like' ? '❤️ LIKED' : '✕ PASSED'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      {view === 'swipe' ? (
        <div className="flex-1 relative p-4 overflow-hidden">
          <SwipeDeck
            profiles={profiles}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={handleSwipeRight}
            isLoading={isLoading}
          />

          {/* Action buttons */}
          {!isLoading && profiles.length > 0 && (
            <div className="absolute bottom-6 left-0 right-0 flex items-center justify-center gap-6">
              <button
                onClick={() => handleSwipeLeft(profiles[0])}
                className="w-14 h-14 bg-white rounded-full shadow-lg flex items-center justify-center border-2 border-gray-200 hover:border-red-300 hover:shadow-xl active:scale-90 transition-all"
              >
                <X className="w-7 h-7 text-red-400" />
              </button>
              <button
                onClick={() => handleSwipeRight(profiles[0])}
                className="w-16 h-16 bg-maroon rounded-full shadow-lg flex items-center justify-center hover:bg-maroon-dark hover:shadow-xl active:scale-90 transition-all"
              >
                <Heart className="w-7 h-7 text-white fill-white" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-maroon/20 border-t-maroon rounded-full animate-spin" />
            </div>
          ) : profiles.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Heart className="w-12 h-12 text-maroon/20 mx-auto mb-3" />
              <p>No profiles found. Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {profiles.map((profile) => (
                <ProfileCard
                  key={profile.user_id}
                  profile={profile}
                  onLike={() => setLikeTarget(profile)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Like Modal */}
      {likeTarget && (
        <LikeModal
          profile={likeTarget}
          onConfirm={handleLikeConfirm}
          onCancel={() => {
            setLikeTarget(null)
            if (view === 'swipe') dispatch(removeTopCard())
          }}
        />
      )}

      {/* Filter Panel */}
      {showFilters && (
        <FilterPanel
          onApply={handleApplyFilters}
          onClose={() => setShowFilters(false)}
          initialFilters={activeFilters}
        />
      )}
    </div>
  )
}
