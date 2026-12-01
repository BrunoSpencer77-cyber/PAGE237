"""WSGI entry point for PAGE237's Django host."""
import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "page237_site.settings")
application = get_wsgi_application()
