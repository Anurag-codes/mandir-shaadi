from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class Like(models.Model):
    STATUS_PENDING = 'pending'
    STATUS_ACCEPTED = 'accepted'
    STATUS_REJECTED = 'rejected'

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_ACCEPTED, 'Accepted'),
        (STATUS_REJECTED, 'Rejected'),
    ]

    sender = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='sent_likes', db_index=True
    )
    receiver = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='received_likes', db_index=True
    )
    message = models.TextField(max_length=500, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default=STATUS_PENDING, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'likes'
        unique_together = ['sender', 'receiver']
        ordering = ['-created_at']
        verbose_name = 'Like'
        verbose_name_plural = 'Likes'

    def __str__(self):
        return f'{self.sender.email} → {self.receiver.email} [{self.status}]'


class Match(models.Model):
    user1 = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='matches_as_user1'
    )
    user2 = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='matches_as_user2'
    )
    like = models.OneToOneField(Like, on_delete=models.CASCADE, related_name='match')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'matches'
        unique_together = ['user1', 'user2']
        ordering = ['-created_at']
        verbose_name = 'Match'
        verbose_name_plural = 'Matches'

    def __str__(self):
        return f'Match: {self.user1.email} ↔ {self.user2.email}'

    def get_other_user(self, user):
        return self.user2 if self.user1 == user else self.user1
