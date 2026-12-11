import json
from django.contrib.admin.sites import AdminSite
from django.contrib.auth import get_user_model
from django.test import Client, RequestFactory, TestCase, override_settings
from django.urls import reverse
from .admin import InvitacionAdmin
from .models import ConfiguracionEvento, Invitacion, RespuestaRSVP


class ConfiguracionEventoTests(TestCase):
    def test_load_creates_singleton_when_empty(self):
        self.assertEqual(ConfiguracionEvento.objects.count(), 0)
        config = ConfiguracionEvento.load()
        self.assertEqual(config.pk, 1)
        self.assertIsNotNone(config.fecha)
        self.assertIsNotNone(config.hora)
        self.assertTrue(config.lugar)
        self.assertEqual(ConfiguracionEvento.load().pk, 1)
        self.assertEqual(ConfiguracionEvento.objects.count(), 1)

    @override_settings(
        STORAGES={
            'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
            'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
        }
    )
    def test_invitacion_view_works_when_config_table_is_empty(self):
        inv = Invitacion.objects.create(nombre_invitado='Invitado Prueba')
        res = self.client.get(reverse('invitacion_personalizada', args=[inv.token]))
        self.assertEqual(res.status_code, 200)
        self.assertEqual(ConfiguracionEvento.objects.count(), 1)


class InvitacionAdminQRTests(TestCase):
    def setUp(self):
        self.site = AdminSite()
        self.admin = InvitacionAdmin(Invitacion, self.site)
        self.factory = RequestFactory()
        self.invitacion = Invitacion.objects.create(nombre_invitado="María O'Connor")

    @override_settings(ALLOWED_HOSTS=['evento.example.com'])
    def test_link_qr_uses_absolute_url_with_request(self):
        request = self.factory.get('/admin/core/invitacion/', HTTP_HOST='evento.example.com')
        obj = self.admin.get_object(request, str(self.invitacion.pk))
        html = self.admin.link_qr(obj)
        expected_url = f'http://evento.example.com/invitacion/{self.invitacion.token}/'
        self.assertIn(expected_url, html)
        self.assertIn('data=http%3A%2F%2Fevento.example.com%2Finvitacion%2F', html)

    def test_link_qr_handles_unsaved_instance(self):
        unsaved = Invitacion(nombre_invitado='Sin guardar')
        self.assertIn('Guarda la invitación', self.admin.link_qr(unsaved))


class ResponderRSVPValidationTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.invitacion = Invitacion.objects.create(nombre_invitado='Juan Pérez')
        self.url = reverse('responder_rsvp', args=[self.invitacion.token])

    def _post_json(self, payload):
        return self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type='application/json',
        )

    def test_rejects_missing_asiste(self):
        res = self._post_json({'mensaje': 'Hola'})
        self.assertEqual(res.status_code, 400)

    def test_rejects_non_boolean_asiste(self):
        res = self._post_json({'asiste': 'si'})
        self.assertEqual(res.status_code, 400)

    def test_rejects_negative_and_zero_companions_when_bringing_guests(self):
        for cantidad in (-2, 0, 6, 'abc', True):
            res = self._post_json({
                'asiste': True,
                'lleva_acompanantes': True,
                'cantidad_acompanantes': cantidad,
            })
            self.assertEqual(res.status_code, 400, f'Failed for cantidad={cantidad!r}')

    def test_rejects_message_too_long(self):
        res = self._post_json({
            'asiste': True,
            'lleva_acompanantes': False,
            'mensaje': 'a' * 501,
        })
        self.assertEqual(res.status_code, 400)

    def test_accepts_valid_confirmation_and_blocks_duplicate(self):
        res = self._post_json({
            'asiste': True,
            'lleva_acompanantes': True,
            'cantidad_acompanantes': 2,
            'mensaje': '¡Felicidades!',
        })
        self.assertEqual(res.status_code, 200)
        respuesta = RespuestaRSVP.objects.get(invitacion=self.invitacion)
        self.assertEqual(respuesta.estado, 'CONFIRMADO')
        self.assertTrue(respuesta.lleva_acompanantes)
        self.assertEqual(respuesta.cantidad_acompanantes, 2)
        self.assertEqual(respuesta.mensaje, '¡Felicidades!')

        dup = self._post_json({'asiste': False})
        self.assertEqual(dup.status_code, 400)

    def test_rejection_ignores_companions_and_message(self):
        res = self._post_json({
            'asiste': False,
            'lleva_acompanantes': True,
            'cantidad_acompanantes': 3,
            'mensaje': 'No podré',
        })
        self.assertEqual(res.status_code, 200)
        respuesta = RespuestaRSVP.objects.get(invitacion=self.invitacion)
        self.assertEqual(respuesta.estado, 'RECHAZADO')
        self.assertFalse(respuesta.lleva_acompanantes)
        self.assertEqual(respuesta.cantidad_acompanantes, 0)
        self.assertEqual(respuesta.mensaje, '')


class DashboardApiTests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(username='admin', password='password123', is_staff=True)
        self.client = Client()
        self.url = reverse('dashboard_api')

    def test_requires_login(self):
        res = self.client.get(self.url)
        self.assertEqual(res.status_code, 302)

    def test_returns_structured_data_without_raw_html(self):
        self.client.force_login(self.user)
        inv = Invitacion.objects.create(nombre_invitado="Ana <script>alert(1)</script> O'Neil")
        RespuestaRSVP.objects.create(
            invitacion=inv,
            estado='CONFIRMADO',
            lleva_acompanantes=True,
            cantidad_acompanantes=2,
            mensaje='<img src=x onerror=alert(1)>',
        )

        res = self.client.get(self.url)
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertEqual(data['total_invitaciones'], 1)
        self.assertEqual(data['total_confirmados'], 1)
        self.assertEqual(data['total_personas'], 3)
        item = data['lista_invitaciones'][0]
        self.assertNotIn('acomp_html', item)
        self.assertNotIn('msg_html', item)
        self.assertEqual(item['cantidad_acompanantes'], 2)
        self.assertTrue(item['lleva_acompanantes'])
        self.assertEqual(item['mensaje'], '<img src=x onerror=alert(1)>')
