"""ASGI entry point for PAGE237's Django host."""
import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "page237_site.settings")
application = get_asgi_application()
