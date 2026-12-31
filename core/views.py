import datetime
import json
import logging
from django.db import IntegrityError
from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.utils import timezone
from .models import Invitacion, RespuestaRSVP, ConfiguracionEvento, CartaNavidad, DeseoNavidad

logger = logging.getLogger(__name__)
MAX_ACOMPANANTES = 1
MAX_MENSAJE_LENGTH = 500


@login_required(login_url='/admin/login/')
def home_view(request):
    """
    Ruta raíz: Hub principal con tarjetas de acceso a Invitaciones y Cartas.
    """
    invitaciones = Invitacion.objects.all()
    total_invitaciones = invitaciones.count()
    invitaciones_confirmadas = invitaciones.filter(respuesta__estado='CONFIRMADO').count()
    invitaciones_pendientes = total_invitaciones - invitaciones.filter(respuesta__isnull=False).count()

    cartas = CartaNavidad.objects.all()
    total_cartas_navidad = cartas.filter(categoria__in=['amigos', 'familia', 'pareja']).count()
    total_cartas_fin_anio = cartas.filter(categoria='fin_de_anio').count()
    total_deseos_navidad = DeseoNavidad.objects.filter(categoria__in=['amigos', 'familia', 'pareja']).count()
    total_deseos_fin_anio = DeseoNavidad.objects.filter(categoria='fin_de_anio').count()

    context = {
        'total_invitaciones': total_invitaciones,
        'invitaciones_confirmadas': invitaciones_confirmadas,
        'invitaciones_pendientes': invitaciones_pendientes,
        'total_cartas_navidad': total_cartas_navidad,
        'total_cartas_fin_anio': total_cartas_fin_anio,
        'total_deseos_navidad': total_deseos_navidad,
        'total_deseos_fin_anio': total_deseos_fin_anio,
    }
    return render(request, 'hub.html', context)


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


def _serialize_carta(carta, request):
    return {
        'id': str(carta.token),
        'token': str(carta.token),
        'category': carta.categoria,
        'recipient': carta.destinatario,
        'sender': carta.remitente,
        'closing': carta.despedida,
        'message': carta.mensaje,
        'postscript': carta.posdata,
        'url': carta.get_link_absoluto(request),
        'updatedAt': carta.fecha_actualizacion.isoformat(),
    }


def _serialize_deseo(deseo):
    return {
        'id': deseo.id,
        'de': deseo.de,
        'para': deseo.para,
        'categoria': deseo.categoria,
        'deseo': deseo.deseo,
        'fecha': deseo.fecha_creacion.isoformat(),
        'cartaToken': str(deseo.carta.token) if deseo.carta_id else None,
    }


NAVIDAD_CATEGORIES = ('amigos', 'familia', 'pareja')


@login_required(login_url='/admin/login/')
def carta_navidad_view(request):
    """
    Vista protegida: Panel, editor y vista previa exclusivo de Cartas de Navidad.
    """
    context = {
        'is_shared_view': False,
        'module': 'navidad',
        'carta_data': None,
        'carta_token': '',
    }
    return render(request, 'carta_navidad/index.html', context)


def carta_navidad_detalle_view(request, token):
    """
    Vista pública: Muestra únicamente el sobre y la carta de Navidad por token UUID.
    """
    carta = get_object_or_404(CartaNavidad, token=token, categoria__in=NAVIDAD_CATEGORIES)
    context = {
        'is_shared_view': True,
        'module': 'navidad',
        'carta_data': {
            'id': str(carta.token),
            'token': str(carta.token),
            'category': carta.categoria,
            'recipient': carta.destinatario,
            'sender': carta.remitente,
            'closing': carta.despedida,
            'message': carta.mensaje,
            'postscript': carta.posdata,
            'url': carta.get_link_absoluto(request),
        },
        'carta_token': str(carta.token),
    }
    return render(request, 'carta_navidad/index.html', context)


@login_required(login_url='/admin/login/')
def carta_navidad_list_api(request):
    """
    API protegida: Lista únicamente cartas y deseos de Navidad.
    """
    cartas = CartaNavidad.objects.filter(categoria__in=NAVIDAD_CATEGORIES).order_by('-fecha_actualizacion')
    deseos = DeseoNavidad.objects.select_related('carta').filter(categoria__in=NAVIDAD_CATEGORIES).order_by('-fecha_creacion')
    return JsonResponse({
        'cartas': [_serialize_carta(c, request) for c in cartas],
        'deseos': [_serialize_deseo(d) for d in deseos],
    })


@login_required(login_url='/admin/login/')
def carta_navidad_guardar_api(request):
    """
    API protegida: Crea o actualiza una carta de Navidad y devuelve su link corto UUID.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    try:
        data = json.loads(request.body)
        if not isinstance(data, dict):
            return JsonResponse({'error': 'Formato inválido'}, status=400)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'JSON inválido'}, status=400)

    categoria = str(data.get('category', 'familia')).strip().lower()
    if categoria not in NAVIDAD_CATEGORIES:
        categoria = 'familia'

    destinatario = str(data.get('recipient', '')).strip()[:100]
    remitente = str(data.get('sender', '')).strip()[:100]
    despedida = str(data.get('closing', '')).strip()[:100]
    mensaje = str(data.get('message', '')).strip()[:1500]
    posdata = str(data.get('postscript', '')).strip()[:250]

    if not destinatario or not remitente or not mensaje:
        return JsonResponse(
            {'error': 'Completa destinatario, remitente y mensaje.'},
            status=400,
        )

    token = str(data.get('token') or data.get('id') or '').strip()
    carta = None
    if token:
        try:
            carta = CartaNavidad.objects.filter(token=token, categoria__in=NAVIDAD_CATEGORIES).first()
        except Exception:
            carta = None

    if carta:
        carta.categoria = categoria
        carta.destinatario = destinatario
        carta.remitente = remitente
        carta.despedida = despedida
        carta.mensaje = mensaje
        carta.posdata = posdata
        carta.save()
    else:
        carta = CartaNavidad.objects.create(
            categoria=categoria,
            destinatario=destinatario,
            remitente=remitente,
            despedida=despedida,
            mensaje=mensaje,
            posdata=posdata,
        )

    return JsonResponse({
        'status': 'ok',
        'carta': _serialize_carta(carta, request),
    })


@login_required(login_url='/admin/login/')
def carta_navidad_eliminar_api(request, token):
    """
    API protegida: Elimina una carta de Navidad guardada.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    carta = get_object_or_404(CartaNavidad, token=token, categoria__in=NAVIDAD_CATEGORIES)
    carta.delete()
    return JsonResponse({'status': 'ok'})


def carta_navidad_deseo_api(request, token):
    """
    API pública: Guarda el deseo de respuesta de una carta de Navidad.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    carta = get_object_or_404(CartaNavidad, token=token, categoria__in=NAVIDAD_CATEGORIES)
    try:
        data = json.loads(request.body)
        if not isinstance(data, dict):
            return JsonResponse({'error': 'Formato inválido'}, status=400)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'JSON inválido'}, status=400)

    de = str(data.get('de', '')).strip()[:100]
    deseo_texto = str(data.get('deseo', '')).strip()[:1000]
    if not de or not deseo_texto:
        return JsonResponse({'error': 'Escribe tu nombre y tu deseo.'}, status=400)

    deseo = DeseoNavidad.objects.create(
        carta=carta,
        de=de,
        para=carta.remitente,
        categoria=carta.categoria,
        deseo=deseo_texto,
    )
    return JsonResponse({'status': 'ok', 'deseo': _serialize_deseo(deseo)})


@login_required(login_url='/admin/login/')
def carta_navidad_deseo_eliminar_api(request, deseo_id):
    """
    API protegida: Elimina un deseo guardado.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    deseo = get_object_or_404(DeseoNavidad, pk=deseo_id)
    deseo.delete()
    return JsonResponse({'status': 'ok'})


# =============================================================================
# MÓDULO INDEPENDIENTE: CARTAS DE FIN DE AÑO
# =============================================================================
@login_required(login_url='/admin/login/')
def carta_fin_de_anio_view(request):
    """
    Vista protegida: Panel, editor y vista previa exclusivo de Cartas de Fin de Año.
    """
    context = {
        'is_shared_view': False,
        'module': 'fin_de_anio',
        'carta_data': None,
        'carta_token': '',
    }
    return render(request, 'carta_navidad/index.html', context)


def carta_fin_de_anio_detalle_view(request, token):
    """
    Vista pública: Muestra únicamente el sobre y la carta de Fin de Año por token UUID.
    """
    carta = get_object_or_404(CartaNavidad, token=token, categoria='fin_de_anio')
    context = {
        'is_shared_view': True,
        'module': 'fin_de_anio',
        'carta_data': {
            'id': str(carta.token),
            'token': str(carta.token),
            'category': carta.categoria,
            'recipient': carta.destinatario,
            'sender': carta.remitente,
            'closing': carta.despedida,
            'message': carta.mensaje,
            'postscript': carta.posdata,
            'url': carta.get_link_absoluto(request),
        },
        'carta_token': str(carta.token),
    }
    return render(request, 'carta_navidad/index.html', context)


@login_required(login_url='/admin/login/')
def carta_fin_de_anio_list_api(request):
    """
    API protegida: Lista únicamente cartas y deseos de Fin de Año.
    """
    cartas = CartaNavidad.objects.filter(categoria='fin_de_anio').order_by('-fecha_actualizacion')
    deseos = DeseoNavidad.objects.select_related('carta').filter(categoria='fin_de_anio').order_by('-fecha_creacion')
    return JsonResponse({
        'cartas': [_serialize_carta(c, request) for c in cartas],
        'deseos': [_serialize_deseo(d) for d in deseos],
    })


@login_required(login_url='/admin/login/')
def carta_fin_de_anio_guardar_api(request):
    """
    API protegida: Crea o actualiza una carta de Fin de Año y devuelve su link corto UUID.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    try:
        data = json.loads(request.body)
        if not isinstance(data, dict):
            return JsonResponse({'error': 'Formato inválido'}, status=400)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'JSON inválido'}, status=400)

    destinatario = str(data.get('recipient', '')).strip()[:100]
    remitente = str(data.get('sender', '')).strip()[:100]
    despedida = str(data.get('closing', '')).strip()[:100]
    mensaje = str(data.get('message', '')).strip()[:1500]
    posdata = str(data.get('postscript', '')).strip()[:250]

    if not destinatario or not remitente or not mensaje:
        return JsonResponse(
            {'error': 'Completa destinatario, remitente y mensaje.'},
            status=400,
        )

    token = str(data.get('token') or data.get('id') or '').strip()
    carta = None
    if token:
        try:
            carta = CartaNavidad.objects.filter(token=token, categoria='fin_de_anio').first()
        except Exception:
            carta = None

    if carta:
        carta.destinatario = destinatario
        carta.remitente = remitente
        carta.despedida = despedida
        carta.mensaje = mensaje
        carta.posdata = posdata
        carta.save()
    else:
        carta = CartaNavidad.objects.create(
            categoria='fin_de_anio',
            destinatario=destinatario,
            remitente=remitente,
            despedida=despedida,
            mensaje=mensaje,
            posdata=posdata,
        )

    return JsonResponse({
        'status': 'ok',
        'carta': _serialize_carta(carta, request),
    })


@login_required(login_url='/admin/login/')
def carta_fin_de_anio_eliminar_api(request, token):
    """
    API protegida: Elimina una carta de Fin de Año guardada.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    carta = get_object_or_404(CartaNavidad, token=token, categoria='fin_de_anio')
    carta.delete()
    return JsonResponse({'status': 'ok'})


def carta_fin_de_anio_deseo_api(request, token):
    """
    API pública: Guarda el deseo de respuesta de una carta de Fin de Año.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    carta = get_object_or_404(CartaNavidad, token=token, categoria='fin_de_anio')
    try:
        data = json.loads(request.body)
        if not isinstance(data, dict):
            return JsonResponse({'error': 'Formato inválido'}, status=400)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'JSON inválido'}, status=400)

    de = str(data.get('de', '')).strip()[:100]
    deseo_texto = str(data.get('deseo', '')).strip()[:1000]
    if not de or not deseo_texto:
        return JsonResponse({'error': 'Escribe tu nombre y tu deseo.'}, status=400)

    deseo = DeseoNavidad.objects.create(
        carta=carta,
        de=de,
        para=carta.remitente,
        categoria='fin_de_anio',
        deseo=deseo_texto,
    )
    return JsonResponse({'status': 'ok', 'deseo': _serialize_deseo(deseo)})