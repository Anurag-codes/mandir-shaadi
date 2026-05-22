import django_filters
from .models import Profile


class ProfileFilter(django_filters.FilterSet):
    age_min = django_filters.NumberFilter(method='filter_age_min', label='Minimum Age')
    age_max = django_filters.NumberFilter(method='filter_age_max', label='Maximum Age')
    height_min = django_filters.NumberFilter(field_name='height', lookup_expr='gte', label='Min Height (cm)')
    height_max = django_filters.NumberFilter(field_name='height', lookup_expr='lte', label='Max Height (cm)')
    city = django_filters.CharFilter(field_name='city', lookup_expr='icontains')
    state = django_filters.CharFilter(field_name='state', lookup_expr='icontains')
    country = django_filters.CharFilter(field_name='country', lookup_expr='icontains')
    religion = django_filters.MultipleChoiceFilter(
        choices=Profile.RELIGION_CHOICES,
        field_name='religion',
        conjoined=False
    )
    marital_status = django_filters.MultipleChoiceFilter(
        choices=Profile.MARITAL_STATUS_CHOICES,
        field_name='marital_status',
        conjoined=False
    )
    education = django_filters.MultipleChoiceFilter(
        choices=Profile.EDUCATION_CHOICES,
        field_name='education',
        conjoined=False
    )
    income = django_filters.MultipleChoiceFilter(
        choices=Profile.INCOME_CHOICES,
        field_name='annual_income',
        conjoined=False
    )
    diet = django_filters.ChoiceFilter(choices=Profile.DIET_CHOICES)
    complexion = django_filters.ChoiceFilter(choices=Profile.COMPLEXION_CHOICES)
    body_type = django_filters.ChoiceFilter(choices=Profile.BODY_TYPE_CHOICES)
    mother_tongue = django_filters.CharFilter(field_name='mother_tongue', lookup_expr='icontains')
    caste = django_filters.CharFilter(field_name='caste', lookup_expr='icontains')
    manglik = django_filters.BooleanFilter(field_name='manglik')
    smoking = django_filters.BooleanFilter(field_name='smoking')
    drinking = django_filters.BooleanFilter(field_name='drinking')
    is_premium = django_filters.BooleanFilter(field_name='is_premium')

    class Meta:
        model = Profile
        fields = [
            'gender', 'religion', 'marital_status', 'education',
            'city', 'state', 'country', 'mother_tongue', 'caste',
            'diet', 'complexion', 'body_type', 'manglik', 'smoking', 'drinking',
        ]

    def filter_age_min(self, queryset, name, value):
        from datetime import date
        from dateutil.relativedelta import relativedelta
        if value:
            max_dob = date.today() - relativedelta(years=int(value))
            return queryset.filter(date_of_birth__lte=max_dob)
        return queryset

    def filter_age_max(self, queryset, name, value):
        from datetime import date
        from dateutil.relativedelta import relativedelta
        if value:
            min_dob = date.today() - relativedelta(years=int(value) + 1)
            return queryset.filter(date_of_birth__gte=min_dob)
        return queryset
