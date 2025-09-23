from django.contrib import admin

# Register your models here.
from .models import Gender, Sexuality, Ethnicity, DatingIntentions, WAM, DegreeLevel, Faculty, University, Religion

admin.site.register(Gender)
admin.site.register(Sexuality)
admin.site.register(Ethnicity)
admin.site.register(DatingIntentions)
admin.site.register(WAM)
admin.site.register(DegreeLevel)
admin.site.register(Faculty)
admin.site.register(University)
admin.site.register(Religion)
