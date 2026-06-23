from rest_framework.permissions import BasePermission

class IsAdminUser(BasePermission):
    """
    Permet l'accès uniquement aux administrateurs.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'

class IsAgentUser(BasePermission):
    """
    Permet l'accès uniquement aux agents de santé.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'agent'

class IsPatientUser(BasePermission):
    """
    Permet l'accès uniquement aux patients.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'patient'

class IsAgentOrAdminUser(BasePermission):
    """
    Permet l'accès aux agents de santé ou aux administrateurs.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role in ['agent', 'admin']
