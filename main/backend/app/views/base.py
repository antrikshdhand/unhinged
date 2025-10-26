from django.shortcuts import render

def server_home(request):
    return render(request, "app/server_home.html")

def api_home(request):
    return render(request, "app/api_home.html")
