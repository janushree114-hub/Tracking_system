from django.contrib import admin
from .models import Incident, IncidentComment, IncidentAuditLog

admin.site.register(Incident)
admin.site.register(IncidentComment)
admin.site.register(IncidentAuditLog)
