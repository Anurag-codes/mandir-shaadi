from django.contrib import admin
from .models import Like, Match


@admin.register(Like)
class LikeAdmin(admin.ModelAdmin):
    list_display = ['sender', 'receiver', 'status', 'created_at']
    list_filter = ['status']
    search_fields = ['sender__email', 'receiver__email']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    list_display = ['user1', 'user2', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['user1__email', 'user2__email']
    readonly_fields = ['created_at']
