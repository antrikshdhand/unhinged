from django.urls import path
from app.views.admin_views import (
    AdminUsersListView,
    AdminSetUserStatusView,
    AdminReportsListView,
    AdminUpdateReportStatusView
)

urlpatterns = [
    path("users/", AdminUsersListView.as_view(), name="admin_users_list"),
    path("users/status/", AdminSetUserStatusView.as_view(), name="admin_set_user_status"),
    path("reports/", AdminReportsListView.as_view(), name="admin_reports_list"),
    path("reports/status/", AdminUpdateReportStatusView.as_view(), name="admin_update_report_status"),
]