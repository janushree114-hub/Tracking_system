from django.contrib import admin
from .models import Vulnerability, RemediationStep

admin.site.register(Vulnerability)
admin.site.register(RemediationStep)
