from django.contrib import admin
from .models import Profile, ProfilePhoto


class ProfilePhotoInline(admin.TabularInline):
    model = ProfilePhoto
    extra = 0
    readonly_fields = ['uploaded_at']


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'gender', 'age', 'city', 'state', 'religion', 'is_complete', 'is_visible', 'is_premium']
    list_filter = ['gender', 'religion', 'marital_status', 'is_complete', 'is_visible', 'is_premium']
    search_fields = ['user__email', 'user__first_name', 'user__last_name', 'city', 'state', 'caste']
    readonly_fields = ['created_at', 'updated_at', 'age']
    inlines = [ProfilePhotoInline]

    fieldsets = (
        ('User', {'fields': ('user',)}),
        ('Basic Info', {'fields': ('gender', 'date_of_birth', 'marital_status')}),
        ('Physical', {'fields': ('height', 'weight', 'complexion', 'body_type')}),
        ('Background', {'fields': ('religion', 'caste', 'sub_caste', 'mother_tongue', 'manglik')}),
        ('Location', {'fields': ('city', 'state', 'country')}),
        ('Education & Career', {'fields': ('education', 'college', 'occupation', 'employer', 'annual_income')}),
        ('Lifestyle', {'fields': ('diet', 'smoking', 'drinking', 'hobbies')}),
        ('Family', {'fields': ('family_type', 'family_values', 'father_occupation', 'mother_occupation', 'siblings')}),
        ('About', {'fields': ('about_me',)}),
        ('Preferences', {'fields': ('pref_age_min', 'pref_age_max', 'pref_height_min', 'pref_height_max', 'pref_religion', 'pref_marital_status', 'pref_education', 'pref_location')}),
        ('Status', {'fields': ('is_complete', 'is_visible', 'is_premium', 'profile_photo')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(ProfilePhoto)
class ProfilePhotoAdmin(admin.ModelAdmin):
    list_display = ['profile', 'is_primary', 'uploaded_at']
    list_filter = ['is_primary']
