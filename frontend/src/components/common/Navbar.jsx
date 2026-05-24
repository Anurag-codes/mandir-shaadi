import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Heart, Search, MessageCircle, User, LogOut, Home, Star, Navigation } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { selectUser } from '../../store/authSlice'
import { selectConversations } from '../../store/chatSlice'
import { selectReceivedLikes } from '../../store/matchingSlice'

export default function Navbar() {
  const location = useLocation()
  const { logout } = useAuth()
  const user = useSelector(selectUser)
  const conversations = useSelector(selectConversations)
  const receivedLikes = useSelector(selectReceivedLikes)

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0)
  const pendingLikes = receivedLikes.length

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Home' },
    { path: '/discover', icon: Search, label: 'Discover' },
    { path: '/nearby', icon: Navigation, label: 'Nearby' },
    { path: '/likes', icon: Heart, label: 'Likes', badge: pendingLikes },
    { path: '/matches', icon: Star, label: 'Matches' },
    { path: '/chat', icon: MessageCircle, label: 'Chat', badge: totalUnread },
  ]

  return (
    <>
      {/* Top bar (desktop) */}
      <header className="hidden md:flex fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm h-16 items-center px-6">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-maroon rounded-full flex items-center justify-center">
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="font-serif font-bold text-xl text-maroon">Shaadi</span>
        </Link>

        <nav className="flex items-center gap-1 mx-auto">
          {navItems.map(({ path, icon: Icon, label, badge }) => (
            <Link
              key={path}
              to={path}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                location.pathname.startsWith(path)
                  ? 'bg-maroon/10 text-maroon'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
              {badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-maroon text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/profile/edit" className="flex items-center gap-2 text-sm text-gray-700 hover:text-maroon">
            <div className="w-8 h-8 rounded-full bg-maroon/10 flex items-center justify-center overflow-hidden">
              <User className="w-4 h-4 text-maroon" />
            </div>
            <span className="font-medium">{user?.first_name}</span>
          </Link>
          <button
            onClick={logout}
            className="p-2 rounded-xl text-gray-500 hover:text-maroon hover:bg-gray-100 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Bottom navigation (mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 px-2 pb-safe">
        <div className="flex items-center justify-around py-2">
          {navItems.map(({ path, icon: Icon, label, badge }) => (
            <Link
              key={path}
              to={path}
              className={`nav-link relative px-3 py-1 ${
                location.pathname.startsWith(path) ? 'active' : ''
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {badge > 0 && (
                  <span className="absolute -top-2 -right-2 bg-maroon text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </div>
              <span>{label}</span>
            </Link>
          ))}
          <Link to="/profile/edit" className="nav-link px-3 py-1">
            <User className="w-5 h-5" />
            <span>Profile</span>
          </Link>
        </div>
      </nav>

      {/* Desktop content padding */}
      <div className="hidden md:block h-16" />
    </>
  )
}
