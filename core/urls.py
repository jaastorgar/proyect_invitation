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
    path('carta-navidad/<uuid:token>/', views.carta_navidad_detalle_view, name='carta_navidad_personalizada'),
    path('api/carta-navidad/', views.carta_navidad_list_api, name='carta_navidad_list_api'),
    path('api/carta-navidad/guardar/', views.carta_navidad_guardar_api, name='carta_navidad_guardar_api'),
    path('api/carta-navidad/<uuid:token>/eliminar/', views.carta_navidad_eliminar_api, name='carta_navidad_eliminar_api'),
    path('api/carta-navidad/<uuid:token>/deseo/', views.carta_navidad_deseo_api, name='carta_navidad_deseo_api'),
    path('api/carta-navidad/deseo/<int:deseo_id>/eliminar/', views.carta_navidad_deseo_eliminar_api, name='carta_navidad_deseo_eliminar_api'),
    # Módulo independiente: Cartas de Fin de Año
    path('carta-fin-de-anio/', views.carta_fin_de_anio_view, name='carta_fin_de_anio'),
    path('carta-fin-de-anio/<uuid:token>/', views.carta_fin_de_anio_detalle_view, name='carta_fin_de_anio_personalizada'),
    path('api/carta-fin-de-anio/', views.carta_fin_de_anio_list_api, name='carta_fin_de_anio_list_api'),
    path('api/carta-fin-de-anio/guardar/', views.carta_fin_de_anio_guardar_api, name='carta_fin_de_anio_guardar_api'),
    path('api/carta-fin-de-anio/<uuid:token>/eliminar/', views.carta_fin_de_anio_eliminar_api, name='carta_fin_de_anio_eliminar_api'),
    path('api/carta-fin-de-anio/<uuid:token>/deseo/', views.carta_fin_de_anio_deseo_api, name='carta_fin_de_anio_deseo_api'),
    path('api/carta-fin-de-anio/deseo/<int:deseo_id>/eliminar/', views.carta_navidad_deseo_eliminar_api, name='carta_fin_de_anio_deseo_eliminar_api'),
]