from django.urls import path
from . import views

urlpatterns = [
    path('', views.home_view, name='home'),
    # Invitación personalizada con token UUID
    path('invitacion/<uuid:token>/', views.invitacion_view, name='invitacion_personalizada'),
    path('api/responder/<uuid:token>/', views.responder_rsvp, name='responder_rsvp'),
    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('api/dashboard/', views.dashboard_api_view, name='dashboard_api'),
    path('api/invitacion/<uuid:token>/acompanante/', views.toggle_acompanante_view, name='toggle_acompanante'),
    path('crear-invitacion/', views.crear_invitacion_view, name='crear_invitacion'),
    path('carta-navidad/', views.carta_navidad_view, name='carta_navidad'),
]