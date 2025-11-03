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
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from app.views import errors

urlpatterns = [
    path("admin/", admin.site.urls),

    # Main app routes
    path("", include("app.urls.redirects")),
    path("api/", include("app.urls.api")),
    path("api/admin/", include("app.urls.admin_api")),
    path("api/auth/", include("app.urls.auth_api")),
    path("api/chats/", include("app.urls.chats")),

    path("api/logs/frontend", errors.frontend_log, name="frontend-log"),
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

handler404 = "app.views.errors.custom_404"
handler500 = "app.views.errors.custom_500"