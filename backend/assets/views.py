from rest_framework import viewsets
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from accounts.permissions import IsAdminOrAnalyst
from .models import Asset
from .serializers import AssetSerializer


class AssetViewSet(viewsets.ModelViewSet):
    """
    CRUD for IT assets. Analysts/Admins can write; all authenticated
    users can read. Supports filtering by type/criticality and search.
    """
    queryset = Asset.objects.select_related("owner").all()
    serializer_class = AssetSerializer
    permission_classes = (IsAdminOrAnalyst,)
    filter_backends = (DjangoFilterBackend, SearchFilter, OrderingFilter)
    filterset_fields = ("asset_type", "criticality", "is_active", "owner")
    search_fields = ("name", "ip_address", "location", "description")
    ordering_fields = ("created_at", "criticality", "name")
