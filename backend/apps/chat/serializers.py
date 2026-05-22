from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Conversation, Message
from apps.profiles.serializers import ProfileListSerializer

User = get_user_model()


class MessageSerializer(serializers.ModelSerializer):
    sender_id = serializers.UUIDField(source='sender.id', read_only=True)
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = ['id', 'conversation', 'sender_id', 'sender_name', 'content', 'message_type', 'is_read', 'is_mine', 'created_at']
        read_only_fields = ['id', 'sender_id', 'sender_name', 'is_read', 'is_mine', 'created_at']

    def get_is_mine(self, obj):
        request = self.context.get('request')
        if request:
            return obj.sender_id == request.user.id
        return False


class ConversationSerializer(serializers.ModelSerializer):
    other_participant = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'other_participant', 'last_message', 'unread_count', 'updated_at']

    def get_other_participant(self, obj):
        request = self.context.get('request')
        other = obj.participants.exclude(id=request.user.id).first()
        if other and hasattr(other, 'profile'):
            return ProfileListSerializer(other.profile, context=self.context).data
        if other:
            return {'full_name': other.full_name, 'id': str(other.id)}
        return None

    def get_last_message(self, obj):
        msg = obj.last_message
        if msg:
            return {
                'content': msg.content,
                'is_mine': msg.sender_id == self.context['request'].user.id,
                'created_at': msg.created_at,
            }
        return None

    def get_unread_count(self, obj):
        request = self.context.get('request')
        return obj.messages.filter(is_read=False).exclude(sender=request.user).count()
