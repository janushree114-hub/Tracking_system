from rest_framework import serializers
from .models import Vulnerability, RemediationStep


class RemediationStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = RemediationStep
        fields = ("id", "vulnerability", "description", "is_completed", "completed_by", "completed_at", "order")
        read_only_fields = ("id",)


class VulnerabilitySerializer(serializers.ModelSerializer):
    asset_name = serializers.CharField(source="asset.name", read_only=True)
    discovered_by_name = serializers.CharField(source="discovered_by.username", read_only=True)
    assigned_to_name = serializers.CharField(source="assigned_to.username", read_only=True, default=None)
    steps = RemediationStepSerializer(many=True, read_only=True)
    steps_progress = serializers.SerializerMethodField()

    class Meta:
        model = Vulnerability
        fields = (
            "id", "title", "cve_id", "description", "asset", "asset_name",
            "severity", "cvss_score", "status",
            "discovered_by", "discovered_by_name", "assigned_to", "assigned_to_name",
            "remediation_plan", "discovered_at", "due_date", "resolved_at",
            "steps", "steps_progress", "created_at", "updated_at",
        )
        read_only_fields = ("id", "discovered_by", "created_at", "updated_at")

    def get_steps_progress(self, obj):
        total = obj.steps.count()
        if not total:
            return 0
        done = obj.steps.filter(is_completed=True).count()
        return round((done / total) * 100)

    def create(self, validated_data):
        validated_data["discovered_by"] = self.context["request"].user
        return super().create(validated_data)
