from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import generics, status, filters
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema

from .models import Profile, ProfilePhoto
from .serializers import ProfileSerializer, ProfileListSerializer, ProfilePhotoSerializer, ProfileUpdateSerializer
from .filters import ProfileFilter

User = get_user_model()


class MyProfileView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(responses=ProfileSerializer, summary='Get my profile', tags=['Profiles'])
    def get(self, request):
        try:
            profile = request.user.profile
            serializer = ProfileSerializer(profile, context={'request': request})
            return Response(serializer.data)
        except Profile.DoesNotExist:
            return Response({'detail': 'Profile not found. Please create your profile.'}, status=status.HTTP_404_NOT_FOUND)

    @extend_schema(request=ProfileUpdateSerializer, responses=ProfileSerializer, summary='Create my profile', tags=['Profiles'])
    def post(self, request):
        if hasattr(request.user, 'profile'):
            return Response({'detail': 'Profile already exists. Use PATCH to update.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = ProfileUpdateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            profile = serializer.save(user=request.user)
            profile.check_profile_complete()
            return Response(ProfileSerializer(profile, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @extend_schema(request=ProfileUpdateSerializer, responses=ProfileSerializer, summary='Update my profile', tags=['Profiles'])
    def patch(self, request):
        try:
            profile = request.user.profile
        except Profile.DoesNotExist:
            return Response({'detail': 'Profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ProfileUpdateSerializer(profile, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            profile = serializer.save()
            return Response(ProfileSerializer(profile, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProfileFilter
    search_fields = ['user__first_name', 'user__last_name', 'city', 'state', 'occupation', 'caste']
    ordering_fields = ['created_at', 'height', 'date_of_birth']
    ordering = ['-is_premium', '-created_at']

    @extend_schema(summary='List all visible profiles (with filters)', tags=['Profiles'])
    def get_queryset(self):
        user = self.request.user
        # Exclude own profile and already matched/liked profiles
        queryset = Profile.objects.filter(
            is_visible=True,
            is_complete=True,
        ).exclude(user=user).select_related('user').prefetch_related('photos')
        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class ProfileDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileSerializer
    lookup_field = 'user__id'
    lookup_url_kwarg = 'user_id'

    @extend_schema(summary='Get a specific user profile', tags=['Profiles'])
    def get_queryset(self):
        return Profile.objects.filter(
            is_visible=True
        ).select_related('user').prefetch_related('photos')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class ProfilePhotoUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    @extend_schema(request=ProfilePhotoSerializer, summary='Upload a profile photo', tags=['Profiles'])
    def post(self, request):
        try:
            profile = request.user.profile
        except Profile.DoesNotExist:
            return Response({'detail': 'Profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        if profile.photos.count() >= 6:
            return Response({'detail': 'Maximum 6 photos allowed.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = ProfilePhotoSerializer(data=request.data)
        if serializer.is_valid():
            is_first = profile.photos.count() == 0
            photo = serializer.save(profile=profile, is_primary=is_first)
            # Update main profile photo if primary
            if photo.is_primary:
                profile.profile_photo = photo.image
                profile.save(update_fields=['profile_photo'])
            return Response(ProfilePhotoSerializer(photo).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfilePhotoDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(summary='Delete a profile photo', tags=['Profiles'])
    def delete(self, request, photo_id):
        try:
            photo = ProfilePhoto.objects.get(id=photo_id, profile__user=request.user)
        except ProfilePhoto.DoesNotExist:
            return Response({'detail': 'Photo not found.'}, status=status.HTTP_404_NOT_FOUND)
        photo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SetPrimaryPhotoView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(summary='Set a photo as primary', tags=['Profiles'])
    def post(self, request, photo_id):
        try:
            photo = ProfilePhoto.objects.get(id=photo_id, profile__user=request.user)
        except ProfilePhoto.DoesNotExist:
            return Response({'detail': 'Photo not found.'}, status=status.HTTP_404_NOT_FOUND)
        photo.is_primary = True
        photo.save()
        # Update main profile photo
        photo.profile.profile_photo = photo.image
        photo.profile.save(update_fields=['profile_photo'])
        return Response({'detail': 'Primary photo updated.'})


class UpdateLocationView(APIView):
    """Update the current user's live GPS location."""
    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary='Update live GPS location',
        tags=['Profiles'],
        request={'application/json': {
            'type': 'object',
            'properties': {
                'latitude': {'type': 'number'},
                'longitude': {'type': 'number'},
            },
            'required': ['latitude', 'longitude'],
        }},
    )
    def post(self, request):
        try:
            profile = request.user.profile
        except Profile.DoesNotExist:
            return Response({'detail': 'Profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            lat = float(request.data['latitude'])
            lng = float(request.data['longitude'])
        except (KeyError, TypeError, ValueError):
            return Response({'detail': 'latitude and longitude are required numbers.'}, status=status.HTTP_400_BAD_REQUEST)

        if not (-90 <= lat <= 90) or not (-180 <= lng <= 180):
            return Response({'detail': 'Coordinates out of valid range.'}, status=status.HTTP_400_BAD_REQUEST)

        profile.live_lat = lat
        profile.live_lng = lng
        profile.live_location_updated_at = timezone.now()
        profile.save(update_fields=['live_lat', 'live_lng', 'live_location_updated_at'])
        return Response({'detail': 'Location updated.', 'latitude': lat, 'longitude': lng})
