from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    """Allows access only to Admin users."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_admin)


class IsAdminOrAnalyst(permissions.BasePermission):
    """Allows write access to Admins and Analysts; read-only for others."""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_admin or request.user.is_analyst


class IsOwnerOrAdmin(permissions.BasePermission):
    """Object-level permission: owner (assigned/reported_by) or Admin can edit."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_admin:
            return True
        owner = getattr(obj, "reported_by", None) or getattr(obj, "assigned_to", None)
        return owner == request.user
