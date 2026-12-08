from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from accounts.permissions import IsAdminOrAnalyst, IsOwnerOrAdmin
from .models import Incident, IncidentComment, IncidentAuditLog
from .serializers import (
    IncidentSerializer, IncidentDetailSerializer,
    IncidentCommentSerializer,
)


class IncidentViewSet(viewsets.ModelViewSet):
    """
    Full incident lifecycle management: create, triage, assign, comment,
    approve, and resolve. Includes filtering, search, and ordering for
    dashboards and list views.
    """
    queryset = Incident.objects.select_related("asset", "reported_by", "assigned_to").all()
    permission_classes = (IsAdminOrAnalyst, IsOwnerOrAdmin)
    filter_backends = (DjangoFilterBackend, SearchFilter, OrderingFilter)
    filterset_fields = ("status", "severity", "category", "assigned_to", "asset")
    search_fields = ("title", "description")
    ordering_fields = ("created_at", "severity", "status", "detected_at")

    def get_serializer_class(self):
        if self.action == "retrieve":
            return IncidentDetailSerializer
        return IncidentSerializer

    def perform_update(self, serializer):
        instance = self.get_object()
        old_status = instance.status
        updated = serializer.save()
        if old_status != updated.status:
            IncidentAuditLog.objects.create(
                incident=updated,
                changed_by=self.request.user,
                field_changed="status",
                old_value=old_status,
                new_value=updated.status,
            )

    @action(detail=True, methods=["post"])
    def add_comment(self, request, pk=None):
        incident = self.get_object()
        serializer = IncidentCommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(incident=incident, author=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def assign(self, request, pk=None):
        incident = self.get_object()
        user_id = request.data.get("assigned_to")
        incident.assigned_to_id = user_id
        incident.status = Incident.Status.IN_PROGRESS
        incident.save()
        IncidentAuditLog.objects.create(
            incident=incident, changed_by=request.user,
            field_changed="assigned_to", new_value=str(user_id),
        )
        return Response(IncidentSerializer(incident).data)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        incident = self.get_object()
        if not request.user.is_admin:
            return Response({"detail": "Only Admins can approve incidents."}, status=403)
        incident.status = Incident.Status.RESOLVED
        incident.approved_by = request.user
        incident.save()
        return Response(IncidentSerializer(incident).data)
