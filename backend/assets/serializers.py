from rest_framework import serializers
from .models import Asset


class AssetSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source="owner.username", read_only=True)
    vulnerability_count = serializers.SerializerMethodField()
    incident_count = serializers.SerializerMethodField()

    class Meta:
        model = Asset
        fields = (
            "id", "name", "asset_type", "ip_address", "owner", "owner_name",
            "criticality", "location", "description", "is_active",
            "vulnerability_count", "incident_count",
            "created_at", "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def get_vulnerability_count(self, obj):
        return obj.vulnerabilities.count()

    def get_incident_count(self, obj):
        return obj.incidents.count()
