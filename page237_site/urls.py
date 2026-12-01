"""URL routes for the local Django host."""
from django.urls import path, re_path

from . import views


urlpatterns = [
    path("api/health", views.health, name="health"),
    path("api/python/verify-phone", views.verify_phone, name="verify_phone"),
    path("api/python/anti-fraud", views.anti_fraud, name="anti_fraud"),
    path("api/python/search-rank", views.search_rank, name="search_rank"),
    path("api/python/analytics", views.analytics, name="analytics"),
    path("api/momo/initiate", views.momo_unavailable, name="momo_unavailable"),
    re_path(r"^(?P<path>.*)$", views.frontend, name="frontend"),
]
