import api from './api'

export const profileService = {
  getMyProfile: () => api.get('/profiles/me/'),
  updateLocation: (latitude, longitude) =>
    api.post('/profiles/location/', { latitude, longitude }),
  createProfile: (data) => {
    const formData = toFormData(data)
    return api.post('/profiles/me/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  updateProfile: (data) => {
    const hasFile = data.profile_photo instanceof File
    if (hasFile) {
      const formData = toFormData(data)
      return api.patch('/profiles/me/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    }
    return api.patch('/profiles/me/', data)
  },
  getProfiles: (params) => api.get('/profiles/', { params }),
  getProfile: (userId) => api.get(`/profiles/${userId}/`),
  uploadPhoto: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.post('/profiles/photos/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  deletePhoto: (photoId) => api.delete(`/profiles/photos/${photoId}/delete/`),
  setPrimaryPhoto: (photoId) => api.post(`/profiles/photos/${photoId}/set-primary/`),
}

function toFormData(data) {
  const formData = new FormData()
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value)
    }
  })
  return formData
}
