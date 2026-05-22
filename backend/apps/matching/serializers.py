from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Like, Match
from apps.profiles.serializers import ProfileListSerializer

User = get_user_model()


class LikeSerializer(serializers.ModelSerializer):
    sender_profile = serializers.SerializerMethodField()
    receiver_profile = serializers.SerializerMethodField()
    receiver_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = Like
        fields = [
            'id', 'receiver_id', 'message', 'status',
            'sender_profile', 'receiver_profile', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'status', 'sender_profile', 'receiver_profile', 'created_at', 'updated_at']

    def get_sender_profile(self, obj):
        if hasattr(obj.sender, 'profile'):
            return ProfileListSerializer(obj.sender.profile, context=self.context).data
        return {'full_name': obj.sender.full_name}

    def get_receiver_profile(self, obj):
        if hasattr(obj.receiver, 'profile'):
            return ProfileListSerializer(obj.receiver.profile, context=self.context).data
        return {'full_name': obj.receiver.full_name}

    def validate_receiver_id(self, value):
        request = self.context['request']
        if str(value) == str(request.user.id):
            raise serializers.ValidationError("You cannot like your own profile.")
        try:
            User.objects.get(id=value)
        except User.DoesNotExist:
            raise serializers.ValidationError("User not found.")
        return value

    def validate(self, attrs):
        request = self.context['request']
        receiver_id = attrs.get('receiver_id')
        if Like.objects.filter(sender=request.user, receiver_id=receiver_id).exists():
            raise serializers.ValidationError("You have already sent a like to this user.")
        return attrs

    def create(self, validated_data):
        receiver_id = validated_data.pop('receiver_id')
        receiver = User.objects.get(id=receiver_id)
        like = Like.objects.create(
            sender=self.context['request'].user,
            receiver=receiver,
            **validated_data
        )
        return like


class MatchSerializer(serializers.ModelSerializer):
    other_user_profile = serializers.SerializerMethodField()
    conversation_id = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Match
        fields = ['id', 'other_user_profile', 'conversation_id', 'unread_count', 'is_active', 'created_at']

    def get_other_user_profile(self, obj):
        request = self.context.get('request')
        other_user = obj.get_other_user(request.user)
        if hasattr(other_user, 'profile'):
            return ProfileListSerializer(other_user.profile, context=self.context).data
        return {'full_name': other_user.full_name}

    def get_conversation_id(self, obj):
        try:
            return obj.conversation.id
        except Exception:
            return None

    def get_unread_count(self, obj):
        try:
            from apps.chat.models import Message
            request = self.context.get('request')
            return Message.objects.filter(
                conversation=obj.conversation,
                is_read=False
            ).exclude(sender=request.user).count()
        except Exception:
            return 0
