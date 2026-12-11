/**
 * ========================================
 * VARIABLES GLOBALES
 * ========================================
 */
let asiste = null;
let llevaAcompanantes = null;
let refreshInterval = null;
let countdownInterval = null;
const REFRESH_INTERVAL = 10000; // 10 segundos

/**
 * ========================================
 * FORMULARIO RSVP - INVITACIÓN
 * ========================================
 */

function seleccionarAsistencia(valor) {
    asiste = valor;

    const btnSi = document.getElementById('btn-si');
    const btnNo = document.getElementById('btn-no');
    const acompanantesSection = document.getElementById('acompanantes-section');
    const mensajeSection = document.getElementById('mensaje-section');
    const btnSubmit = document.getElementById('btn-submit');

    if (!btnSi) return; // No estamos en la página de invitación

    btnSi.classList.remove('active');
    btnNo.classList.remove('active');
    btnSi.setAttribute('aria-pressed', String(Boolean(valor)));
    btnNo.setAttribute('aria-pressed', String(!valor));

    if (valor) {
        btnSi.classList.add('active');
        if (acompanantesSection) acompanantesSection.style.display = 'block';
        if (mensajeSection) mensajeSection.style.display = 'block';
        btnSubmit.style.display = 'flex';
    } else {
        btnNo.classList.add('active');
        llevaAcompanantes = false;
        if (acompanantesSection) acompanantesSection.style.display = 'none';
        if (mensajeSection) mensajeSection.style.display = 'none';
        btnSubmit.style.display = 'flex';
    }
}

function seleccionarAcompanantes(valor) {
    llevaAcompanantes = valor;

    const btnAcompSi = document.getElementById('btn-acomp-si');
    const btnAcompNo = document.getElementById('btn-acomp-no');
    const cantidadSection = document.getElementById('cantidad-section');

    if (!btnAcompSi) return;

    btnAcompSi.classList.remove('active');
    btnAcompNo.classList.remove('active');
    btnAcompSi.setAttribute('aria-pressed', String(Boolean(valor)));
    btnAcompNo.setAttribute('aria-pressed', String(!valor));

    if (valor) {
        btnAcompSi.classList.add('active');
        if (cantidadSection) cantidadSection.style.display = 'block';
    } else {
        btnAcompNo.classList.add('active');
        if (cantidadSection) cantidadSection.style.display = 'none';
    }
}

function inicializarContadorMensaje() {
    const textarea = document.getElementById('mensaje');
    const counter = document.getElementById('mensaje-counter');
    if (!textarea || !counter) return;

    const actualizar = () => {
        counter.textContent = `${textarea.value.length} / 500`;
    };
    textarea.addEventListener('input', actualizar);
    actualizar();
}

function inicializarCuentaRegresiva() {
    const container = document.getElementById('gala-countdown');
    if (!container) return;

    const eventIso = container.dataset.eventIso;
    if (!eventIso) return;

    const targetTime = Date.parse(eventIso);
    if (Number.isNaN(targetTime)) return;

    const elDays = document.getElementById('cd-days');
    const elHours = document.getElementById('cd-hours');
    const elMinutes = document.getElementById('cd-minutes');
    const elSeconds = document.getElementById('cd-seconds');

    const pad = n => String(n).padStart(2, '0');

    const render = () => {
        const diff = targetTime - Date.now();
        if (diff <= 0) {
            if (countdownInterval) {
                clearInterval(countdownInterval);
                countdownInterval = null;
            }
            const msg = document.createElement('p');
            msg.className = 'gala-countdown-live';
            msg.textContent = '¡El gran día ha llegado!';
            container.replaceChildren(msg);
            return;
        }

        const totalSeconds = Math.floor(diff / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (elDays) elDays.textContent = pad(days);
        if (elHours) elHours.textContent = pad(hours);
        if (elMinutes) elMinutes.textContent = pad(minutes);
        if (elSeconds) elSeconds.textContent = pad(seconds);
    };

    render();
    countdownInterval = setInterval(render, 1000);
}

function mostrarMensaje(texto, tipo) {
    const statusMsg = document.getElementById('status-msg');
    if (!statusMsg) return;

    statusMsg.innerText = texto;
    statusMsg.className = `show ${tipo}`;

    setTimeout(() => {
        statusMsg.classList.remove('show');
    }, 4000);
}

async function enviarRSVP() {
    const rsvpForm = document.getElementById('rsvpForm');
    const csrfToken = document.getElementById('csrf-token');
    const token = document.getElementById('token');
    const btnSubmit = document.getElementById('btn-submit');

    if (!csrfToken || !token) return;

    if (asiste === null) {
        mostrarMensaje('Debes seleccionar si asistirás o no.', 'error');
        return;
    }

    const permiteAcompanante = rsvpForm && rsvpForm.dataset.permiteAcompanante === 'true';

    if (asiste && permiteAcompanante && llevaAcompanantes === null) {
        mostrarMensaje('Indica si asistirás con 1 acompañante o solo(a).', 'error');
        return;
    }

    const incluyeAcompanante = Boolean(asiste && permiteAcompanante && llevaAcompanantes === true);
    const cantidad = incluyeAcompanante ? 1 : 0;
    const mensajeInput = document.getElementById('mensaje');
    const mensaje = asiste && mensajeInput ? mensajeInput.value.trim() : '';

    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Procesando...';

    try {
        const res = await fetch(`/api/responder/${token.value}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrfToken.value
            },
            body: JSON.stringify({
                asiste: asiste,
                lleva_acompanantes: incluyeAcompanante,
                cantidad_acompanantes: cantidad,
                mensaje: mensaje
            })
        });

        const data = await res.json();

        if (res.ok) {
            window.location.reload();
        } else {
            mostrarMensaje(`Error: ${data.error}`, 'error');
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Confirmar Respuesta';
        }
    } catch (error) {
        mostrarMensaje('Error de conexión. Intenta de nuevo.', 'error');
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Confirmar Respuesta';
        console.error('Error:', error);
    }
}

/**
 * ========================================
 * DASHBOARD - UTILIDADES
 * ========================================
 */

function copiarLink(token) {
    const url = `${window.location.origin}/invitacion/${token}/`;
    navigator.clipboard.writeText(url).then(() => {
        mostrarToast('Link copiado al portapapeles');
    }).catch(err => {
        console.error('Error al copiar:', err);
        mostrarToast('Error al copiar el link');
    });
}

function compartirWhatsapp(nombre, token) {
    const url = `${window.location.origin}/invitacion/${encodeURIComponent(token)}/`;
    const mensaje = `Hola ${nombre}, te invito a mi Cóctel de Celebración el 15 de diciembre a las 19:30 hrs.\n\nPor favor, confirma tu asistencia aquí: ${url}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
}

async function toggleAcompanante(token) {
    const csrfToken = document.getElementById('csrf-token');
    if (!csrfToken) return;

    try {
        const res = await fetch(`/api/invitacion/${encodeURIComponent(token)}/acompanante/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrfToken.value,
                'Accept': 'application/json'
            }
        });

        const data = await res.json();
        if (res.ok) {
            mostrarToast(
                data.puede_llevar_acompanante
                    ? 'Permiso de +1 acompañante activado'
                    : 'Invitación cambiada a solo personal'
            );
            actualizarDashboard();
        } else {
            mostrarToast(data.error || 'No se pudo actualizar el permiso');
        }
    } catch (error) {
        console.error('Error al cambiar permiso de acompañante:', error);
        mostrarToast('Error de conexión al actualizar');
    }
}

function mostrarToast(mensaje) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.querySelector('span').innerText = mensaje;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

/**
 * ========================================
 * DASHBOARD - AUTO-REFRESH Y TABLA
 * ========================================
 */

function esPaginaDashboard() {
    return Boolean(document.getElementById('tabla-invitaciones'));
}

async function actualizarDashboard() {
    if (!esPaginaDashboard()) return;

    try {
        const response = await fetch('/api/dashboard/', {
            headers: { 'Accept': 'application/json' }
        });

        const contentType = response.headers.get('content-type') || '';
        if (!response.ok || !contentType.includes('application/json')) {
            console.error('Error al actualizar dashboard:', response.status);
            return;
        }

        const data = await response.json();

        // Actualizar métricas con animación
        actualizarMetrica('metric-invitaciones', data.total_invitaciones);
        actualizarMetrica('metric-confirmados', data.total_confirmados);
        actualizarMetrica('metric-personas', data.total_personas);
        actualizarMetrica('metric-rechazados', data.total_rechazados);
        actualizarMetrica('metric-pendientes', data.total_pendientes);

        // Actualizar tabla de invitaciones
        if (data.lista_invitaciones) {
            actualizarTablaInvitaciones(data.lista_invitaciones);
            const badge = document.getElementById('badge-count');
            if (badge) badge.innerText = `${data.lista_invitaciones.length} registros`;
        }

        // Actualizar timestamp
        const now = new Date();
        const timeString = now.toLocaleTimeString('es-CL', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const lastUpdate = document.getElementById('last-update');
        if (lastUpdate) lastUpdate.innerText = `Última actualización: ${timeString}`;

    } catch (error) {
        console.error('Error en auto-refresh:', error);
    }
}

function actualizarMetrica(elementId, nuevoValor) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const valorActual = parseInt(element.innerText);

    if (valorActual !== nuevoValor) {
        element.parentElement.classList.add('updating');
        element.innerText = nuevoValor;

        setTimeout(() => {
            element.parentElement.classList.remove('updating');
        }, 500);
    }
}

function crearIcono(clases) {
    const icon = document.createElement('i');
    icon.className = clases;
    return icon;
}

function actualizarTablaInvitaciones(lista) {
    const tbody = document.getElementById('tabla-invitaciones');
    if (!tbody) return;

    if (lista.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'empty-state';
        td.appendChild(crearIcono('fa-solid fa-inbox'));
        const p = document.createElement('p');
        p.textContent = 'Aún no hay invitaciones creadas.';
        td.appendChild(p);
        tr.appendChild(td);
        tbody.replaceChildren(tr);
        return;
    }

    const estadosPermitidos = new Set(['confirmado', 'rechazado', 'pendiente']);
    const fragment = document.createDocumentFragment();

    lista.forEach(inv => {
        const tr = document.createElement('tr');

        // Columna: Invitado
        const tdNombre = document.createElement('td');
        tdNombre.className = 'name-cell';
        tdNombre.appendChild(crearIcono('fa-regular fa-user'));
        const divInfo = document.createElement('div');
        const strongNombre = document.createElement('strong');
        strongNombre.textContent = inv.nombre || '';
        const smallEmail = document.createElement('small');
        smallEmail.textContent = inv.email || 'Sin email';
        divInfo.appendChild(strongNombre);
        divInfo.appendChild(smallEmail);
        tdNombre.appendChild(divInfo);
        tr.appendChild(tdNombre);

        // Columna: Estado
        const tdEstado = document.createElement('td');
        const badge = document.createElement('span');
        const estadoClase = estadosPermitidos.has(inv.estado_clase) ? inv.estado_clase : 'pendiente';
        badge.className = `status-badge ${estadoClase}`;
        badge.textContent = inv.estado_texto || 'Pendiente';
        tdEstado.appendChild(badge);
        tr.appendChild(tdEstado);

        // Columna: Acompañantes
        const tdAcomp = document.createElement('td');
        tdAcomp.className = 'text-center';
        if (inv.lleva_acompanantes && inv.cantidad_acompanantes > 0) {
            const tag = document.createElement('span');
            tag.className = 'acomp-tag';
            tag.appendChild(crearIcono('fa-solid fa-user-plus'));
            tag.appendChild(document.createTextNode(` +${inv.cantidad_acompanantes}`));
            tdAcomp.appendChild(tag);
        } else if (!inv.tiene_respuesta) {
            const btnToggle = document.createElement('button');
            btnToggle.type = 'button';
            btnToggle.className = inv.puede_llevar_acompanante
                ? 'toggle-acomp-btn enabled'
                : 'toggle-acomp-btn';
            btnToggle.title = inv.puede_llevar_acompanante
                ? 'Clic para quitar permiso de acompañante'
                : 'Clic para permitir 1 acompañante (+1)';
            btnToggle.appendChild(
                crearIcono(inv.puede_llevar_acompanante ? 'fa-solid fa-user-plus' : 'fa-solid fa-user')
            );
            btnToggle.appendChild(
                document.createTextNode(inv.puede_llevar_acompanante ? ' +1 Permitido' : ' Solo personal')
            );
            btnToggle.addEventListener('click', () => toggleAcompanante(inv.token));
            tdAcomp.appendChild(btnToggle);
        } else {
            const muted = document.createElement('span');
            muted.className = 'text-muted';
            muted.textContent = '-';
            tdAcomp.appendChild(muted);
        }
        tr.appendChild(tdAcomp);

        // Columna: Mensaje
        const tdMsg = document.createElement('td');
        tdMsg.className = 'message-cell';
        if (inv.mensaje) {
            tdMsg.title = inv.mensaje;
            tdMsg.appendChild(crearIcono('fa-regular fa-comment'));
            const textoCorto = inv.mensaje.length > 40
                ? `${inv.mensaje.slice(0, 40)}...`
                : inv.mensaje;
            tdMsg.appendChild(document.createTextNode(` ${textoCorto}`));
        } else {
            const muted = document.createElement('span');
            muted.className = 'text-muted';
            muted.textContent = '-';
            tdMsg.appendChild(muted);
        }
        tr.appendChild(tdMsg);

        // Columna: Acciones
        const tdAcciones = document.createElement('td');

        const linkVer = document.createElement('a');
        linkVer.href = `/invitacion/${encodeURIComponent(inv.token)}/`;
        linkVer.target = '_blank';
        linkVer.rel = 'noopener noreferrer';
        linkVer.className = 'action-btn';
        linkVer.title = 'Ver Invitación';
        linkVer.appendChild(crearIcono('fa-solid fa-eye'));
        tdAcciones.appendChild(linkVer);

        const btnCopiar = document.createElement('button');
        btnCopiar.type = 'button';
        btnCopiar.className = 'action-btn';
        btnCopiar.title = 'Copiar Link';
        btnCopiar.appendChild(crearIcono('fa-solid fa-copy'));
        btnCopiar.addEventListener('click', () => copiarLink(inv.token));
        tdAcciones.appendChild(btnCopiar);

        const btnWhatsapp = document.createElement('button');
        btnWhatsapp.type = 'button';
        btnWhatsapp.className = 'action-btn whatsapp-btn';
        btnWhatsapp.title = 'Compartir por WhatsApp';
        btnWhatsapp.appendChild(crearIcono('fa-brands fa-whatsapp'));
        btnWhatsapp.addEventListener('click', () => compartirWhatsapp(inv.nombre, inv.token));
        tdAcciones.appendChild(btnWhatsapp);

        tr.appendChild(tdAcciones);
        fragment.appendChild(tr);
    });

    tbody.replaceChildren(fragment);
}

function iniciarAutoRefresh() {
    if (!esPaginaDashboard()) return;
    detenerAutoRefresh();
    actualizarDashboard();
    refreshInterval = setInterval(actualizarDashboard, REFRESH_INTERVAL);
}

function detenerAutoRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = null;
    }
}

function inicializarDashboard() {
    if (!esPaginaDashboard()) return;

    iniciarAutoRefresh();

    // Pausar auto-refresh cuando la pestaña no está visible
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            detenerAutoRefresh();
        } else {
            iniciarAutoRefresh();
        }
    });
}

function inicializarApp() {
    inicializarCuentaRegresiva();
    inicializarContadorMensaje();
    inicializarDashboard();
}

// Iniciar componentes correspondientes cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarApp);
} else {
    inicializarApp();
}