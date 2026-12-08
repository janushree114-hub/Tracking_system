import logging
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Wraps DRF's default exception handler to produce a consistent
    error payload and to log every handled exception for auditing.
    """
    response = exception_handler(exc, context)

    if response is not None:
        logger.warning("API error: %s | context=%s", exc, context.get("view"))
        response.data = {
            "success": False,
            "errors": response.data,
            "status_code": response.status_code,
        }
    else:
        logger.error("Unhandled exception: %s", exc, exc_info=True)

    return response
