from django.db import models as django_models
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from .models import Like, Match
from .serializers import LikeSerializer, MatchSerializer


class SendLikeView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=LikeSerializer,
        responses={201: LikeSerializer},
        summary='Send a like (swipe right) with a message',
        tags=['Matching']
    )
    def post(self, request):
        serializer = LikeSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            like = serializer.save()
            return Response(LikeSerializer(like, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ReceivedLikesView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = LikeSerializer

    @extend_schema(summary='Get all received likes (pending)', tags=['Matching'])
    def get_queryset(self):
        return Like.objects.filter(
            receiver=self.request.user,
            status=Like.STATUS_PENDING
        ).select_related('sender', 'sender__profile').prefetch_related('sender__profile__photos')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class SentLikesView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = LikeSerializer

    @extend_schema(summary='Get all likes sent by current user', tags=['Matching'])
    def get_queryset(self):
        return Like.objects.filter(
            sender=self.request.user
        ).select_related('receiver', 'receiver__profile').prefetch_related('receiver__profile__photos')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class RespondLikeView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary='Accept or reject a received like',
        tags=['Matching'],
        request={'application/json': {'type': 'object', 'properties': {'action': {'type': 'string', 'enum': ['accept', 'reject']}}}},
    )
    def post(self, request, like_id):
        try:
            like = Like.objects.get(id=like_id, receiver=request.user, status=Like.STATUS_PENDING)
        except Like.DoesNotExist:
            return Response({'error': 'Like not found or already responded.'}, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get('action')
        if action not in ('accept', 'reject'):
            return Response({'error': 'Action must be "accept" or "reject".'}, status=status.HTTP_400_BAD_REQUEST)

        if action == 'accept':
            like.status = Like.STATUS_ACCEPTED
            like.save()
            # Create a Match
            match, created = Match.objects.get_or_create(
                user1=like.sender,
                user2=like.receiver,
                defaults={'like': like}
            )
            # Create a conversation for the match
            if created:
                from apps.chat.models import Conversation
                conversation = Conversation.objects.create(match=match)
                conversation.participants.set([like.sender, like.receiver])

            return Response({
                'message': "It's a match! You can now chat.",
                'match_id': match.id,
                'like': LikeSerializer(like, context={'request': request}).data,
            }, status=status.HTTP_200_OK)
        else:
            like.status = Like.STATUS_REJECTED
            like.save()
            return Response({'message': 'Like rejected.'}, status=status.HTTP_200_OK)


class MatchListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = MatchSerializer

    @extend_schema(summary='Get all matches', tags=['Matching'])
    def get_queryset(self):
        user = self.request.user
        return Match.objects.filter(
            django_models.Q(user1=user) | django_models.Q(user2=user),
            is_active=True
        ).select_related(
            'user1', 'user1__profile',
            'user2', 'user2__profile',
            'like'
        ).prefetch_related(
            'user1__profile__photos',
            'user2__profile__photos'
        )

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class DiscoverProfilesView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(summary='Get profiles for discovery (excludes already liked/matched)', tags=['Matching'])
    def get(self, request):
        from apps.profiles.models import Profile
        from apps.profiles.serializers import ProfileListSerializer
        from apps.profiles.filters import ProfileFilter
        from django_filters.rest_framework import DjangoFilterBackend
        from rest_framework import filters

        user = request.user

        # Get IDs of users already interacted with
        sent_like_user_ids = Like.objects.filter(sender=user).values_list('receiver_id', flat=True)

        queryset = Profile.objects.filter(
            is_visible=True,
            is_complete=True,
        ).exclude(
            user=user
        ).exclude(
            user_id__in=sent_like_user_ids
        ).select_related('user').prefetch_related('photos')

        # Apply filters from query params
        filterset = ProfileFilter(request.GET, queryset=queryset)
        if filterset.is_valid():
            queryset = filterset.qs

        # Basic search
        search = request.GET.get('search')
        if search:
            queryset = queryset.filter(
                django_models.Q(user__first_name__icontains=search) |
                django_models.Q(user__last_name__icontains=search) |
                django_models.Q(city__icontains=search) |
                django_models.Q(occupation__icontains=search)
            )

        # Pagination
        from rest_framework.pagination import PageNumberPagination
        paginator = PageNumberPagination()
        paginator.page_size = 20
        result_page = paginator.paginate_queryset(queryset, request)
        serializer = ProfileListSerializer(result_page, many=True, context={'request': request})
        return paginator.get_paginated_response(serializer.data)
