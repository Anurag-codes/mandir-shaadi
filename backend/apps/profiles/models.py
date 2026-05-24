from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()


class Profile(models.Model):
    GENDER_CHOICES = [
        ('M', 'Male'),
        ('F', 'Female'),
        ('O', 'Other'),
    ]

    MARITAL_STATUS_CHOICES = [
        ('never_married', 'Never Married'),
        ('divorced', 'Divorced'),
        ('widowed', 'Widowed'),
        ('separated', 'Separated'),
        ('annulled', 'Annulled'),
    ]

    RELIGION_CHOICES = [
        ('hindu', 'Hindu'),
        ('muslim', 'Muslim'),
        ('christian', 'Christian'),
        ('sikh', 'Sikh'),
        ('buddhist', 'Buddhist'),
        ('jain', 'Jain'),
        ('parsi', 'Parsi'),
        ('jewish', 'Jewish'),
        ('other', 'Other'),
        ('no_religion', 'No Religion'),
    ]

    DIET_CHOICES = [
        ('vegetarian', 'Vegetarian'),
        ('non_vegetarian', 'Non-Vegetarian'),
        ('vegan', 'Vegan'),
        ('eggetarian', 'Eggetarian'),
        ('jain', 'Jain'),
    ]

    INCOME_CHOICES = [
        ('0-3L', 'Below 3 Lakhs'),
        ('3-5L', '3-5 Lakhs'),
        ('5-10L', '5-10 Lakhs'),
        ('10-20L', '10-20 Lakhs'),
        ('20-50L', '20-50 Lakhs'),
        ('50L+', '50 Lakhs+'),
        ('1Cr+', '1 Crore+'),
    ]

    EDUCATION_CHOICES = [
        ('high_school', 'High School'),
        ('diploma', 'Diploma'),
        ('bachelors', "Bachelor's Degree"),
        ('masters', "Master's Degree"),
        ('phd', 'PhD / Doctorate'),
        ('mbbs', 'MBBS'),
        ('ca', 'CA'),
        ('other', 'Other'),
    ]

    COMPLEXION_CHOICES = [
        ('fair', 'Fair'),
        ('wheatish', 'Wheatish'),
        ('dusky', 'Dusky'),
        ('dark', 'Dark'),
    ]

    BODY_TYPE_CHOICES = [
        ('slim', 'Slim'),
        ('athletic', 'Athletic'),
        ('average', 'Average'),
        ('heavy', 'Heavy'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')

    # Basic Information
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    date_of_birth = models.DateField()
    marital_status = models.CharField(max_length=20, choices=MARITAL_STATUS_CHOICES, default='never_married')

    # Physical Attributes
    height = models.IntegerField(
        help_text='Height in cm',
        validators=[MinValueValidator(100), MaxValueValidator(250)]
    )
    weight = models.IntegerField(
        help_text='Weight in kg', blank=True, null=True,
        validators=[MinValueValidator(30), MaxValueValidator(200)]
    )
    complexion = models.CharField(max_length=20, choices=COMPLEXION_CHOICES, blank=True)
    body_type = models.CharField(max_length=20, choices=BODY_TYPE_CHOICES, blank=True)

    # Religious & Social Background
    religion = models.CharField(max_length=20, choices=RELIGION_CHOICES)
    caste = models.CharField(max_length=100, blank=True)
    sub_caste = models.CharField(max_length=100, blank=True)
    mother_tongue = models.CharField(max_length=50)
    manglik = models.BooleanField(default=False, null=True, blank=True)

    # Location
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    country = models.CharField(max_length=100, default='India')

    # Coordinates — stored (geocoded from address) and live GPS
    latitude = models.FloatField(null=True, blank=True, help_text='Address-based latitude')
    longitude = models.FloatField(null=True, blank=True, help_text='Address-based longitude')
    live_lat = models.FloatField(null=True, blank=True, help_text='Live GPS latitude')
    live_lng = models.FloatField(null=True, blank=True, help_text='Live GPS longitude')
    live_location_updated_at = models.DateTimeField(null=True, blank=True)

    # Education & Career
    education = models.CharField(max_length=20, choices=EDUCATION_CHOICES)
    college = models.CharField(max_length=200, blank=True)
    occupation = models.CharField(max_length=200)
    employer = models.CharField(max_length=200, blank=True)
    annual_income = models.CharField(max_length=10, choices=INCOME_CHOICES, blank=True)

    # Lifestyle
    diet = models.CharField(max_length=20, choices=DIET_CHOICES, blank=True)
    smoking = models.BooleanField(default=False)
    drinking = models.BooleanField(default=False)

    # About
    about_me = models.TextField(max_length=2000, blank=True)
    hobbies = models.CharField(max_length=500, blank=True, help_text='Comma-separated hobbies')

    # Family Background
    family_type = models.CharField(max_length=20, choices=[
        ('nuclear', 'Nuclear'), ('joint', 'Joint'), ('extended', 'Extended')
    ], blank=True)
    family_values = models.CharField(max_length=20, choices=[
        ('traditional', 'Traditional'), ('moderate', 'Moderate'), ('liberal', 'Liberal')
    ], blank=True)
    father_occupation = models.CharField(max_length=200, blank=True)
    mother_occupation = models.CharField(max_length=200, blank=True)
    siblings = models.PositiveSmallIntegerField(default=0)

    # Profile Photo
    profile_photo = models.ImageField(upload_to='profile_photos/', blank=True, null=True)

    # Partner Preferences
    pref_age_min = models.PositiveSmallIntegerField(default=18, null=True, blank=True)
    pref_age_max = models.PositiveSmallIntegerField(default=45, null=True, blank=True)
    pref_height_min = models.IntegerField(default=150, null=True, blank=True)
    pref_height_max = models.IntegerField(default=200, null=True, blank=True)
    pref_religion = models.CharField(max_length=200, blank=True, help_text='Comma-separated religions')
    pref_marital_status = models.CharField(max_length=200, blank=True)
    pref_education = models.CharField(max_length=200, blank=True)
    pref_location = models.CharField(max_length=200, blank=True)

    # Status
    is_complete = models.BooleanField(default=False)
    is_visible = models.BooleanField(default=True)
    is_premium = models.BooleanField(default=False)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'profiles'
        verbose_name = 'Profile'
        verbose_name_plural = 'Profiles'

    def __str__(self):
        return f'{self.user.full_name} - {self.get_gender_display()}'

    @property
    def age(self):
        from datetime import date
        today = date.today()
        dob = self.date_of_birth
        return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))

    def check_profile_complete(self):
        required_fields = [
            'gender', 'date_of_birth', 'height', 'religion',
            'mother_tongue', 'city', 'state', 'education', 'occupation'
        ]
        is_complete = all(getattr(self, field) for field in required_fields)
        if self.is_complete != is_complete:
            self.is_complete = is_complete
            self.save(update_fields=['is_complete'])
        return is_complete


class ProfilePhoto(models.Model):
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='photos')
    image = models.ImageField(upload_to='profile_photos/gallery/')
    is_primary = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'profile_photos'
        ordering = ['-is_primary', '-uploaded_at']

    def __str__(self):
        return f'Photo for {self.profile.user.full_name}'

    def save(self, *args, **kwargs):
        if self.is_primary:
            # Unset other primary photos for this profile
            ProfilePhoto.objects.filter(
                profile=self.profile, is_primary=True
            ).exclude(pk=self.pk).update(is_primary=False)
        super().save(*args, **kwargs)
