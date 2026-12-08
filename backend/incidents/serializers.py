from rest_framework import serializers
from .models import Incident, IncidentComment, IncidentAuditLog


class IncidentCommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.username", read_only=True)

    class Meta:
        model = IncidentComment
        fields = ("id", "incident", "author", "author_name", "body", "created_at")
        read_only_fields = ("id", "author", "created_at")


class IncidentAuditLogSerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(source="changed_by.username", read_only=True)

    class Meta:
        model = IncidentAuditLog
        fields = ("id", "field_changed", "old_value", "new_value", "changed_by_name", "timestamp")


class IncidentSerializer(serializers.ModelSerializer):
    reported_by_name = serializers.CharField(source="reported_by.username", read_only=True)
    assigned_to_name = serializers.CharField(source="assigned_to.username", read_only=True, default=None)
    asset_name = serializers.CharField(source="asset.name", read_only=True, default=None)
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = Incident
        fields = (
            "id", "title", "description", "category", "severity", "status",
            "asset", "asset_name", "reported_by", "reported_by_name",
            "assigned_to", "assigned_to_name",
            "detected_at", "resolved_at", "requires_approval", "approved_by",
            "comment_count", "created_at", "updated_at",
        )
        read_only_fields = ("id", "reported_by", "created_at", "updated_at")

    def get_comment_count(self, obj):
        return obj.comments.count()

    def create(self, validated_data):
        validated_data["reported_by"] = self.context["request"].user
        return super().create(validated_data)


class IncidentDetailSerializer(IncidentSerializer):
    comments = IncidentCommentSerializer(many=True, read_only=True)
    audit_logs = IncidentAuditLogSerializer(many=True, read_only=True)

    class Meta(IncidentSerializer.Meta):
        fields = IncidentSerializer.Meta.fields + ("comments", "audit_logs")
