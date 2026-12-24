import datetime
import json
import logging
from django.db import IntegrityError
from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.utils import timezone
from .models import Invitacion, RespuestaRSVP, ConfiguracionEvento

logger = logging.getLogger(__name__)
MAX_ACOMPANANTES = 1
MAX_MENSAJE_LENGTH = 500


def home_view(request):
    """
    Ruta raíz: redirige al panel de control (o al login si no está autenticado).
    """
    return redirect('dashboard')


def invitacion_view(request, token):
    """
    Vista pública: Muestra la invitación personalizada según el token.
    """
    invitacion = get_object_or_404(Invitacion, token=token, activa=True)
    
    # Verificar si ya existe una respuesta
    respuesta_existente = None
    if hasattr(invitacion, 'respuesta'):
        respuesta_existente = invitacion.respuesta
    
    # Cargar configuración global del evento
    config_evento = ConfiguracionEvento.load()
    event_dt = datetime.datetime.combine(config_evento.fecha, config_evento.hora)
    event_dt_aware = timezone.make_aware(event_dt, timezone.get_current_timezone())

    context = {
        'invitacion': invitacion,
        'respuesta': respuesta_existente,
        'config_evento': config_evento,
        'event_iso': event_dt_aware.isoformat(),
    }

    return render(request, 'invitacion.html', context)


def responder_rsvp(request, token):
    """
    API endpoint: Procesa la respuesta RSVP de una invitación específica.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)
    
    invitacion = get_object_or_404(Invitacion, token=token, activa=True)
    
    # Verificar si ya respondió
    if hasattr(invitacion, 'respuesta'):
        return JsonResponse(
            {'error': 'Esta invitación ya tiene una respuesta registrada'},
            status=400
        )
    
    try:
        data = json.loads(request.body)
        if not isinstance(data, dict):
            return JsonResponse({'error': 'El cuerpo debe ser un objeto JSON'}, status=400)

        asiste = data.get('asiste')
        if not isinstance(asiste, bool):
            return JsonResponse({'error': 'Debes indicar si asistirás o no'}, status=400)

        lleva_acompanantes = data.get('lleva_acompanantes', False)
        if not isinstance(lleva_acompanantes, bool):
            return JsonResponse({'error': 'Valor inválido para acompañantes'}, status=400)

        raw_cantidad = data.get('cantidad_acompanantes', 0)
        if isinstance(raw_cantidad, bool):
            return JsonResponse({'error': 'Cantidad de acompañantes inválida'}, status=400)
        try:
            cantidad_acompanantes = int(raw_cantidad)
        except (TypeError, ValueError):
            return JsonResponse({'error': 'Cantidad de acompañantes inválida'}, status=400)

        raw_mensaje = data.get('mensaje', '')
        if raw_mensaje is None:
            raw_mensaje = ''
        if not isinstance(raw_mensaje, str):
            return JsonResponse({'error': 'El mensaje debe ser texto'}, status=400)
        mensaje = raw_mensaje.strip()
        if len(mensaje) > MAX_MENSAJE_LENGTH:
            return JsonResponse(
                {'error': f'El mensaje no puede superar los {MAX_MENSAJE_LENGTH} caracteres'},
                status=400
            )

        # Validaciones de acompañantes (máximo 1 y solo si la invitación lo permite)
        if asiste:
            if not invitacion.puede_llevar_acompanante:
                if lleva_acompanantes or cantidad_acompanantes > 0:
                    return JsonResponse(
                        {'error': 'Esta invitación no incluye acompañante'},
                        status=400
                    )
                lleva_acompanantes = False
                cantidad_acompanantes = 0
            elif lleva_acompanantes:
                if cantidad_acompanantes < 1 or cantidad_acompanantes > MAX_ACOMPANANTES:
                    return JsonResponse(
                        {'error': 'Solo se permite 1 acompañante por invitación'},
                        status=400
                    )
            else:
                cantidad_acompanantes = 0
        else:
            lleva_acompanantes = False
            cantidad_acompanantes = 0

        # Determinar estado
        estado = 'CONFIRMADO' if asiste else 'RECHAZADO'

        # Crear respuesta
        respuesta = RespuestaRSVP.objects.create(
            invitacion=invitacion,
            estado=estado,
            lleva_acompanantes=lleva_acompanantes,
            cantidad_acompanantes=cantidad_acompanantes,
            mensaje=mensaje if asiste else ''
        )

        return JsonResponse({
            'status': 'ok',
            'estado': respuesta.estado,
            'mensaje': 'Respuesta registrada correctamente'
        })

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Formato JSON inválido'}, status=400)
    except IntegrityError:
        return JsonResponse(
            {'error': 'Esta invitación ya tiene una respuesta registrada'},
            status=400
        )
    except Exception:
        logger.exception('Error inesperado al registrar respuesta RSVP para %s', token)
        return JsonResponse({'error': 'Error interno del servidor'}, status=500)


@login_required(login_url='/admin/login/')
def dashboard_view(request):
    """
    Vista protegida: Panel de control con estadísticas de invitaciones.
    """
    invitaciones = Invitacion.objects.all().prefetch_related('respuesta').order_by('-fecha_creacion')
    
    # Calcular métricas
    total_invitaciones = invitaciones.count()
    total_respuestas = invitaciones.filter(respuesta__isnull=False).count()
    total_confirmados = invitaciones.filter(respuesta__estado='CONFIRMADO').count()
    total_rechazados = invitaciones.filter(respuesta__estado='RECHAZADO').count()
    total_pendientes = total_invitaciones - total_respuestas
    
    # Calcular total de personas (invitados + acompañantes)
    total_personas = sum([
        inv.respuesta.total_personas()
        for inv in invitaciones
        if hasattr(inv, 'respuesta') and inv.respuesta.estado == 'CONFIRMADO'
    ])
    
    # Calcular total de acompañantes
    total_acompanantes = sum([
        inv.respuesta.cantidad_acompanantes
        for inv in invitaciones
        if hasattr(inv, 'respuesta') and inv.respuesta.estado == 'CONFIRMADO'
    ])
    
    context = {
        'invitaciones': invitaciones,
        'total_invitaciones': total_invitaciones,
        'total_respuestas': total_respuestas,
        'total_confirmados': total_confirmados,
        'total_rechazados': total_rechazados,
        'total_pendientes': total_pendientes,
        'total_personas': total_personas,
        'total_acompanantes': total_acompanantes,
    }
    
    return render(request, 'dashboard.html', context)


@login_required(login_url='/admin/login/')
def dashboard_api_view(request):
    """
    API endpoint: Devuelve métricas + lista de invitaciones en JSON para auto-refresh.
    """
    invitaciones = Invitacion.objects.all().prefetch_related('respuesta').order_by('-fecha_creacion')

    # Calcular métricas
    total_invitaciones = invitaciones.count()
    total_confirmados = invitaciones.filter(respuesta__estado='CONFIRMADO').count()
    total_rechazados = invitaciones.filter(respuesta__estado='RECHAZADO').count()
    total_pendientes = total_invitaciones - (total_confirmados + total_rechazados)

    total_personas = sum([
        1 + inv.respuesta.cantidad_acompanantes
        for inv in invitaciones
        if hasattr(inv, 'respuesta') and inv.respuesta.estado == 'CONFIRMADO'
    ])

    # Construir lista con datos estructurados (sin HTML crudo para prevenir XSS)
    lista_invitaciones = []
    for inv in invitaciones:
        respuesta = inv.respuesta if hasattr(inv, 'respuesta') else None

        if respuesta:
            estado_texto = respuesta.get_estado_display()
            estado_clase = respuesta.estado.lower()
        else:
            estado_texto = 'Pendiente'
            estado_clase = 'pendiente'

        lleva_acomp = bool(
            respuesta and respuesta.estado == 'CONFIRMADO' and respuesta.lleva_acompanantes
        )
        cantidad_acomp = respuesta.cantidad_acompanantes if lleva_acomp else 0
        mensaje = respuesta.mensaje if (respuesta and respuesta.mensaje) else ''

        lista_invitaciones.append({
            'nombre': inv.nombre_invitado,
            'email': inv.email or 'Sin email',
            'estado': respuesta.estado if respuesta else 'PENDIENTE',
            'estado_texto': estado_texto,
            'estado_clase': estado_clase,
            'tiene_respuesta': respuesta is not None,
            'puede_llevar_acompanante': inv.puede_llevar_acompanante,
            'lleva_acompanantes': lleva_acomp,
            'cantidad_acompanantes': cantidad_acomp,
            'mensaje': mensaje,
            'token': str(inv.token),
        })

    return JsonResponse({
        'total_invitaciones': total_invitaciones,
        'total_confirmados': total_confirmados,
        'total_rechazados': total_rechazados,
        'total_pendientes': total_pendientes,
        'total_personas': total_personas,
        'lista_invitaciones': lista_invitaciones,
    })


@login_required(login_url='/admin/login/')
def crear_invitacion_view(request):
    """
    Vista para crear nuevas invitaciones desde un formulario web.
    """
    if request.method == 'POST':
        nombre = request.POST.get('nombre', '').strip()
        email = request.POST.get('email', '').strip()
        puede_llevar_acompanante = request.POST.get('puede_llevar_acompanante') == 'on'

        if nombre:
            Invitacion.objects.create(
                nombre_invitado=nombre,
                email=email if email else None,
                puede_llevar_acompanante=puede_llevar_acompanante,
            )
            messages.success(request, f'Invitación creada exitosamente para {nombre}.')
            return redirect('dashboard')
        else:
            messages.error(request, 'El nombre del invitado es obligatorio.')

    return render(request, 'crear_invitacion.html')


@login_required(login_url='/admin/login/')
def toggle_acompanante_view(request, token):
    """
    API endpoint: Permite al administrador habilitar o deshabilitar el permiso de +1.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    invitacion = get_object_or_404(Invitacion, token=token)

    if hasattr(invitacion, 'respuesta'):
        return JsonResponse(
            {'error': 'No se puede cambiar el permiso porque el invitado ya respondió'},
            status=400
        )

    invitacion.puede_llevar_acompanante = not invitacion.puede_llevar_acompanante
    invitacion.save(update_fields=['puede_llevar_acompanante'])

    return JsonResponse({
        'status': 'ok',
        'puede_llevar_acompanante': invitacion.puede_llevar_acompanante,
    })


def carta_navidad_view(request):
    """
    Vista pública: Muestra la experiencia interactiva de Cartas de Navidad.
    """
    return render(request, 'carta_navidad/index.html')