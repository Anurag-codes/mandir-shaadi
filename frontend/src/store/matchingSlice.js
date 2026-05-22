import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  discoverProfiles: [],
  discoverIndex: 0,
  receivedLikes: [],
  sentLikes: [],
  matches: [],
  isLoading: false,
  error: null,
}

const matchingSlice = createSlice({
  name: 'matching',
  initialState,
  reducers: {
    setDiscoverProfiles: (state, action) => {
      state.discoverProfiles = action.payload
      state.discoverIndex = 0
    },
    appendDiscoverProfiles: (state, action) => {
      state.discoverProfiles = [...state.discoverProfiles, ...action.payload]
    },
    removeTopCard: (state) => {
      state.discoverProfiles = state.discoverProfiles.slice(1)
    },
    setReceivedLikes: (state, action) => {
      state.receivedLikes = action.payload
    },
    removeReceivedLike: (state, action) => {
      state.receivedLikes = state.receivedLikes.filter((l) => l.id !== action.payload)
    },
    setSentLikes: (state, action) => {
      state.sentLikes = action.payload
    },
    setMatches: (state, action) => {
      state.matches = action.payload
    },
    addMatch: (state, action) => {
      state.matches = [action.payload, ...state.matches]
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
  setDiscoverProfiles, appendDiscoverProfiles, removeTopCard,
  setReceivedLikes, removeReceivedLike, setSentLikes,
  setMatches, addMatch, setLoading, setError,
} = matchingSlice.actions

export const selectDiscoverProfiles = (state) => state.matching.discoverProfiles
export const selectReceivedLikes = (state) => state.matching.receivedLikes
export const selectMatches = (state) => state.matching.matches
export const selectMatchingLoading = (state) => state.matching.isLoading

export default matchingSlice.reducer
