from django.urls import path
from . import views

urlpatterns = [
    path('me/', views.MyProfileView.as_view(), name='profile-me'),
    path('location/', views.UpdateLocationView.as_view(), name='profile-location'),
    path('', views.ProfileListView.as_view(), name='profile-list'),
    path('<uuid:user_id>/', views.ProfileDetailView.as_view(), name='profile-detail'),
    path('photos/upload/', views.ProfilePhotoUploadView.as_view(), name='photo-upload'),
    path('photos/<int:photo_id>/delete/', views.ProfilePhotoDeleteView.as_view(), name='photo-delete'),
    path('photos/<int:photo_id>/set-primary/', views.SetPrimaryPhotoView.as_view(), name='photo-set-primary'),
]
