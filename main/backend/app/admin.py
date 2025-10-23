from django.contrib import admin

# Register your models here.
from .models import Gender, Sexuality, Ethnicity, DatingIntentions, WAM, \
    DegreeLevel, Faculty, University, Religion, User, UserStatus, UserDetails, \
    ModerationActions, CaseStatus, ReportReason, Admin, BlockedUser, Report, \
    ModerationLog, Prompt, PromptResponse, ProfilePhoto

admin.site.register(Gender)
admin.site.register(Sexuality)
admin.site.register(Ethnicity)
admin.site.register(DatingIntentions)
admin.site.register(WAM)
admin.site.register(DegreeLevel)
admin.site.register(Faculty)
admin.site.register(University)
admin.site.register(Religion)
admin.site.register(User)
admin.site.register(UserStatus)
admin.site.register(UserDetails)
admin.site.register(ModerationActions)
admin.site.register(CaseStatus)
admin.site.register(ReportReason)
admin.site.register(Admin)
admin.site.register(BlockedUser)
admin.site.register(Report)
admin.site.register(ModerationLog)
admin.site.register(Prompt)
admin.site.register(PromptResponse)
admin.site.register(ProfilePhoto)
