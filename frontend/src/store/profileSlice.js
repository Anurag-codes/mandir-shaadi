import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  myProfile: null,
  profiles: [],
  selectedProfile: null,
  isLoading: false,
  error: null,
  pagination: { count: 0, next: null, previous: null },
}

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setMyProfile: (state, action) => {
      state.myProfile = action.payload
    },
    setProfiles: (state, action) => {
      state.profiles = action.payload.results || action.payload
      state.pagination = {
        count: action.payload.count || 0,
        next: action.payload.next || null,
        previous: action.payload.previous || null,
      }
    },
    appendProfiles: (state, action) => {
      const newProfiles = action.payload.results || action.payload
      state.profiles = [...state.profiles, ...newProfiles]
      state.pagination = {
        count: action.payload.count || 0,
        next: action.payload.next || null,
        previous: action.payload.previous || null,
      }
    },
    setSelectedProfile: (state, action) => {
      state.selectedProfile = action.payload
    },
    updateMyProfile: (state, action) => {
      state.myProfile = { ...state.myProfile, ...action.payload }
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const {
  setMyProfile, setProfiles, appendProfiles, setSelectedProfile,
  updateMyProfile, setLoading, setError
} = profileSlice.actions

export const selectMyProfile = (state) => state.profile.myProfile
export const selectProfiles = (state) => state.profile.profiles
export const selectProfileLoading = (state) => state.profile.isLoading

export default profileSlice.reducer
