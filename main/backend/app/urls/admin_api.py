from django.urls import path
from app.views.admin_api import (
    admin_users_list,
    admin_reports_list,
    admin_set_user_status,
    admin_update_report_status,
)

urlpatterns = [
    path("users/", admin_users_list, name="admin_users_list"),
    path("users/set_status/", admin_set_user_status, name="admin_set_user_status"),
    path("reports/", admin_reports_list, name="admin_reports_list"),
    path("reports/update_status/", admin_update_report_status, name="admin_update_report_status"),
]