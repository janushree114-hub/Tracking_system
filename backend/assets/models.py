from django.db import models
from django.conf import settings


class Asset(models.Model):
    """An IT asset (server, application, endpoint, network device, etc.)
    that can be the subject of incidents and vulnerabilities."""

    class AssetType(models.TextChoices):
        SERVER = "SERVER", "Server"
        WORKSTATION = "WORKSTATION", "Workstation"
        APPLICATION = "APPLICATION", "Application"
        NETWORK_DEVICE = "NETWORK_DEVICE", "Network Device"
        DATABASE = "DATABASE", "Database"
        CLOUD_RESOURCE = "CLOUD_RESOURCE", "Cloud Resource"

    class Criticality(models.TextChoices):
        LOW = "LOW", "Low"
        MEDIUM = "MEDIUM", "Medium"
        HIGH = "HIGH", "High"
        CRITICAL = "CRITICAL", "Critical"

    name = models.CharField(max_length=200)
    asset_type = models.CharField(max_length=20, choices=AssetType.choices)
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name="owned_assets",
    )
    criticality = models.CharField(max_length=10, choices=Criticality.choices, default=Criticality.MEDIUM)
    location = models.CharField(max_length=150, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.asset_type})"
