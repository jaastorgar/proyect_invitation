(() => {
  'use strict';

  const CURRENT_YEAR = new Date().getFullYear();
  const NEXT_YEAR = CURRENT_YEAR + 1;

  const CATEGORY_CONFIG = {
    amigos: {
      label: 'Carta para Amigos',
      badge: `Carta para Amigos • Navidad ${CURRENT_YEAR}`,
      iconClass: 'fa-solid fa-champagne-glasses',
      salutationPrefix: '¡Hola, ',
      salutationSuffix: '!',
      defaultRecipient: 'Mi Gran Amigo',
      defaultSender: 'Javier',
      defaultClosing: 'Un abrazo enorme y salud por un gran año,',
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
          text: 'Llegó la época del año donde se vale repetir comida y abrazar sin horario. Gracias por estar siempre ahí en las buenas y en las no tan buenas. Te deseo una Navidad increíble y un año nuevo lleno de metas cumplidas.',
        },
      ],
    },
    familia: {
      label: 'Carta Familiar Especial',
      badge: `Carta Familiar • Navidad ${CURRENT_YEAR}`,
      iconClass: 'fa-solid fa-tree',
      salutationPrefix: 'Querida ',
      salutationSuffix: ',',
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
      badge: `Carta de Pareja • Navidad ${CURRENT_YEAR}`,
      iconClass: 'fa-solid fa-heart',
      salutationPrefix: 'Mi amor, ',
      salutationSuffix: ':',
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
    fin_de_anio: {
      label: 'Carta de Fin de Año',
      badge: `Carta de Fin de Año • ${CURRENT_YEAR} → ${NEXT_YEAR}`,
      iconClass: 'fa-solid fa-wand-sparkles',
      salutationPrefix: '',
      salutationSuffix: '',
      defaultRecipient: 'Alguien Especial',
      defaultSender: 'Javier',
      defaultClosing: `¡Feliz Año Nuevo ${NEXT_YEAR}!`,
      templates: [
        {
          title: 'Cierre y gratitud',
          text: `Antes de despedir el ${CURRENT_YEAR}, quería agradecerte de corazón por haber sido parte de este año. Cada conversación, apoyo y momento compartido sumó muchísimo. Te deseo un cierre de año tranquilo y un ${NEXT_YEAR} lleno de salud, paz y lindas sorpresas.`,
        },
        {
          title: 'Nuevos comienzos',
          text: `Que todo lo bueno del ${CURRENT_YEAR} se quede contigo y lo difícil se convierta en aprendizaje. Recibe este ${NEXT_YEAR} con energía renovada, sueños grandes y mucha fuerza para cumplir cada meta que te propongas. ¡Vamos por un gran año!`,
        },
        {
          title: 'Brindis de medianoche',
          text: `Al sonar las doce, levanto mi copa por ti, por tu felicidad y por todo lo increíble que está por venir en el ${NEXT_YEAR}. Gracias por caminar conmigo este año; que nunca nos falten motivos para reír, celebrar y volver a brindar juntos.`,
        },
      ],
    },
  };

  // DOM
  const body = document.body;
  const moduleMode = body.dataset.module || 'navidad';
  const isNyeModule = moduleMode === 'fin_de_anio';
  const defaultCategory = isNyeModule ? 'fin_de_anio' : 'familia';
  const apiBase = isNyeModule ? '/api/carta-fin-de-anio' : '/api/carta-navidad';
  const isSharedView = body.dataset.sharedView === 'true';
  const csrfToken = body.dataset.csrfToken || '';
  const initialToken = body.dataset.cartaToken || '';

  const btnModeEnvelope = document.getElementById('btnModeEnvelope');
  const btnModeCreator = document.getElementById('btnModeCreator');
  const btnModeDashboard = document.getElementById('btnModeDashboard');
  const btnBackToDashboard = document.getElementById('btnBackToDashboard');
  const topbarNav = document.getElementById('topbarNav');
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
  const letterStampDay = document.getElementById('letterStampDay');
  const letterStampMonth = document.getElementById('letterStampMonth');
  const peekText = document.getElementById('peekText');
  const nyeYearLabel = document.getElementById('nyeYearLabel');
  const btnReplyWish = document.getElementById('btnReplyWish');
  const btnSaveImage = document.getElementById('btnSaveImage');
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
  const btnSaveLetter = document.getElementById('btnSaveLetter');
  const btnCopyLink = document.getElementById('btnCopyLink');
  const btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
  const shareBox = document.getElementById('shareBox');
  const generatedUrl = document.getElementById('generatedUrl');

  const dashboardView = document.getElementById('dashboardView');
  const btnNewLetterFromDash = document.getElementById('btnNewLetterFromDash');
  const dashMetricLetters = document.getElementById('dashMetricLetters');
  const dashMetricWishes = document.getElementById('dashMetricWishes');
  const dashMetricCats = document.getElementById('dashMetricCats');
  const savedLettersList = document.getElementById('savedLettersList');
  const savedLettersEmpty = document.getElementById('savedLettersEmpty');
  const savedWishesList = document.getElementById('savedWishesList');
  const savedWishesEmpty = document.getElementById('savedWishesEmpty');
  const dashSearchInput = document.getElementById('dashSearchInput');
  const dashFilterRow = document.getElementById('dashFilterRow');

  let cachedLetters = [];
  let dashSearchQuery = '';
  let dashCategoryFilter = 'todas';

  const wishDialog = document.getElementById('wishDialog');
  const btnCloseDialog = document.getElementById('btnCloseDialog');
  const btnCancelWish = document.getElementById('btnCancelWish');
  const btnSaveWish = document.getElementById('btnSaveWish');
  const btnSendWishWhatsApp = document.getElementById('btnSendWishWhatsApp');
  const wishSenderTarget = document.getElementById('wishSenderTarget');
  const wishName = document.getElementById('wishName');
  const wishText = document.getElementById('wishText');
  const wishSavedNote = document.getElementById('wishSavedNote');
  const wishReadDialog = document.getElementById('wishReadDialog');
  const wishReadMeta = document.getElementById('wishReadMeta');
  const wishReadBody = document.getElementById('wishReadBody');
  const btnCloseWishRead = document.getElementById('btnCloseWishRead');
  const btnOkWishRead = document.getElementById('btnOkWishRead');
  const toast = document.getElementById('toast');

  const hasBackend = Boolean(csrfToken && window.location.protocol.startsWith('http'));
  const LETTERS_STORAGE_KEY = 'cartas_navidad_2026';
  const WISHES_STORAGE_KEY = 'deseos_navidad_2026';

  let soundEnabled = true;
  let toastTimer = null;
  let openTimer = null;

  const state = {
    token: initialToken || null,
    category: defaultCategory,
    recipient: '',
    sender: '',
    closing: '',
    message: '',
    postscript: '',
    url: '',
  };

  function makeIcon(className) {
    const i = document.createElement('i');
    i.className = className;
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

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
      // Continuar en silencio si el navegador bloquea audio
    }
  }

  function buildSnow() {
    const layer = document.getElementById('snowLayer');
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    layer.innerHTML = '';
    const fragment = document.createDocumentFragment();

    if (isNyeModule) {
      // Confeti dorado y destellos de Gala para Fin de Año
      const palette = ['#f3c969', '#fff1c4', '#e5b85c', '#d8e3f8', '#f5d2a4'];
      const count = window.innerWidth < 640 ? 24 : 40;
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        const isDiamond = i % 3 === 0;
        el.className = isDiamond ? 'nye-confetti is-diamond' : 'nye-confetti';
        const size = isDiamond ? 6 + Math.random() * 5 : 5 + Math.random() * 4;
        el.style.width = `${size}px`;
        el.style.height = isDiamond ? `${size}px` : `${size * 2}px`;
        el.style.background = palette[i % palette.length];
        el.style.boxShadow = `0 0 8px ${palette[i % palette.length]}88`;
        el.style.left = `${Math.random() * 100}%`;
        el.style.animationDuration = `${7 + Math.random() * 10}s`;
        el.style.animationDelay = `${Math.random() * -14}s`;
        el.style.setProperty('--flake-opacity', (0.45 + Math.random() * 0.45).toFixed(2));
        el.style.setProperty('--flake-drift', `${(Math.random() - 0.5) * 90}px`);
        fragment.appendChild(el);
      }
      layer.appendChild(fragment);
      return;
    }

    const symbols = ['❄', '•', '·'];
    const count = window.innerWidth < 640 ? 20 : 32;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'snowflake';
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${Math.random() * 100}%`;
      el.style.fontSize = `${9 + Math.random() * 13}px`;
      el.style.animationDuration = `${8 + Math.random() * 12}s`;
      el.style.animationDelay = `${Math.random() * -16}s`;
      el.style.setProperty('--flake-opacity', (0.28 + Math.random() * 0.5).toFixed(2));
      el.style.setProperty('--flake-drift', `${(Math.random() - 0.5) * 60}px`);
      fragment.appendChild(el);
    }
    layer.appendChild(fragment);
  }

  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    if (state.category === 'fin_de_anio') {
      const nye = new Date(year + 1, 0, 1, 0, 0, 0);
      if (now.getMonth() === 0 && now.getDate() === 1) {
        countdownBanner.textContent = `¡Feliz Año Nuevo ${year}!`;
        return;
      }
      const diffMs = nye - now;
      const days = Math.floor(diffMs / 86400000);
      const hours = Math.floor((diffMs % 86400000) / 3600000);
      const mins = Math.floor((diffMs % 3600000) / 60000);
      if (days > 0) {
        countdownBanner.textContent = `Faltan ${days} día${days === 1 ? '' : 's'} y ${hours} h para el ${year + 1}`;
      } else if (hours > 0) {
        countdownBanner.textContent = `Faltan ${hours} h y ${mins} min para recibir el ${year + 1}`;
      } else {
        countdownBanner.textContent = `¡Faltan solo ${Math.max(1, mins)} min para recibir el ${year + 1}!`;
      }
      return;
    }

    const xmas = new Date(year, 11, 25, 0, 0, 0);
    if (now.getMonth() === 11 && now.getDate() === 25) {
      countdownBanner.textContent = '¡Hoy es Navidad! Que tengas un día inolvidable';
      return;
    }
    if (now > xmas) {
      countdownBanner.textContent = `Felices Fiestas y Próspero ${year + 1}`;
      return;
    }
    const diffMs = xmas - now;
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs % 86400000) / 3600000);
    if (days > 0) {
      countdownBanner.textContent = `Faltan ${days} día${days === 1 ? '' : 's'} y ${hours} h para Navidad`;
    } else {
      countdownBanner.textContent = `Faltan solo ${hours} h para Navidad`;
    }
  }

  function formatSalutation(catKey, recipient) {
    const cfg = CATEGORY_CONFIG[catKey] || CATEGORY_CONFIG.familia;
    return (recipient || cfg.defaultRecipient).trim();
  }

  function renderTemplates(catKey) {
    if (!templateRow) return;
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

    const isNye = state.category === 'fin_de_anio';
    body.dataset.category = state.category;
    document.title = isNye ? `Carta de Fin de Año para ${recipient}` : `Carta de Navidad para ${recipient}`;
    if (letterStampDay) letterStampDay.textContent = isNye ? '31' : '25';
    if (letterStampMonth) letterStampMonth.textContent = 'DIC';
    if (peekText) peekText.textContent = isNye ? `¡Feliz ${NEXT_YEAR}!` : '¡Feliz Navidad!';
    if (nyeYearLabel) nyeYearLabel.textContent = String(NEXT_YEAR);
    updateCountdown();

    if (categoryBar) {
      categoryBar.querySelectorAll('.cat-pill').forEach((pill) => {
        pill.classList.toggle('is-active', pill.dataset.cat === state.category);
      });
    }

    envelopeCategoryLabel.textContent = cfg.label;
    envelopeRecipientName.textContent = recipient;
    envelopeFrontName.textContent = recipient;
    envelopeFrontSender.textContent = sender;

    sealIcon.innerHTML = '';
    sealIcon.appendChild(makeIcon(cfg.iconClass));

    letterBadge.innerHTML = '';
    const badgeSpan = document.createElement('span');
    badgeSpan.textContent = cfg.badge;
    letterBadge.append(makeIcon(cfg.iconClass), badgeSpan);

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
    if (!inputCategory) return;
    inputCategory.value = state.category;
    inputRecipient.value = state.recipient;
    inputSender.value = state.sender;
    inputClosing.value = state.closing;
    inputMessage.value = state.message;
    inputPostscript.value = state.postscript;
    renderTemplates(state.category);
  }

  function setMode(mode) {
    const isEnvelope = mode === 'envelope';
    const isCreator = mode === 'creator';
    const isDashboard = mode === 'dashboard';
    envelopeView.hidden = !isEnvelope;
    if (creatorView) creatorView.hidden = !isCreator;
    if (dashboardView) dashboardView.hidden = !isDashboard;
    if (topbarNav) topbarNav.hidden = isDashboard || isSharedView;
    if (btnModeEnvelope) {
      btnModeEnvelope.classList.toggle('is-active', isEnvelope);
      btnModeEnvelope.setAttribute('aria-selected', String(isEnvelope));
    }
    if (btnModeCreator) {
      btnModeCreator.classList.toggle('is-active', isCreator);
      btnModeCreator.setAttribute('aria-selected', String(isCreator));
    }
    if (btnModeDashboard) {
      btnModeDashboard.classList.toggle('is-active', isDashboard);
      btnModeDashboard.setAttribute('aria-selected', String(isDashboard));
    }
    if (isEnvelope) {
      closeEnvelope();
    } else if (isDashboard) {
      renderDashboard();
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

  function readStateFromForm() {
    if (!inputCategory) return;
    state.category = inputCategory.value;
    state.recipient = inputRecipient.value.trim();
    state.sender = inputSender.value.trim();
    state.closing = inputClosing.value.trim();
    state.message = inputMessage.value.trim();
    state.postscript = inputPostscript.value.trim();
  }

  function formatDateShort(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('es-CL', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }

  function loadLocal(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveLocal(key, items) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      // Ignorar si no está disponible
    }
  }

  async function saveCurrentLetterToServer() {
    const cfg = CATEGORY_CONFIG[state.category] || CATEGORY_CONFIG.familia;
    const payload = {
      token: state.token || '',
      category: state.category,
      recipient: state.recipient.trim() || cfg.defaultRecipient,
      sender: state.sender.trim() || cfg.defaultSender,
      closing: state.closing.trim() || cfg.defaultClosing,
      message: state.message.trim() || cfg.templates[0].text,
      postscript: state.postscript.trim(),
    };

    if (hasBackend) {
      const resp = await fetch(`${apiBase}/guardar/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken,
        },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok || !data.carta) {
        throw new Error(data.error || 'No se pudo guardar la carta');
      }
      state.token = data.carta.token;
      state.url = data.carta.url;
      return data.carta;
    }

    // Fallback local si se abre como archivo HTML suelto
    const items = loadLocal(LETTERS_STORAGE_KEY);
    const token = state.token || `local_${Date.now()}`;
    const fallbackUrl = `${window.location.href.split('?')[0]}?solo=1&tipo=${encodeURIComponent(payload.category)}&para=${encodeURIComponent(payload.recipient)}&de=${encodeURIComponent(payload.sender)}&cierre=${encodeURIComponent(payload.closing)}&msg=${encodeURIComponent(payload.message)}${payload.postscript ? `&pd=${encodeURIComponent(payload.postscript)}` : ''}`;
    const record = { ...payload, token, id: token, url: fallbackUrl, updatedAt: new Date().toISOString() };
    const idx = items.findIndex((i) => i.token === token || i.id === token);
    if (idx >= 0) items.splice(idx, 1);
    items.unshift(record);
    saveLocal(LETTERS_STORAGE_KEY, items.slice(0, 100));
    state.token = token;
    state.url = fallbackUrl;
    return record;
  }

  function createActionBtn(iconClass, label, extraClass, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = extraClass ? `dash-btn ${extraClass}` : 'dash-btn';
    const text = document.createElement('span');
    text.textContent = label;
    btn.append(makeIcon(iconClass), text);
    btn.addEventListener('click', onClick);
    return btn;
  }

  function renderFilteredLetters() {
    if (!savedLettersList) return;
    const query = dashSearchQuery.trim().toLowerCase();
    const filtered = cachedLetters.filter((letter) => {
      if (dashCategoryFilter !== 'todas' && letter.category !== dashCategoryFilter) {
        return false;
      }
      if (!query) return true;
      const hay = `${letter.recipient || ''} ${letter.sender || ''} ${letter.message || ''}`.toLowerCase();
      return hay.includes(query);
    });

    savedLettersList.innerHTML = '';
    if (savedLettersEmpty) {
      if (cachedLetters.length === 0) {
        savedLettersEmpty.innerHTML = 'Aún no has guardado cartas. Crea o edita una en <strong>Personalizar carta</strong> y pulsa <strong>Guardar en Dashboard</strong> (también se guardan al copiar el enlace o enviar por WhatsApp).';
        savedLettersEmpty.hidden = false;
      } else if (filtered.length === 0) {
        savedLettersEmpty.textContent = 'No se encontraron cartas que coincidan con tu búsqueda o filtro.';
        savedLettersEmpty.hidden = false;
      } else {
        savedLettersEmpty.hidden = true;
      }
    }

    filtered.forEach((letter) => {
      const cfg = CATEGORY_CONFIG[letter.category] || CATEGORY_CONFIG.familia;
      const item = document.createElement('article');
      item.className = 'dash-item';

      const top = document.createElement('div');
      top.className = 'dash-item-top';

      const title = document.createElement('div');
      title.className = 'dash-item-title';
      const badge = document.createElement('span');
      badge.className = 'dash-badge';
      badge.append(makeIcon(cfg.iconClass), document.createTextNode(` ${cfg.label}`));
      const nameSpan = document.createElement('span');
      nameSpan.textContent = `Para: ${letter.recipient} · De: ${letter.sender}`;
      title.append(badge, nameSpan);

      const meta = document.createElement('span');
      meta.className = 'dash-meta';
      meta.textContent = formatDateShort(letter.updatedAt);
      top.append(title, meta);

      const preview = document.createElement('p');
      preview.className = 'dash-preview';
      preview.textContent = letter.message;

      const actions = document.createElement('div');
      actions.className = 'dash-item-actions';

      const loadLetterIntoState = () => {
        state.token = letter.token || letter.id || null;
        state.category = CATEGORY_CONFIG[letter.category] ? letter.category : 'familia';
        state.recipient = letter.recipient || '';
        state.sender = letter.sender || '';
        state.closing = letter.closing || '';
        state.message = letter.message || '';
        state.postscript = letter.postscript || '';
        state.url = letter.url || '';
        syncFormFromState();
        syncCardView();
        if (shareBox && generatedUrl && state.url) {
          generatedUrl.value = state.url;
          shareBox.hidden = false;
        }
      };

      actions.append(
        createActionBtn('fa-solid fa-eye', 'Ver sobre', '', () => {
          loadLetterIntoState();
          setMode('envelope');
        }),
        createActionBtn('fa-solid fa-pen', 'Editar', '', () => {
          loadLetterIntoState();
          setMode('creator');
          showToast(`Editando carta para ${letter.recipient}`);
        }),
        createActionBtn('fa-solid fa-link', 'Copiar enlace', '', async () => {
          const link = letter.url || '';
          if (!link) return;
          try {
            await navigator.clipboard.writeText(link);
            showToast('Enlace único copiado al portapapeles');
          } catch {
            loadLetterIntoState();
            setMode('creator');
            generatedUrl.select();
            showToast('Copia el enlace que aparece abajo');
          }
        }),
        createActionBtn('fa-brands fa-whatsapp', 'WhatsApp', '', () => {
          const link = letter.url || '';
          const isNye = letter.category === 'fin_de_anio';
          const text = isNye
            ? `Hola ${letter.recipient}, te hice una carta personalizada de Fin de Año. Ábrela aquí:\n${link}`
            : `Hola ${letter.recipient}, te hice una carta personalizada de Navidad. Ábrela aquí:\n${link}`;
          window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
        }),
        createActionBtn('fa-solid fa-trash', 'Eliminar', 'dash-btn-danger', async () => {
          if (hasBackend && letter.token) {
            await fetch(`${apiBase}/${letter.token}/eliminar/`, {
              method: 'POST',
              headers: { 'X-CSRFToken': csrfToken },
            });
          } else {
            const next = loadLocal(LETTERS_STORAGE_KEY).filter((l) => (l.token || l.id) !== (letter.token || letter.id));
            saveLocal(LETTERS_STORAGE_KEY, next);
          }
          if (state.token === (letter.token || letter.id)) {
            state.token = null;
            state.url = '';
          }
          renderDashboard();
          showToast('Carta eliminada');
        })
      );

      item.append(top, preview, actions);
      savedLettersList.appendChild(item);
    });
  }

  async function renderDashboard() {
    if (!savedLettersList) return;
    let letters = [];
    let wishes = [];

    if (hasBackend) {
      try {
        const resp = await fetch(`${apiBase}/`);
        if (resp.ok) {
          const data = await resp.json();
          letters = data.cartas || [];
          wishes = data.deseos || [];
        }
      } catch {
        showToast('No se pudo cargar el dashboard desde el servidor');
      }
    } else {
      letters = loadLocal(LETTERS_STORAGE_KEY);
      wishes = loadLocal(WISHES_STORAGE_KEY);
    }

    const usedCats = new Set(letters.map((l) => l.category));
    dashMetricLetters.textContent = String(letters.length);
    dashMetricWishes.textContent = String(wishes.length);
    dashMetricCats.textContent = String(usedCats.size);

    cachedLetters = letters;
    renderFilteredLetters();

    savedWishesList.innerHTML = '';
    savedWishesEmpty.hidden = wishes.length > 0;
    wishes.forEach((wish, idx) => {
      const cfg = CATEGORY_CONFIG[wish.categoria] || CATEGORY_CONFIG.familia;
      const item = document.createElement('article');
      item.className = 'dash-item';

      const top = document.createElement('div');
      top.className = 'dash-item-top';

      const title = document.createElement('div');
      title.className = 'dash-item-title';
      const badge = document.createElement('span');
      badge.className = 'dash-badge';
      badge.append(makeIcon(cfg.iconClass), document.createTextNode(` ${cfg.label}`));
      const nameSpan = document.createElement('span');
      nameSpan.textContent = `De: ${wish.de} → Para: ${wish.para}`;
      title.append(badge, nameSpan);

      const meta = document.createElement('span');
      meta.className = 'dash-meta';
      meta.textContent = formatDateShort(wish.fecha);
      top.append(title, meta);

      const preview = document.createElement('p');
      preview.className = 'dash-wish-text';
      preview.textContent = wish.deseo;

      const actions = document.createElement('div');
      actions.className = 'dash-item-actions';
      actions.append(
        createActionBtn('fa-solid fa-eye', 'Ver completo', '', () => {
          if (!wishReadDialog) return;
          const dateStr = formatDateShort(wish.fecha);
          wishReadMeta.textContent = `De: ${wish.de} · Para: ${wish.para}${dateStr ? ` · ${dateStr}` : ''}`;
          wishReadBody.textContent = wish.deseo;
          if (typeof wishReadDialog.showModal === 'function') {
            wishReadDialog.showModal();
          } else {
            wishReadDialog.setAttribute('open', '');
          }
        }),
        createActionBtn('fa-solid fa-trash', 'Eliminar', 'dash-btn-danger', async () => {
          if (hasBackend && wish.id) {
            await fetch(`${apiBase}/deseo/${wish.id}/eliminar/`, {
              method: 'POST',
              headers: { 'X-CSRFToken': csrfToken },
            });
          } else {
            const next = loadLocal(WISHES_STORAGE_KEY).filter((_, i) => i !== idx);
            saveLocal(WISHES_STORAGE_KEY, next);
          }
          renderDashboard();
          showToast('Deseo eliminado');
        })
      );

      item.append(top, preview, actions);
      savedWishesList.appendChild(item);
    });
  }

  function loadInitialState() {
    const bootstrapEl = document.getElementById('carta-bootstrap-data');
    if (bootstrapEl) {
      try {
        const data = JSON.parse(bootstrapEl.textContent);
        const validCat = data.category && CATEGORY_CONFIG[data.category] ? data.category : 'familia';
        state.token = data.token || initialToken || null;
        state.category = validCat;
        state.recipient = data.recipient || CATEGORY_CONFIG[validCat].defaultRecipient;
        state.sender = data.sender || CATEGORY_CONFIG[validCat].defaultSender;
        state.closing = data.closing || CATEGORY_CONFIG[validCat].defaultClosing;
        state.message = data.message || CATEGORY_CONFIG[validCat].templates[0].text;
        state.postscript = data.postscript || '';
        state.url = data.url || '';
        syncFormFromState();
        syncCardView();
        return;
      } catch {
        // Continuar con valores por defecto
      }
    }

    const params = new URLSearchParams(window.location.search);
    const tipo = isNyeModule ? 'fin_de_anio' : (params.get('tipo') || params.get('cat'));
    const validCat = tipo && CATEGORY_CONFIG[tipo] ? tipo : defaultCategory;
    const cfg = CATEGORY_CONFIG[validCat];
    const hasShareParams = params.get('solo') === '1' || params.has('msg') || params.has('para');

    state.category = validCat;
    state.recipient = params.get('para') || cfg.defaultRecipient;
    state.sender = params.get('de') || cfg.defaultSender;
    state.closing = params.get('cierre') || cfg.defaultClosing;
    state.message = params.get('msg') || cfg.templates[0].text;
    state.postscript = params.get('pd') || '';

    if (params.get('cat') && CATEGORY_CONFIG[params.get('cat')] && dashFilterRow) {
      dashCategoryFilter = params.get('cat');
      dashFilterRow.querySelectorAll('.dash-filter-pill').forEach((p) => {
        p.classList.toggle('is-active', p.dataset.filter === dashCategoryFilter);
      });
    }

    if (hasShareParams && !isSharedView) {
      body.classList.add('is-shared-view');
    }

    syncFormFromState();
    syncCardView();
  }

  // Eventos
  if (btnModeEnvelope) btnModeEnvelope.addEventListener('click', () => setMode('envelope'));
  if (btnModeCreator) btnModeCreator.addEventListener('click', () => setMode('creator'));
  if (btnModeDashboard) btnModeDashboard.addEventListener('click', () => setMode('dashboard'));
  if (btnBackToDashboard) btnBackToDashboard.addEventListener('click', () => setMode('dashboard'));

  if (dashSearchInput) {
    dashSearchInput.addEventListener('input', () => {
      dashSearchQuery = dashSearchInput.value || '';
      renderFilteredLetters();
    });
  }

  if (dashFilterRow) {
    dashFilterRow.addEventListener('click', (e) => {
      const pill = e.target.closest('.dash-filter-pill');
      if (!pill) return;
      dashCategoryFilter = pill.dataset.filter || 'todas';
      dashFilterRow.querySelectorAll('.dash-filter-pill').forEach((p) => {
        p.classList.toggle('is-active', p === pill);
      });
      renderFilteredLetters();
    });
  }

  if (btnNewLetterFromDash) {
    btnNewLetterFromDash.addEventListener('click', () => {
      const cfg = CATEGORY_CONFIG[state.category] || CATEGORY_CONFIG.familia;
      state.token = null;
      state.url = '';
      state.recipient = '';
      state.sender = cfg.defaultSender;
      state.closing = cfg.defaultClosing;
      state.message = cfg.templates[0].text;
      state.postscript = '';
      if (shareBox) shareBox.hidden = true;
      syncFormFromState();
      syncCardView();
      setMode('creator');
      if (inputRecipient) inputRecipient.focus();
    });
  }

  if (btnSound) {
    btnSound.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      btnSound.setAttribute('aria-pressed', String(soundEnabled));
      btnSound.innerHTML = '';
      btnSound.appendChild(makeIcon(soundEnabled ? 'fa-solid fa-bell' : 'fa-solid fa-bell-slash'));
      showToast(soundEnabled ? 'Sonido activado' : 'Sonido silenciado');
    });
  }

  if (categoryBar) {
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
  }

  if (inputCategory) {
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
  }

  btnOpenSeal.addEventListener('click', openEnvelope);
  btnCloseLetter.addEventListener('click', closeEnvelope);

  // Bloquear impresión / Guardar como PDF desde atajo o llamada JS
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      e.stopPropagation();
      showToast('No se puede imprimir ni guardar como PDF. Usa "Guardar como imagen".');
    }
  }, true);

  window.addEventListener('beforeprint', () => {
    showToast('No se puede imprimir ni guardar como PDF. Usa "Guardar como imagen".');
  });

  if (btnSaveImage) {
    btnSaveImage.addEventListener('click', async () => {
      if (typeof window.html2canvas !== 'function') {
        showToast('No se pudo cargar el generador de imagen. Recarga la página.');
        return;
      }
      const actionsBar = letterCard.querySelector('.letter-actions');
      const prevDisabled = btnSaveImage.disabled;
      btnSaveImage.disabled = true;
      showToast('Generando imagen de tu carta...');

      // Ocultar botones y pausar animaciones brevemente para una captura nítida
      if (actionsBar) actionsBar.style.visibility = 'hidden';
      const prevAnimation = letterCard.style.animation;
      letterCard.style.animation = 'none';
      letterCard.style.transform = 'none';

      try {
        const bgColor = getComputedStyle(letterCard).backgroundColor || '#fdf8ee';
        const canvas = await window.html2canvas(letterCard, {
          scale: 2,
          useCORS: true,
          backgroundColor: bgColor,
          logging: false,
          ignoreElements: (el) => el.classList && el.classList.contains('letter-actions'),
        });
        const safeName = (state.recipient || 'navidad')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'navidad';

        const filePrefix = state.category === 'fin_de_anio' ? 'carta-fin-de-anio' : 'carta-navidad';
        const link = document.createElement('a');
        link.download = `${filePrefix}-${safeName}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast('Imagen descargada correctamente');
      } catch {
        showToast('No se pudo generar la imagen. Intenta nuevamente.');
      } finally {
        if (actionsBar) actionsBar.style.visibility = '';
        letterCard.style.animation = prevAnimation;
        letterCard.style.transform = '';
        btnSaveImage.disabled = prevDisabled;
      }
    });
  }

  if (creatorForm) {
    creatorForm.addEventListener('submit', (e) => {
      e.preventDefault();
      readStateFromForm();
      syncCardView();
      setMode('envelope');
      showToast('Carta lista. Toca el sello para abrirla');
    });
  }

  if (btnSaveLetter) {
    btnSaveLetter.addEventListener('click', async () => {
      readStateFromForm();
      syncCardView();
      try {
        const record = await saveCurrentLetterToServer();
        if (generatedUrl && shareBox && record.url) {
          generatedUrl.value = record.url;
          shareBox.hidden = false;
        }
        showToast(`Carta para ${record.recipient} guardada en Dashboard`);
      } catch (err) {
        showToast(err.message || 'No se pudo guardar la carta');
      }
    });
  }

  if (btnCopyLink) {
    btnCopyLink.addEventListener('click', async () => {
      readStateFromForm();
      syncCardView();
      try {
        const record = await saveCurrentLetterToServer();
        const link = record.url;
        generatedUrl.value = link;
        shareBox.hidden = false;
        try {
          await navigator.clipboard.writeText(link);
          showToast('Enlace único copiado al portapapeles');
        } catch {
          generatedUrl.select();
          showToast('Carta guardada. Copia el enlace de abajo');
        }
      } catch (err) {
        showToast(err.message || 'No se pudo generar el enlace');
      }
    });
  }

  if (btnShareWhatsApp) {
    btnShareWhatsApp.addEventListener('click', async () => {
      readStateFromForm();
      syncCardView();
      try {
        const record = await saveCurrentLetterToServer();
        const link = record.url;
        generatedUrl.value = link;
        shareBox.hidden = false;
        const isNye = record.category === 'fin_de_anio';
        const text = isNye
          ? `Hola ${record.recipient}, te hice una carta personalizada de Fin de Año. Toca el sello para abrir tu sobre:\n${link}`
          : `Hola ${record.recipient}, te hice una carta personalizada de Navidad. Toca el sello para abrir tu sobre:\n${link}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
      } catch (err) {
        showToast(err.message || 'No se pudo generar el enlace para WhatsApp');
      }
    });
  }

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

  function closeWishReadDialog() {
    if (!wishReadDialog) return;
    if (typeof wishReadDialog.close === 'function') {
      wishReadDialog.close();
    } else {
      wishReadDialog.removeAttribute('open');
    }
  }
  if (btnCloseWishRead) btnCloseWishRead.addEventListener('click', closeWishReadDialog);
  if (btnOkWishRead) btnOkWishRead.addEventListener('click', closeWishReadDialog);

  btnSaveWish.addEventListener('click', async () => {
    const name = wishName.value.trim();
    const text = wishText.value.trim();
    if (!name || !text) {
      showToast('Escribe tu nombre y tu deseo primero');
      return;
    }
    if (hasBackend && state.token && !String(state.token).startsWith('local_')) {
      try {
        const resp = await fetch(`${apiBase}/${state.token}/deseo/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken,
          },
          body: JSON.stringify({ de: name, deseo: text }),
        });
        if (!resp.ok) throw new Error('Error al guardar el deseo');
        wishSavedNote.textContent = `Gracias, ${name}. Tu deseo fue enviado a ${state.sender}.`;
        wishSavedNote.hidden = false;
        showToast('Deseo enviado con éxito');
        return;
      } catch {
        showToast('No se pudo enviar el deseo. Intenta nuevamente.');
        return;
      }
    }

    const saved = loadLocal(WISHES_STORAGE_KEY);
    saved.unshift({
      para: state.sender,
      de: name,
      deseo: text,
      categoria: state.category,
      fecha: new Date().toISOString(),
    });
    saveLocal(WISHES_STORAGE_KEY, saved.slice(0, 50));
    wishSavedNote.textContent = `Gracias, ${name}. Tu deseo fue guardado en este dispositivo.`;
    wishSavedNote.hidden = false;
    showToast('Deseo guardado con éxito');
  });

  btnSendWishWhatsApp.addEventListener('click', () => {
    const name = wishName.value.trim() || 'Tu amigo/a';
    const text = wishText.value.trim() || '¡Gracias por la carta de Navidad!';
    const msg = `Respuesta de Navidad de ${name} para ${state.sender}:\n\n"${text}"`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  });

  buildSnow();
  updateCountdown();
  loadInitialState();
  if (!isSharedView && dashboardView && !body.classList.contains('is-shared-view')) {
    setMode('dashboard');
  } else {
    setMode('envelope');
  }
})();
