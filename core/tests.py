import datetime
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
        self.assertEqual(config.titulo_evento, 'Cóctel de Celebración')
        self.assertEqual(config.fecha, datetime.date(2026, 12, 15))
        self.assertEqual(config.hora, datetime.time(19, 30))
        self.assertEqual(config.lugar, 'Psj. Machitún 915, La Pintana')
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
        self.assertContains(res, 'gala-countdown')
        self.assertContains(res, 'data-event-iso=')
        self.assertNotContains(res, 'id="acompanantes-section"')
        self.assertContains(res, 'Invitación personal (1 persona)')

    @override_settings(
        STORAGES={
            'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
            'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
        }
    )
    def test_invitacion_view_shows_plus_one_section_when_allowed(self):
        inv = Invitacion.objects.create(
            nombre_invitado='Invitado Plus One',
            puede_llevar_acompanante=True,
        )
        res = self.client.get(reverse('invitacion_personalizada', args=[inv.token]))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, 'id="acompanantes-section"')
        self.assertContains(res, 'Invitación válida para 2 personas')

    @override_settings(
        STORAGES={
            'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
            'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
        }
    )
    def test_invitacion_view_renders_differentiated_declined_response(self):
        inv = Invitacion.objects.create(nombre_invitado='Camila Rojas')
        RespuestaRSVP.objects.create(invitacion=inv, estado='RECHAZADO')
        res = self.client.get(reverse('invitacion_personalizada', args=[inv.token]))
        self.assertEqual(res.status_code, 200)
        self.assertNotContains(res, '¡Nos vemos para brindar juntos!')
        self.assertContains(res, 'Agradecemos mucho que nos hayas avisado')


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
        self.invitacion = Invitacion.objects.create(
            nombre_invitado='Juan Pérez',
            puede_llevar_acompanante=True,
        )
        self.url = reverse('responder_rsvp', args=[self.invitacion.token])

    def _post_json(self, payload, url=None):
        return self.client.post(
            url or self.url,
            data=json.dumps(payload),
            content_type='application/json',
        )

    def test_rejects_missing_asiste(self):
        res = self._post_json({'mensaje': 'Hola'})
        self.assertEqual(res.status_code, 400)

    def test_rejects_non_boolean_asiste(self):
        res = self._post_json({'asiste': 'si'})
        self.assertEqual(res.status_code, 400)

    def test_rejects_companions_when_not_permitted(self):
        inv_solo = Invitacion.objects.create(
            nombre_invitado='Solo Personal',
            puede_llevar_acompanante=False,
        )
        url_solo = reverse('responder_rsvp', args=[inv_solo.token])
        res = self._post_json(
            {
                'asiste': True,
                'lleva_acompanantes': True,
                'cantidad_acompanantes': 1,
            },
            url=url_solo,
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn('no incluye acompañante', res.json()['error'])

        ok_res = self._post_json(
            {
                'asiste': True,
                'lleva_acompanantes': False,
                'cantidad_acompanantes': 0,
            },
            url=url_solo,
        )
        self.assertEqual(ok_res.status_code, 200)

    def test_rejects_invalid_or_more_than_one_companion(self):
        for cantidad in (-2, 0, 2, 5, 'abc', True):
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

    def test_accepts_valid_confirmation_with_one_companion_and_blocks_duplicate(self):
        res = self._post_json({
            'asiste': True,
            'lleva_acompanantes': True,
            'cantidad_acompanantes': 1,
            'mensaje': '¡Felicidades!',
        })
        self.assertEqual(res.status_code, 200)
        respuesta = RespuestaRSVP.objects.get(invitacion=self.invitacion)
        self.assertEqual(respuesta.estado, 'CONFIRMADO')
        self.assertTrue(respuesta.lleva_acompanantes)
        self.assertEqual(respuesta.cantidad_acompanantes, 1)
        self.assertEqual(respuesta.mensaje, '¡Felicidades!')

        dup = self._post_json({'asiste': False})
        self.assertEqual(dup.status_code, 400)

    def test_rejection_ignores_companions_and_message(self):
        res = self._post_json({
            'asiste': False,
            'lleva_acompanantes': True,
            'cantidad_acompanantes': 1,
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

    def test_root_redirects_to_dashboard(self):
        res = self.client.get('/')
        self.assertRedirects(res, reverse('dashboard'), fetch_redirect_response=False)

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
        self.assertIn('puede_llevar_acompanante', item)
        self.assertTrue(item['tiene_respuesta'])

    def test_crear_invitacion_sets_puede_llevar_acompanante(self):
        self.client.force_login(self.user)
        res = self.client.post(
            reverse('crear_invitacion'),
            {'nombre': 'Pedro Soto', 'puede_llevar_acompanante': 'on'},
        )
        self.assertEqual(res.status_code, 302)
        inv = Invitacion.objects.get(nombre_invitado='Pedro Soto')
        self.assertTrue(inv.puede_llevar_acompanante)

        self.client.post(reverse('crear_invitacion'), {'nombre': 'Lucía Díaz'})
        inv_solo = Invitacion.objects.get(nombre_invitado='Lucía Díaz')
        self.assertFalse(inv_solo.puede_llevar_acompanante)

    def test_toggle_acompanante_endpoint(self):
        self.client.force_login(self.user)
        inv = Invitacion.objects.create(nombre_invitado='Diego Vega')
        url = reverse('toggle_acompanante', args=[inv.token])

        res1 = self.client.post(url)
        self.assertEqual(res1.status_code, 200)
        self.assertTrue(res1.json()['puede_llevar_acompanante'])
        inv.refresh_from_db()
        self.assertTrue(inv.puede_llevar_acompanante)

        res2 = self.client.post(url)
        self.assertEqual(res2.status_code, 200)
        self.assertFalse(res2.json()['puede_llevar_acompanante'])

        RespuestaRSVP.objects.create(invitacion=inv, estado='CONFIRMADO')
        res3 = self.client.post(url)
        self.assertEqual(res3.status_code, 400)
