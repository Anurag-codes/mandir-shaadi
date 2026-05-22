import { createSlice } from '@reduxjs/toolkit'

const getStoredAuth = () => {
  try {
    const stored = localStorage.getItem('shaadi_auth')
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

const storedAuth = getStoredAuth()

const initialState = {
  user: storedAuth?.user || null,
  accessToken: storedAuth?.accessToken || null,
  refreshToken: storedAuth?.refreshToken || null,
  isAuthenticated: !!storedAuth?.accessToken,
  isLoading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      const { user, access, refresh } = action.payload
      state.user = user
      state.accessToken = access
      state.refreshToken = refresh
      state.isAuthenticated = true
      state.error = null
      localStorage.setItem('shaadi_auth', JSON.stringify({
        user,
        accessToken: access,
        refreshToken: refresh,
      }))
    },
    logout: (state) => {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.isAuthenticated = false
      state.error = null
      localStorage.removeItem('shaadi_auth')
    },
    setTokens: (state, action) => {
      const { accessToken, refreshToken } = action.payload
      state.accessToken = accessToken
      if (refreshToken) state.refreshToken = refreshToken
      const stored = getStoredAuth()
      if (stored) {
        localStorage.setItem('shaadi_auth', JSON.stringify({
          ...stored,
          accessToken,
          refreshToken: refreshToken || stored.refreshToken,
        }))
      }
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload }
      const stored = getStoredAuth()
      if (stored) {
        localStorage.setItem('shaadi_auth', JSON.stringify({
          ...stored,
          user: { ...stored.user, ...action.payload },
        }))
      }
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const { loginSuccess, logout, setTokens, updateUser, setLoading, setError } = authSlice.actions

export const selectAuth = (state) => state.auth
export const selectUser = (state) => state.auth.user
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated

export default authSlice.reducer
