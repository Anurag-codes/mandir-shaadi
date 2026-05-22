import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { loginSuccess, logout, selectAuth, selectUser } from '../store/authSlice'
import { authService } from '../services/authService'
import toast from 'react-hot-toast'

export function useAuth() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const auth = useSelector(selectAuth)
  const user = useSelector(selectUser)

  const login = async (email, password) => {
    try {
      const response = await authService.login({ email, password })
      dispatch(loginSuccess(response.data))
      toast.success('Welcome back!')
      // Redirect based on profile completeness
      if (response.data.user.profile_complete) {
        navigate('/discover')
      } else {
        navigate('/profile/setup')
      }
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed. Please try again.'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const register = async (data) => {
    try {
      const response = await authService.register(data)
      dispatch(loginSuccess(response.data))
      toast.success('Account created successfully!')
      navigate('/profile/setup')
      return { success: true }
    } catch (error) {
      const errors = error.response?.data
      const message = typeof errors === 'object'
        ? Object.values(errors).flat().join(' ')
        : 'Registration failed.'
      toast.error(message)
      return { success: false, error: errors }
    }
  }

  const logoutUser = async () => {
    try {
      if (auth.refreshToken) {
        await authService.logout(auth.refreshToken)
      }
    } catch {
      // Ignore errors during logout
    } finally {
      dispatch(logout())
      navigate('/')
      toast.success('Logged out successfully.')
    }
  }

  return {
    user,
    isAuthenticated: auth.isAuthenticated,
    accessToken: auth.accessToken,
    login,
    register,
    logout: logoutUser,
  }
}
