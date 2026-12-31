import datetime
import uuid
from django.db import models
from django.utils import timezone

class ConfiguracionEvento(models.Model):
    """
    Modelo Singleton para guardar la información global del evento.
    Solo debe existir un registro en la base de datos.
    """
    titulo_evento = models.CharField(max_length=200, default="Cóctel de Celebración")
    fecha = models.DateField(verbose_name="Fecha del evento")
    hora = models.TimeField(verbose_name="Hora del evento")
    lugar = models.CharField(
        max_length=255,
        default="Psj. Machitún 915, La Pintana",
        verbose_name="Lugar / Dirección",
    )
    organizador = models.CharField(max_length=150, default="Celebración de Titulación", verbose_name="Nombre del organizador/motivo")

    class Meta:
        verbose_name = "Configuración del Evento"
        verbose_name_plural = "Configuración del Evento"

    def __str__(self):
        return f"Configuración: {self.titulo_evento}"

    def save(self, *args, **kwargs):
        # Forzar a que solo exista un registro (Singleton)
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(
            pk=1,
            defaults={
                'titulo_evento': 'Cóctel de Celebración',
                'fecha': datetime.date(2026, 12, 15),
                'hora': datetime.time(19, 30),
                'lugar': 'Psj. Machitún 915, La Pintana',
                'organizador': 'Celebración de Titulación',
            },
        )
        return obj


class Invitacion(models.Model):
    """
    Modelo para crear invitaciones personalizadas con link único.
    """
    nombre_invitado = models.CharField(
        max_length=150,
        verbose_name='Nombre del Invitado'
    )
    email = models.EmailField(
        blank=True,
        null=True,
        verbose_name='Correo Electrónico'
    )
    token = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
        verbose_name='Token Único'
    )
    fecha_creacion = models.DateTimeField(
        default=timezone.now,
        verbose_name='Fecha de Creación'
    )
    activa = models.BooleanField(
        default=True,
        verbose_name='Invitación Activa'
    )
    puede_llevar_acompanante = models.BooleanField(
        default=False,
        verbose_name='¿Puede llevar acompañante (+1)?'
    )

    class Meta:
        verbose_name = 'Invitación'
        verbose_name_plural = 'Invitaciones'
        ordering = ['-fecha_creacion']

    def __str__(self):
        return f"Invitación para {self.nombre_invitado}"

    def get_link_absoluto(self, request=None):
        """Genera el link completo de la invitación"""
        if request:
            return request.build_absolute_uri(f'/invitacion/{self.token}/')
        return f'/invitacion/{self.token}/'

    def tiene_respuesta(self):
        """Verifica si ya hay una respuesta registrada"""
        return hasattr(self, 'respuesta')


class RespuestaRSVP(models.Model):
    """
    Modelo para almacenar la respuesta RSVP de cada invitación.
    """
    ESTADOS = [
        ('PENDIENTE', 'Pendiente'),
        ('CONFIRMADO', 'Confirmado (Asiste)'),
        ('RECHAZADO', 'Rechazado (No asiste)'),
    ]

    invitacion = models.OneToOneField(
        Invitacion,
        on_delete=models.CASCADE,
        related_name='respuesta',
        verbose_name='Invitación'
    )
    estado = models.CharField(
        max_length=20,
        choices=ESTADOS,
        default='PENDIENTE',
        verbose_name='Estado'
    )
    lleva_acompanantes = models.BooleanField(
        default=False,
        verbose_name='¿Lleva acompañantes?'
    )
    cantidad_acompanantes = models.PositiveIntegerField(
        default=0,
        verbose_name='Cantidad de Acompañantes'
    )
    mensaje = models.TextField(
        blank=True,
        null=True,
        verbose_name='Mensaje o Dedicatoria'
    )
    fecha_respuesta = models.DateTimeField(
        auto_now=True,
        verbose_name='Fecha de Respuesta'
    )

    class Meta:
        verbose_name = 'Respuesta RSVP'
        verbose_name_plural = 'Respuestas RSVP'
        ordering = ['-fecha_respuesta']

    def __str__(self):
        return f"{self.invitacion.nombre_invitado} - {self.get_estado_display()}"

    def total_personas(self):
        """Calcula el total de personas (invitado + acompañantes)"""
        if self.estado == 'CONFIRMADO':
            return 1 + self.cantidad_acompanantes
        return 0


class CartaNavidad(models.Model):
    """
    Carta personalizada de Navidad con enlace único UUID (igual que Invitacion).
    """
    CATEGORIAS = [
        ('amigos', 'Amigos'),
        ('familia', 'Familia'),
        ('pareja', 'Pareja'),
        ('fin_de_anio', 'Fin de Año'),
    ]

    token = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
        verbose_name='Token Único',
    )
    categoria = models.CharField(
        max_length=20,
        choices=CATEGORIAS,
        default='familia',
        verbose_name='Categoría',
    )
    destinatario = models.CharField(
        max_length=100,
        verbose_name='Para (Destinatario)',
    )
    remitente = models.CharField(
        max_length=100,
        verbose_name='De (Remitente)',
    )
    despedida = models.CharField(
        max_length=100,
        blank=True,
        default='',
        verbose_name='Despedida',
    )
    mensaje = models.TextField(
        max_length=1500,
        verbose_name='Mensaje',
    )
    posdata = models.CharField(
        max_length=250,
        blank=True,
        default='',
        verbose_name='Posdata (P.D.)',
    )
    fecha_creacion = models.DateTimeField(
        default=timezone.now,
        verbose_name='Fecha de Creación',
    )
    fecha_actualizacion = models.DateTimeField(
        auto_now=True,
        verbose_name='Última Actualización',
    )

    class Meta:
        verbose_name = 'Carta de Navidad'
        verbose_name_plural = 'Cartas de Navidad'
        ordering = ['-fecha_actualizacion']

    def __str__(self):
        return f"Carta para {self.destinatario} ({self.get_categoria_display()})"

    def get_link_absoluto(self, request=None):
        """Genera el link corto único de la carta según su módulo."""
        base = 'carta-fin-de-anio' if self.categoria == 'fin_de_anio' else 'carta-navidad'
        path = f'/{base}/{self.token}/'
        if request:
            return request.build_absolute_uri(path)
        return path


class DeseoNavidad(models.Model):
    """
    Respuesta / deseo navideño enviado desde una carta.
    """
    carta = models.ForeignKey(
        CartaNavidad,
        on_delete=models.CASCADE,
        related_name='deseos',
        null=True,
        blank=True,
        verbose_name='Carta',
    )
    de = models.CharField(max_length=100, verbose_name='De')
    para = models.CharField(max_length=100, blank=True, default='', verbose_name='Para')
    categoria = models.CharField(max_length=20, default='familia', verbose_name='Categoría')
    deseo = models.TextField(max_length=1000, verbose_name='Deseo')
    fecha_creacion = models.DateTimeField(default=timezone.now, verbose_name='Fecha')

    class Meta:
        verbose_name = 'Deseo de Navidad'
        verbose_name_plural = 'Deseos de Navidad'
        ordering = ['-fecha_creacion']

    def __str__(self):
        return f"Deseo de {self.de} para {self.para}"