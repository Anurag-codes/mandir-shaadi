import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectIsAuthenticated } from '../../store/authSlice'
import Navbar from './Navbar'

export default function ProtectedRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="md:pt-0 pb-20 md:pb-0">
        <Outlet />
      </main>
    </div>
  )
}
