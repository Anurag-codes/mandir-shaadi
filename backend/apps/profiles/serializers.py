from rest_framework import serializers
from .models import Profile, ProfilePhoto


class ProfilePhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfilePhoto
        fields = ['id', 'image', 'is_primary', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at']


class ProfileSerializer(serializers.ModelSerializer):
    photos = ProfilePhotoSerializer(many=True, read_only=True)
    age = serializers.ReadOnlyField()
    full_name = serializers.CharField(source='user.full_name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    user_id = serializers.UUIDField(source='user.id', read_only=True)

    class Meta:
        model = Profile
        fields = [
            'id', 'user_id', 'full_name', 'email', 'age',
            # Basic
            'gender', 'date_of_birth', 'marital_status',
            # Physical
            'height', 'weight', 'complexion', 'body_type',
            # Background
            'religion', 'caste', 'sub_caste', 'mother_tongue', 'manglik',
            # Location
            'city', 'state', 'country',
            # Education & Career
            'education', 'college', 'occupation', 'employer', 'annual_income',
            # Lifestyle
            'diet', 'smoking', 'drinking',
            # About
            'about_me', 'hobbies',
            # Family
            'family_type', 'family_values', 'father_occupation', 'mother_occupation', 'siblings',
            # Photos
            'profile_photo', 'photos',
            # Partner Preferences
            'pref_age_min', 'pref_age_max', 'pref_height_min', 'pref_height_max',
            'pref_religion', 'pref_marital_status', 'pref_education', 'pref_location',
            # Status
            'is_complete', 'is_visible', 'is_premium',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'user_id', 'full_name', 'email', 'age', 'is_complete', 'is_premium', 'created_at', 'updated_at']


class ProfileListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for profile list views."""
    photos = ProfilePhotoSerializer(many=True, read_only=True)
    age = serializers.ReadOnlyField()
    full_name = serializers.CharField(source='user.full_name', read_only=True)
    user_id = serializers.UUIDField(source='user.id', read_only=True)
    like_status = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            'id', 'user_id', 'full_name', 'age', 'gender',
            'height', 'religion', 'caste', 'mother_tongue',
            'city', 'state', 'country',
            'education', 'occupation', 'annual_income',
            'profile_photo', 'photos', 'about_me',
            'marital_status', 'is_premium', 'like_status',
        ]

    def get_like_status(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return None
        from apps.matching.models import Like
        like = Like.objects.filter(sender=request.user, receiver=obj.user).first()
        if like:
            return like.status
        return None


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        exclude = ['user', 'is_complete', 'is_premium', 'created_at', 'updated_at']

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        instance.check_profile_complete()
        return instance


class NearbyProfileSerializer(ProfileListSerializer):
    """ProfileListSerializer extended with a dynamic distance_km field."""
    distance_km = serializers.FloatField(read_only=True, allow_null=True)

    class Meta(ProfileListSerializer.Meta):
        fields = ProfileListSerializer.Meta.fields + ['distance_km']
