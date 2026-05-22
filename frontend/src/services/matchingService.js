import api from './api'

export const matchingService = {
  discover: (params) => api.get('/matching/discover/', { params }),
  sendLike: (receiverId, message) =>
    api.post('/matching/like/', { receiver_id: receiverId, message }),
  getReceivedLikes: () => api.get('/matching/likes/received/'),
  getSentLikes: () => api.get('/matching/likes/sent/'),
  respondToLike: (likeId, action) =>
    api.post(`/matching/likes/${likeId}/respond/`, { action }),
  getMatches: () => api.get('/matching/matches/'),
}
