import { MapPin, GraduationCap, Briefcase, Heart, Star } from 'lucide-react'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${MEDIA_URL}${path}`
}

export default function ProfileCard({ profile, onLike, onView, compact = false }) {
  const photo = profile?.profile_photo
    ? getPhotoUrl(profile.profile_photo)
    : profile?.photos?.[0]?.image
    ? getPhotoUrl(profile.photos[0].image)
    : null

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <div
      className="profile-card cursor-pointer group"
      onClick={() => onView?.(profile)}
    >
      {/* Photo */}
      <div className="relative aspect-[3/4] bg-gradient-to-br from-maroon/10 to-gold/10 overflow-hidden">
        {photo ? (
          <img
            src={photo}
            alt={profile.full_name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl font-bold text-maroon/30">{initials}</span>
          </div>
        )}

        {/* Premium badge */}
        {profile?.is_premium && (
          <div className="absolute top-3 left-3 bg-gold text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
            <Star className="w-3 h-3 fill-white" />
            Premium
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Name & age overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-white font-bold text-lg leading-tight">
            {profile?.full_name}, {profile?.age}
          </h3>
          {profile?.city && (
            <p className="text-white/80 text-sm flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {profile.city}, {profile.state}
            </p>
          )}
        </div>
      </div>

      {/* Details */}
      {!compact && (
        <div className="p-4 space-y-2">
          <div className="flex flex-wrap gap-2">
            {profile?.religion && (
              <span className="badge bg-maroon/10 text-maroon capitalize">{profile.religion}</span>
            )}
            {profile?.marital_status && (
              <span className="badge bg-gray-100 text-gray-600 capitalize">
                {profile.marital_status.replace('_', ' ')}
              </span>
            )}
          </div>

          {profile?.education && (
            <p className="text-sm text-gray-600 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-maroon flex-shrink-0" />
              {profile.education.replace('_', ' ')}
            </p>
          )}
          {profile?.occupation && (
            <p className="text-sm text-gray-600 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-maroon flex-shrink-0" />
              {profile.occupation}
            </p>
          )}

          {onLike && (
            <button
              onClick={(e) => { e.stopPropagation(); onLike(profile) }}
              className="w-full mt-3 btn-primary py-2 text-sm flex items-center justify-center gap-2"
            >
              <Heart className="w-4 h-4" />
              Send Interest
            </button>
          )}
        </div>
      )}
    </div>
  )
}
