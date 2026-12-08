from django.urls import path
from .views import (
    DashboardSummaryView, IncidentsBySeverityView, IncidentsByStatusView,
    VulnerabilitiesBySeverityView, VulnerabilitiesByAssetView,
)

urlpatterns = [
    path("summary/", DashboardSummaryView.as_view(), name="dashboard-summary"),
    path("incidents-by-severity/", IncidentsBySeverityView.as_view(), name="incidents-by-severity"),
    path("incidents-by-status/", IncidentsByStatusView.as_view(), name="incidents-by-status"),
    path("vulnerabilities-by-severity/", VulnerabilitiesBySeverityView.as_view(), name="vulns-by-severity"),
    path("vulnerabilities-by-asset/", VulnerabilitiesByAssetView.as_view(), name="vulns-by-asset"),
]
