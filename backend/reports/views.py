from django.db.models import Count
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from incidents.models import Incident
from vulnerabilities.models import Vulnerability
from assets.models import Asset


class DashboardSummaryView(APIView):
    """
    Aggregate KPI numbers for the top of the dashboard: open incidents,
    critical vulnerabilities, total assets, and average resolution time.
    """
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        incidents = Incident.objects.all()
        vulns = Vulnerability.objects.all()

        return Response({
            "total_incidents": incidents.count(),
            "open_incidents": incidents.exclude(status__in=["RESOLVED", "CLOSED"]).count(),
            "critical_incidents": incidents.filter(severity="CRITICAL").exclude(status="CLOSED").count(),
            "total_vulnerabilities": vulns.count(),
            "open_vulnerabilities": vulns.exclude(status__in=["RESOLVED", "ACCEPTED_RISK"]).count(),
            "critical_vulnerabilities": vulns.filter(severity="CRITICAL").exclude(status="RESOLVED").count(),
            "total_assets": Asset.objects.filter(is_active=True).count(),
        })


class IncidentsBySeverityView(APIView):
    """Incident counts grouped by severity — feeds a pie/bar chart."""
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        data = Incident.objects.values("severity").annotate(count=Count("id")).order_by("severity")
        return Response(list(data))


class IncidentsByStatusView(APIView):
    """Incident counts grouped by status — feeds a funnel/bar chart."""
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        data = Incident.objects.values("status").annotate(count=Count("id")).order_by("status")
        return Response(list(data))


class VulnerabilitiesBySeverityView(APIView):
    """Vulnerability counts grouped by severity."""
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        data = Vulnerability.objects.values("severity").annotate(count=Count("id")).order_by("severity")
        return Response(list(data))


class VulnerabilitiesByAssetView(APIView):
    """Top assets ranked by open vulnerability count — highlights risk hotspots."""
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        data = (
            Vulnerability.objects.exclude(status="RESOLVED")
            .values("asset__name")
            .annotate(count=Count("id"))
            .order_by("-count")[:10]
        )
        return Response(list(data))
