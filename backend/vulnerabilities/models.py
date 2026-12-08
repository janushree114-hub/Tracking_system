from django.db import models
from django.conf import settings
from assets.models import Asset


class Vulnerability(models.Model):
    """A discovered security vulnerability tracked through remediation."""

    class Severity(models.TextChoices):
        LOW = "LOW", "Low"
        MEDIUM = "MEDIUM", "Medium"
        HIGH = "HIGH", "High"
        CRITICAL = "CRITICAL", "Critical"

    class Status(models.TextChoices):
        OPEN = "OPEN", "Open"
        IN_REMEDIATION = "IN_REMEDIATION", "In Remediation"
        MITIGATED = "MITIGATED", "Mitigated"
        RESOLVED = "RESOLVED", "Resolved"
        ACCEPTED_RISK = "ACCEPTED_RISK", "Accepted Risk"

    title = models.CharField(max_length=255)
    cve_id = models.CharField(max_length=50, blank=True, help_text="e.g. CVE-2024-12345")
    description = models.TextField()
    asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name="vulnerabilities")
    severity = models.CharField(max_length=10, choices=Severity.choices, default=Severity.MEDIUM)
    cvss_score = models.DecimalField(max_digits=3, decimal_places=1, null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)

    discovered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, related_name="discovered_vulnerabilities",
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name="assigned_vulnerabilities",
    )

    remediation_plan = models.TextField(blank=True)
    discovered_at = models.DateTimeField()
    due_date = models.DateField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.cve_id or 'VULN'}: {self.title}"


class RemediationStep(models.Model):
    """Individual remediation task within a vulnerability's remediation plan."""

    vulnerability = models.ForeignKey(Vulnerability, on_delete=models.CASCADE, related_name="steps")
    description = models.CharField(max_length=255)
    is_completed = models.BooleanField(default=False)
    completed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
    )
    completed_at = models.DateTimeField(null=True, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]
