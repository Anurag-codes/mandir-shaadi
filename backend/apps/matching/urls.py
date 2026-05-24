from django.urls import path
from . import views

urlpatterns = [
    path('like/', views.SendLikeView.as_view(), name='send-like'),
    path('likes/received/', views.ReceivedLikesView.as_view(), name='received-likes'),
    path('likes/sent/', views.SentLikesView.as_view(), name='sent-likes'),
    path('likes/<int:like_id>/respond/', views.RespondLikeView.as_view(), name='respond-like'),
    path('matches/', views.MatchListView.as_view(), name='match-list'),
    path('discover/', views.DiscoverProfilesView.as_view(), name='discover'),
    path('nearby/', views.NearbyView.as_view(), name='nearby'),
]
