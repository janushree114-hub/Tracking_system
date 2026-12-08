from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from accounts.permissions import IsAdminOrAnalyst
from .models import Vulnerability, RemediationStep
from .serializers import VulnerabilitySerializer, RemediationStepSerializer


class VulnerabilityViewSet(viewsets.ModelViewSet):
    """CRUD + remediation tracking for vulnerabilities."""
    queryset = Vulnerability.objects.select_related("asset", "discovered_by", "assigned_to").all()
    serializer_class = VulnerabilitySerializer
    permission_classes = (IsAdminOrAnalyst,)
    filter_backends = (DjangoFilterBackend, SearchFilter, OrderingFilter)
    filterset_fields = ("status", "severity", "asset", "assigned_to")
    search_fields = ("title", "cve_id", "description")
    ordering_fields = ("created_at", "severity", "cvss_score", "due_date")

    @action(detail=True, methods=["post"])
    def add_step(self, request, pk=None):
        vuln = self.get_object()
        serializer = RemediationStepSerializer(data={**request.data, "vulnerability": vuln.id})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)

    @action(detail=True, methods=["post"], url_path="steps/(?P<step_id>[^/.]+)/complete")
    def complete_step(self, request, pk=None, step_id=None):
        vuln = self.get_object()
        step = vuln.steps.get(id=step_id)
        step.is_completed = True
        step.completed_by = request.user
        from django.utils import timezone
        step.completed_at = timezone.now()
        step.save()
        return Response(RemediationStepSerializer(step).data)
