(() => {
  'use strict';

  const CATEGORY_CONFIG = {
    amigos: {
      label: 'Carta para Amigos',
      badge: '🥂 Carta para Amigos • Navidad 2026',
      salutationPrefix: '¡Hola, ',
      salutationSuffix: '!',
      sealIcon: '🥂',
      defaultRecipient: 'Mi Gran Amigo',
      defaultSender: 'Javier',
      defaultClosing: '¡Un abrazo enorme y salud por un gran año!',
      templates: [
        {
          title: 'Brindis y gracias',
          text: 'Gracias por todas las risas, conversaciones y buenos momentos que compartimos este año. Que esta Navidad te encuentre rodeado de alegría, buena comida y personas que te quieran mucho. ¡Nos merecemos brindar por todo lo bueno que se viene!',
        },
        {
          title: 'A distancia',
          text: 'Aunque la vida nos tenga con agendas llenas, la amistad verdadera siempre se siente cerca. Espero que esta Navidad sea una pausa linda para descansar, reír y recargar energías. ¡Prometo que pronto nos ponemos al día!',
        },
        {
          title: 'Humor y cariño',
          text: '¡Llegó la época del año donde se vale repetir comida y abrazar sin horario! Gracias por estar siempre ahí en las buenas y en las no tan buenas. Te deseo una Navidad increíble y un año nuevo lleno de metas cumplidas.',
        },
      ],
    },
    familia: {
      label: 'Carta Familiar Especial',
      badge: '🎄 Carta Familiar • Navidad 2026',
      salutationPrefix: 'Querida ',
      salutationSuffix: ',',
      sealIcon: '🎄',
      defaultRecipient: 'Familia',
      defaultSender: 'Javier',
      defaultClosing: 'Con todo mi amor y gratitud,',
      templates: [
        {
          title: 'Agradecimiento familiar',
          text: 'No hay regalo más grande que tenerlos en mi vida. Gracias por el apoyo incondicional, los consejos, las risas en la mesa y por hacer de cada reunión un recuerdo inolvidable. Que esta Navidad llene nuestro hogar de paz, salud y mucho amor.',
        },
        {
          title: 'Hogar y recuerdos',
          text: 'Al mirar atrás este año, me doy cuenta de que lo más valioso siempre ha sido estar unidos. Les deseo una Nochebuena tranquila, cálida y llena de abrazos apretados. Que el nuevo año nos siga regalando salud y motivos para celebrar juntos.',
        },
        {
          title: 'Con cariño a distancia',
          text: 'Aunque a veces los kilómetros o el tiempo no nos dejen vernos tan seguido como quisiéramos, siempre los llevo en mi corazón en estas fechas. Espero que pasen una hermosa Navidad llena de luz y que pronto podamos compartir un gran abrazo.',
        },
      ],
    },
    pareja: {
      label: 'Carta de Pareja',
      badge: '❤️ Carta de Pareja • Navidad 2026',
      salutationPrefix: 'Mi amor, ',
      salutationSuffix: ':',
      sealIcon: '❤',
      defaultRecipient: 'Tú',
      defaultSender: 'Javier',
      defaultClosing: 'Siempre tuyo,',
      templates: [
        {
          title: 'Romántica y sincera',
          text: 'Esta Navidad mi regalo favorito no viene envuelto en papel: eres tú. Gracias por hacer más bonitos mis días simples, por tu paciencia, tu risa y por caminar a mi lado. Que sigamos construyendo recuerdos juntos en cada Navidad que nos toque vivir.',
        },
        {
          title: 'Noche mágica',
          text: 'Entre luces, abrazos y deseos de fin de año, solo quiero recordarte cuánto te quiero y lo afortunado que me siento de compartir este camino contigo. Prometo seguir eligiéndote, cuidándote y haciéndote reír todo el próximo año.',
        },
        {
          title: 'Cómplices y equipo',
          text: 'Gracias por ser mi hogar, mi calma y mi mejor aventura. Este año nos dejó aprendizajes y momentos preciosos, y no imagino celebrarlo con nadie más que contigo. ¡Feliz Navidad, amor! Lo mejor todavía nos espera.',
        },
      ],
    },
  };

  // Referencias del DOM
  const body = document.body;
  const btnModeEnvelope = document.getElementById('btnModeEnvelope');
  const btnModeCreator = document.getElementById('btnModeCreator');
  const btnSound = document.getElementById('btnSound');
  const categoryBar = document.getElementById('categoryBar');
  const countdownBanner = document.getElementById('countdownBanner');

  const envelopeView = document.getElementById('envelopeView');
  const envelopeIntro = document.getElementById('envelopeIntro');
  const envelopeCategoryLabel = document.getElementById('envelopeCategoryLabel');
  const envelopeRecipientName = document.getElementById('envelopeRecipientName');
  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const envelopeFrontName = document.getElementById('envelopeFrontName');
  const envelopeFrontSender = document.getElementById('envelopeFrontSender');
  const sealIcon = document.getElementById('sealIcon');
  const btnOpenSeal = document.getElementById('btnOpenSeal');

  const letterCard = document.getElementById('letterCard');
  const letterBadge = document.getElementById('letterBadge');
  const letterSalutation = document.getElementById('letterSalutation');
  const letterMessage = document.getElementById('letterMessage');
  const letterPostscript = document.getElementById('letterPostscript');
  const letterClosing = document.getElementById('letterClosing');
  const letterSignature = document.getElementById('letterSignature');
  const btnReplyWish = document.getElementById('btnReplyWish');
  const btnPrintLetter = document.getElementById('btnPrintLetter');
  const btnCloseLetter = document.getElementById('btnCloseLetter');

  const creatorView = document.getElementById('creatorView');
  const creatorForm = document.getElementById('creatorForm');
  const inputCategory = document.getElementById('inputCategory');
  const inputRecipient = document.getElementById('inputRecipient');
  const inputSender = document.getElementById('inputSender');
  const inputClosing = document.getElementById('inputClosing');
  const inputMessage = document.getElementById('inputMessage');
  const inputPostscript = document.getElementById('inputPostscript');
  const templateRow = document.getElementById('templateRow');
  const btnCopyLink = document.getElementById('btnCopyLink');
  const btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
  const shareBox = document.getElementById('shareBox');
  const generatedUrl = document.getElementById('generatedUrl');

  const wishDialog = document.getElementById('wishDialog');
  const btnCloseDialog = document.getElementById('btnCloseDialog');
  const btnCancelWish = document.getElementById('btnCancelWish');
  const btnSaveWish = document.getElementById('btnSaveWish');
  const btnSendWishWhatsApp = document.getElementById('btnSendWishWhatsApp');
  const wishSenderTarget = document.getElementById('wishSenderTarget');
  const wishName = document.getElementById('wishName');
  const wishText = document.getElementById('wishText');
  const wishSavedNote = document.getElementById('wishSavedNote');
  const toast = document.getElementById('toast');

  let soundEnabled = true;
  let toastTimer = null;
  let openTimer = null;

  // Estado actual de la carta
  const state = {
    category: 'familia',
    recipient: '',
    sender: '',
    closing: '',
    message: '',
    postscript: '',
  };

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  // Sonido navideño suave sintetizado (sin archivos externos)
  function playChime() {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.085;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.8);
      });
    } catch {
      // Si el navegador bloquea audio, continuar en silencio
    }
  }

  // Nieve decorativa
  function buildSnow() {
    const layer = document.getElementById('snowLayer');
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const symbols = ['❄', '•', '·', '✦'];
    const count = window.innerWidth < 640 ? 22 : 36;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'snowflake';
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${Math.random() * 100}%`;
      el.style.fontSize = `${10 + Math.random() * 14}px`;
      el.style.animationDuration = `${8 + Math.random() * 12}s`;
      el.style.animationDelay = `${Math.random() * -16}s`;
      el.style.setProperty('--flake-opacity', (0.3 + Math.random() * 0.55).toFixed(2));
      el.style.setProperty('--flake-drift', `${(Math.random() - 0.5) * 60}px`);
      fragment.appendChild(el);
    }
    layer.appendChild(fragment);
  }

  // Cuenta regresiva hasta el 25 de diciembre
  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    const xmas = new Date(year, 11, 25, 0, 0, 0);
    if (now.getMonth() === 11 && now.getDate() === 25) {
      countdownBanner.textContent = '✨ ¡Hoy es Navidad! Que la pases increíble ✨';
      return;
    }
    if (now > xmas) {
      countdownBanner.textContent = '✨ Felices Fiestas y Próspero Año Nuevo ✨';
      return;
    }
    const diffMs = xmas - now;
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs % 86400000) / 3600000);
    if (days > 0) {
      countdownBanner.textContent = `Faltan ${days} día${days === 1 ? '' : 's'} y ${hours} h para Navidad`;
    } else {
      countdownBanner.textContent = `¡Faltan solo ${hours} h para Navidad!`;
    }
  }

  function formatSalutation(catKey, recipient) {
    const cfg = CATEGORY_CONFIG[catKey] || CATEGORY_CONFIG.familia;
    const clean = (recipient || cfg.defaultRecipient).trim();
    return `${cfg.salutationPrefix}${clean}${cfg.salutationSuffix}`;
  }

  function renderTemplates(catKey) {
    const cfg = CATEGORY_CONFIG[catKey] || CATEGORY_CONFIG.familia;
    templateRow.innerHTML = '';
    cfg.templates.forEach((tpl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tpl-btn';
      btn.textContent = tpl.title;
      btn.addEventListener('click', () => {
        inputMessage.value = tpl.text;
        state.message = tpl.text;
        syncCardView();
        showToast(`Plantilla "${tpl.title}" aplicada`);
      });
      templateRow.appendChild(btn);
    });
  }

  function syncCardView() {
    const cfg = CATEGORY_CONFIG[state.category] || CATEGORY_CONFIG.familia;
    const recipient = state.recipient.trim() || cfg.defaultRecipient;
    const sender = state.sender.trim() || cfg.defaultSender;
    const closing = state.closing.trim() || cfg.defaultClosing;
    const message = state.message.trim() || cfg.templates[0].text;
    const postscript = state.postscript.trim();

    body.dataset.category = state.category;
    document.title = `Carta de Navidad para ${recipient}`;

    // Pills activas
    categoryBar.querySelectorAll('.cat-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.cat === state.category);
    });

    // Sobre
    envelopeCategoryLabel.textContent = cfg.label;
    envelopeRecipientName.textContent = recipient;
    envelopeFrontName.textContent = recipient;
    envelopeFrontSender.textContent = sender;
    sealIcon.textContent = cfg.sealIcon;

    // Carta interior
    letterBadge.textContent = cfg.badge;
    letterSalutation.textContent = formatSalutation(state.category, recipient);
    letterMessage.textContent = message;
    if (postscript) {
      letterPostscript.textContent = postscript;
      letterPostscript.hidden = false;
    } else {
      letterPostscript.hidden = true;
    }
    letterClosing.textContent = closing;
    letterSignature.textContent = sender;
    wishSenderTarget.textContent = sender;
  }

  function syncFormFromState() {
    inputCategory.value = state.category;
    inputRecipient.value = state.recipient;
    inputSender.value = state.sender;
    inputClosing.value = state.closing;
    inputMessage.value = state.message;
    inputPostscript.value = state.postscript;
    renderTemplates(state.category);
  }

  function applyCategory(catKey, loadDefaults = false) {
    if (!CATEGORY_CONFIG[catKey]) return;
    const cfg = CATEGORY_CONFIG[catKey];
    state.category = catKey;
    if (loadDefaults) {
      state.closing = cfg.defaultClosing;
      state.message = cfg.templates[0].text;
      if (!state.recipient) state.recipient = cfg.defaultRecipient;
      if (!state.sender) state.sender = cfg.defaultSender;
    }
    syncFormFromState();
    syncCardView();
  }

  function setMode(mode) {
    const isEnvelope = mode === 'envelope';
    envelopeView.hidden = !isEnvelope;
    creatorView.hidden = isEnvelope;
    btnModeEnvelope.classList.toggle('is-active', isEnvelope);
    btnModeEnvelope.setAttribute('aria-selected', String(isEnvelope));
    btnModeCreator.classList.toggle('is-active', !isEnvelope);
    btnModeCreator.setAttribute('aria-selected', String(!isEnvelope));
    if (isEnvelope) {
      closeEnvelope();
    }
  }

  function openEnvelope() {
    if (envelopeWrapper.classList.contains('is-opening')) return;
    playChime();
    envelopeWrapper.classList.add('is-opening');
    clearTimeout(openTimer);
    openTimer = setTimeout(() => {
      envelopeIntro.hidden = true;
      envelopeWrapper.parentElement.hidden = true;
      letterCard.hidden = false;
      letterCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 820);
  }

  function closeEnvelope() {
    clearTimeout(openTimer);
    letterCard.hidden = true;
    envelopeIntro.hidden = false;
    envelopeWrapper.parentElement.hidden = false;
    envelopeWrapper.classList.remove('is-opening');
  }

  function buildShareUrl() {
    const url = new URL(window.location.href.split('?')[0]);
    url.searchParams.set('tipo', state.category);
    if (state.recipient.trim()) url.searchParams.set('para', state.recipient.trim());
    if (state.sender.trim()) url.searchParams.set('de', state.sender.trim());
    if (state.closing.trim()) url.searchParams.set('cierre', state.closing.trim());
    if (state.message.trim()) url.searchParams.set('msg', state.message.trim());
    if (state.postscript.trim()) url.searchParams.set('pd', state.postscript.trim());
    return url.toString();
  }

  function readStateFromForm() {
    state.category = inputCategory.value;
    state.recipient = inputRecipient.value.trim();
    state.sender = inputSender.value.trim();
    state.closing = inputClosing.value.trim();
    state.message = inputMessage.value.trim();
    state.postscript = inputPostscript.value.trim();
  }

  function loadInitialStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const tipo = params.get('tipo');
    const validCat = tipo && CATEGORY_CONFIG[tipo] ? tipo : 'familia';
    const cfg = CATEGORY_CONFIG[validCat];

    state.category = validCat;
    state.recipient = params.get('para') || cfg.defaultRecipient;
    state.sender = params.get('de') || cfg.defaultSender;
    state.closing = params.get('cierre') || cfg.defaultClosing;
    state.message = params.get('msg') || cfg.templates[0].text;
    state.postscript = params.get('pd') || '';

    syncFormFromState();
    syncCardView();
  }

  // Eventos
  btnModeEnvelope.addEventListener('click', () => setMode('envelope'));
  btnModeCreator.addEventListener('click', () => setMode('creator'));

  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.setAttribute('aria-pressed', String(soundEnabled));
    btnSound.textContent = soundEnabled ? '🔔' : '🔕';
    showToast(soundEnabled ? 'Sonido activado' : 'Sonido silenciado');
  });

  categoryBar.addEventListener('click', (e) => {
    const pill = e.target.closest('.cat-pill');
    if (!pill) return;
    const newCat = pill.dataset.cat;
    if (newCat === state.category) return;
    const oldCfg = CATEGORY_CONFIG[state.category];
    const isUsingDefaultMsg = oldCfg.templates.some((t) => t.text === state.message);
    const isUsingDefaultRecipient = state.recipient === oldCfg.defaultRecipient;
    state.category = newCat;
    const newCfg = CATEGORY_CONFIG[newCat];
    if (isUsingDefaultMsg || !state.message) state.message = newCfg.templates[0].text;
    if (isUsingDefaultRecipient || !state.recipient) state.recipient = newCfg.defaultRecipient;
    state.closing = newCfg.defaultClosing;
    syncFormFromState();
    syncCardView();
  });

  inputCategory.addEventListener('change', () => {
    const newCat = inputCategory.value;
    const newCfg = CATEGORY_CONFIG[newCat];
    state.category = newCat;
    inputClosing.value = newCfg.defaultClosing;
    inputMessage.value = newCfg.templates[0].text;
    state.closing = newCfg.defaultClosing;
    state.message = newCfg.templates[0].text;
    renderTemplates(newCat);
    syncCardView();
  });

  btnOpenSeal.addEventListener('click', openEnvelope);
  btnCloseLetter.addEventListener('click', closeEnvelope);
  btnPrintLetter.addEventListener('click', () => window.print());

  creatorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    readStateFromForm();
    syncCardView();
    setMode('envelope');
    showToast('¡Carta lista! Toca el sello para abrirla');
  });

  btnCopyLink.addEventListener('click', async () => {
    readStateFromForm();
    syncCardView();
    const link = buildShareUrl();
    generatedUrl.value = link;
    shareBox.hidden = false;
    try {
      await navigator.clipboard.writeText(link);
      showToast('✅ Enlace único copiado al portapapeles');
    } catch {
      generatedUrl.select();
      showToast('Copia el enlace que apareció abajo');
    }
  });

  btnShareWhatsApp.addEventListener('click', () => {
    readStateFromForm();
    syncCardView();
    const link = buildShareUrl();
    const cfg = CATEGORY_CONFIG[state.category];
    const text = `🎄 ¡Hola ${state.recipient || cfg.defaultRecipient}! Te hice una carta personalizada de Navidad. Toca el sello para abrir tu sobre:\n${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });

  // Diálogo "Responder con un deseo"
  btnReplyWish.addEventListener('click', () => {
    wishSavedNote.hidden = true;
    if (!wishName.value && state.recipient) {
      wishName.value = state.recipient;
    }
    if (typeof wishDialog.showModal === 'function') {
      wishDialog.showModal();
    } else {
      wishDialog.setAttribute('open', '');
    }
  });

  function closeWishDialog() {
    if (typeof wishDialog.close === 'function') {
      wishDialog.close();
    } else {
      wishDialog.removeAttribute('open');
    }
  }

  btnCloseDialog.addEventListener('click', closeWishDialog);
  btnCancelWish.addEventListener('click', closeWishDialog);

  btnSaveWish.addEventListener('click', () => {
    const name = wishName.value.trim();
    const text = wishText.value.trim();
    if (!name || !text) {
      showToast('Escribe tu nombre y tu deseo primero');
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem('deseos_navidad_2026') || '[]');
      saved.unshift({
        para: state.sender,
        de: name,
        deseo: text,
        categoria: state.category,
        fecha: new Date().toISOString(),
      });
      localStorage.setItem('deseos_navidad_2026', JSON.stringify(saved.slice(0, 50)));
    } catch {
      // Ignorar si localStorage no está disponible
    }
    wishSavedNote.textContent = `✨ ¡Gracias, ${name}! Tu deseo fue guardado en este dispositivo.`;
    wishSavedNote.hidden = false;
    showToast('🎁 Deseo guardado con éxito');
  });

  btnSendWishWhatsApp.addEventListener('click', () => {
    const name = wishName.value.trim() || 'Tu amigo/a';
    const text = wishText.value.trim() || '¡Gracias por la carta de Navidad!';
    const msg = `🎁 *Respuesta de Navidad de ${name} para ${state.sender}:*\n\n"${text}"`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  });

  // Inicializar
  buildSnow();
  updateCountdown();
  loadInitialStateFromUrl();
})();
