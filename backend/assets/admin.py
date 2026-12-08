from django.contrib import admin
from .models import Asset


@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = ("name", "asset_type", "criticality", "owner", "is_active", "created_at")
    list_filter = ("asset_type", "criticality", "is_active")
    search_fields = ("name", "ip_address")
