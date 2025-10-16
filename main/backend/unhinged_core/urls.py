"""
URL configuration for unhinged_core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from app import views
from app.views import home, admin_users_list, admin_deactivate_user, admin_reports_list

urlpatterns = [
    path('admin/', admin.site.urls),

    path('', home, name='home'),
    path('api/admin/users/', admin_users_list, name='admin_users_list'),
    path('api/admin/users/deactivate/', admin_deactivate_user, name='admin_deactivate_user'),
    path('api/admin/reports/', admin_reports_list, name='admin_reports_list'),
]
