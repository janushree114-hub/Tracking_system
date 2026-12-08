from rest_framework.routers import DefaultRouter
from .views import VulnerabilityViewSet

router = DefaultRouter()
router.register("", VulnerabilityViewSet, basename="vulnerability")

urlpatterns = router.urls
