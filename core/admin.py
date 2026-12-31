from urllib.parse import quote
from django.contrib import admin
from django.utils.html import format_html, mark_safe
from .models import Invitacion, RespuestaRSVP, ConfiguracionEvento, CartaNavidad, DeseoNavidad

admin.site.site_header = 'Cartas de Fiestas | Admin'
admin.site.site_title = 'Cartas Admin'
admin.site.index_title = 'Gestión de Cartas y Deseos'

@admin.register(ConfiguracionEvento)
class ConfiguracionEventoAdmin(admin.ModelAdmin):
    list_display = ('titulo_evento', 'fecha', 'hora', 'lugar', 'organizador')
    
    def has_add_permission(self, request):
        # Evitar crear más de un registro desde el admin
        if ConfiguracionEvento.objects.exists():
            return False
        return super().has_add_permission(request)

@admin.register(Invitacion)
class InvitacionAdmin(admin.ModelAdmin):
    list_display = ('nombre_invitado', 'email', 'puede_llevar_acompanante', 'estado_respuesta', 'link_acceso', 'fecha_creacion', 'activa')
    list_filter = ('activa', 'puede_llevar_acompanante', 'fecha_creacion')
    list_editable = ('puede_llevar_acompanante',)
    search_fields = ('nombre_invitado', 'email', 'token')
    readonly_fields = ('token', 'link_qr', 'fecha_creacion')

    fieldsets = (
        ('Información del Invitado', {
            'fields': ('nombre_invitado', 'email', 'puede_llevar_acompanante')
        }),
        ('Configuración', {
            'fields': ('activa', 'token', 'fecha_creacion')
        }),
        ('Link de Acceso', {
            'fields': ('link_qr',),
            'classes': ('collapse',)
        }),
    )

    def estado_respuesta(self, obj):
        if hasattr(obj, 'respuesta'):
            estado = obj.respuesta.estado
            if estado == 'CONFIRMADO':
                return mark_safe('<span style="color: green;">✓ Confirmado</span>')
            elif estado == 'RECHAZADO':
                return mark_safe('<span style="color: red;">✗ Rechazado</span>')
        return mark_safe('<span style="color: orange;">⏳ Sin respuesta</span>')
    estado_respuesta.short_description = 'Estado'

    def link_acceso(self, obj):
        url = f'/invitacion/{obj.token}/'
        return format_html(
            '<a href="{}" target="_blank" style="color: #00ff9d;">🔗 Ver Invitación</a>',
            url
        )
    link_acceso.short_description = 'Acceso'

    def get_object(self, request, object_id, from_field=None):
        obj = super().get_object(request, object_id, from_field)
        if obj is not None:
            obj._request = request
        return obj

    def link_qr(self, obj):
        if not obj or not obj.pk:
            return 'Guarda la invitación para generar el código QR.'
        request = getattr(obj, '_request', None)
        url = obj.get_link_absoluto(request)
        qr_api = f"https://api.qrserver.com/v1/create-qr-code/?size=200x200&data={quote(url, safe='')}"
        return format_html(
            '<div style="text-align: center;">'
            '<img src="{}" alt="QR" style="border: 2px solid #00ff9d; border-radius: 8px;"><br>'
            '<small style="color: #94a3b8; word-break: break-all;">{}</small>'
            '</div>',
            qr_api,
            url,
        )
    link_qr.short_description = 'Código QR y Link'

@admin.register(RespuestaRSVP)
class RespuestaRSVPAdmin(admin.ModelAdmin):
    list_display = ('invitacion_nombre', 'estado', 'lleva_acompanantes', 'cantidad_acompanantes', 'total_personas', 'fecha_respuesta')
    list_filter = ('estado', 'lleva_acompanantes', 'fecha_respuesta')
    search_fields = ('invitacion__nombre_invitado', 'mensaje')
    readonly_fields = ('invitacion', 'fecha_respuesta', 'total_personas')

    def invitacion_nombre(self, obj):
        return obj.invitacion.nombre_invitado
    invitacion_nombre.short_description = 'Invitado'


@admin.register(CartaNavidad)
class CartaNavidadAdmin(admin.ModelAdmin):
    list_display = ('destinatario', 'remitente', 'categoria', 'link_acceso', 'fecha_actualizacion')
    list_filter = ('categoria', 'fecha_creacion')
    search_fields = ('destinatario', 'remitente', 'mensaje', 'token')
    readonly_fields = ('token', 'fecha_creacion', 'fecha_actualizacion')

    def link_acceso(self, obj):
        url = f'/carta-navidad/{obj.token}/'
        return format_html('<a href="{}" target="_blank">Ver Carta</a>', url)
    link_acceso.short_description = 'Enlace'


@admin.register(DeseoNavidad)
class DeseoNavidadAdmin(admin.ModelAdmin):
    list_display = ('de', 'para', 'categoria', 'fecha_creacion')
    list_filter = ('categoria', 'fecha_creacion')
    search_fields = ('de', 'para', 'deseo')