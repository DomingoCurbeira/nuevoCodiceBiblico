/**
 * Códice Bíblico — A la Luz de la Gracia
 * - Bloque de Infografías Esenciales con pestañas (Los 3 Tiempos de la Salvación · Conociendo al Dios Trino)
 * - Galería de fichas infográficas de lectura en 30 segundos
 * - Buscador instantáneo, filtros por tema y paginación limpia (6 por página)
 * - Compartir por WhatsApp con ancla directa + descarga en PNG HD (1080×1350)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const listEl = document.getElementById('grace-cards-list');
  const gallerySectionEl = document.getElementById('galeria-fichas');
  const toolbarEl = document.getElementById('grace-toolbar');
  const pillsEl = document.getElementById('grace-filter-pills');
  const countEl = document.getElementById('grace-count');
  const searchInputEl = document.getElementById('grace-search-input');
  const searchClearEl = document.getElementById('grace-search-clear');
  const paginationEl = document.getElementById('grace-pagination');

  if (!listEl) return;

  const SITE_URL = 'https://codicebiblico.netlify.app';
  const PAGE_PUBLIC_URL = `${SITE_URL}/a-la-luz-de-la-gracia.html`;
  const FICHAS_POR_PAGINA = 6;

  const esEntornoLocal =
    window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  const urlEstudio = (id) =>
    esEntornoLocal
      ? `estudio.html?id=${encodeURIComponent(id)}`
      : `estudios/${encodeURIComponent(id)}/`;

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const normalizar = (str) =>
    String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  // SVGs sutiles inline
  const ICON_CLOUD = `
    <svg class="grace-label-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
    </svg>`;

  const ICON_SUN = `
    <svg class="grace-label-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2"></path>
      <path d="M12 20v2"></path>
      <path d="m4.93 4.93 1.41 1.41"></path>
      <path d="m17.66 17.66 1.41 1.41"></path>
      <path d="M2 12h2"></path>
      <path d="M20 12h2"></path>
      <path d="m6.34 17.66-1.41 1.41"></path>
      <path d="m19.07 4.93-1.41 1.41"></path>
    </svg>`;

  const ICON_KEY = `
    <svg class="grace-label-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="7.5" cy="15.5" r="4.5"></circle>
      <path d="m11.5 11.5 8-8"></path>
      <path d="m16 7 2 2"></path>
      <path d="m19 4 2 2"></path>
    </svg>`;

  const ICON_BOOK = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path>
    </svg>`;

  const ICON_DOWNLOAD = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>`;

  const ICON_WHATSAPP = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"></path>
    </svg>`;

  // =========================================================================
  // UTILIDADES DE CANVAS PNG HD (1080×1350)
  // =========================================================================
  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  // =========================================================================
  // INFOGRAFÍAS ESENCIALES CON PESTAÑAS (SALVACIÓN · DIOS TRINO)
  // =========================================================================
  const TRIPTYCHS = {
    salvacion: {
      key: 'salvacion',
      hashAnchor: 'tres-tiempos-salvacion',
      fileName: 'codice-biblico-3-tiempos-salvacion.png',
      eyebrow: 'Infografía Esencial · En Lenguaje Sencillo',
      titulo: 'Los 3 Tiempos de la Salvación',
      lead: 'Muchas dudas sobre si la salvación se pierde nacen de mezclar estas tres palabras. Aquí las ves juntas con claridad en 30 segundos:',
      pngSubtitle: 'Justificación · Santificación · Glorificación en lenguaje sencillo',
      bannerEyebrow: 'ROMANOS 8:30 · LA CADENA INQUEBRANTABLE DE LA GRACIA',
      bannerQuote: '«A los que justificó, a éstos también glorificó» — en pasado, porque en Cristo ya está sellado.',
      footerHtml:
        '<strong>Romanos 8:30:</strong> «Y a los que justificó, a éstos también <em>glorificó</em>» — escrito en <strong>pasado</strong> porque en Cristo tu llegada a casa ya está sellada.',
      jumpFichaId: 'romanos-8-30',
      jumpLabel: 'Ver ficha de Romanos 8:30 ↓',
      stages: [
        {
          num: '01',
          nombre: 'Justificación',
          tiempo: 'Pasado · En un instante',
          libraDe: 'Libres de la PENA del pecado',
          label1: '¿Qué significa?',
          queSignifica:
            'Dios te declara completamente inocente delante de Su tribunal por lo que Cristo hizo en la cruz, no por tus méritos.',
          label2: 'Para descansar hoy',
          clave:
            'No sube ni baja según tu desempeño de hoy: tu perdón ya quedó sellado una vez para siempre (Romanos 5:1; 8:1).',
          estudioId: 'deuda',
          estudioLabel: 'Leer estudio: La Justificación →'
        },
        {
          num: '02',
          nombre: 'Santificación',
          tiempo: 'Presente · Todo el camino',
          libraDe: 'Libres del PODER del pecado',
          label1: '¿Qué significa?',
          queSignifica:
            'El Espíritu Santo va moldeando poco a poco tu corazón y tus hábitos para parecerte cada día más a Jesús.',
          label2: 'Para descansar hoy',
          clave:
            'Es un proceso real con luchas y crecimiento; tropezar en el camino jamás borra tu justificación (Filipenses 2:13).',
          estudioId: 'santidad',
          estudioLabel: 'Leer estudio: La Santificación →'
        },
        {
          num: '03',
          nombre: 'Glorificación',
          tiempo: 'Futuro · Ya asegurado',
          libraDe: 'Libres de la PRESENCIA del pecado',
          label1: '¿Qué significa?',
          queSignifica:
            'El día en que Cristo regrese y nos transforme por completo, sin pecado, lágrimas ni dolor jamás.',
          label2: 'Para descansar hoy',
          clave:
            'Es tan segura que Romanos 8:30 ya la escribe en pasado («glorificó»): ninguna oveja justificada se pierde.',
          estudioId: 'gloria',
          estudioLabel: 'Leer estudio: La Glorificación →'
        }
      ]
    },
    trinidad: {
      key: 'trinidad',
      hashAnchor: 'dios-trino',
      fileName: 'codice-biblico-dios-trino.png',
      eyebrow: 'Infografía Esencial · Un Solo Dios en Tres Personas',
      titulo: 'Conociendo al Dios Trino',
      lead: 'La Trinidad no es un acertijo matemático frío, sino la armonía perfecta de amor con la que el Padre, el Hijo y el Espíritu Santo obran juntos por ti:',
      pngSubtitle: 'Dios Padre · Dios Hijo · Dios Espíritu Santo en un mismo amor',
      bannerEyebrow: '2 CORINTIOS 13:14 · UN SOLO DIOS EN PERFECTA ARMONÍA DE AMOR',
      bannerQuote: 'Un solo Dios verdadero en tres Personas distintas, iguales en gloria y unidas para redimirte.',
      footerHtml:
        '<strong>2 Corintios 13:14:</strong> Un solo Dios verdadero en tres Personas distintas, iguales en gloria y unidas en un mismo amor (Efesios 1:3–14).',
      jumpFichaId: '2-corintios-13-14',
      jumpLabel: 'Ver ficha de 2 Corintios 13:14 ↓',
      stages: [
        {
          num: '01',
          nombre: 'Dios el Padre',
          tiempo: 'Fuente del Amor y Adopción',
          libraDe: 'Planifica tu salvación y te adopta',
          label1: 'Quién es y qué hace',
          queSignifica:
            'Creador soberano que nos amó desde antes de la fundación del mundo y nos adopta como hijos suyos por pura gracia (Efesios 1:3–6).',
          label2: 'Lo que desarma',
          clave:
            'No es un juez enojado al que Jesús tuvo que convencer de amarnos: el Padre mismo envió a Su Hijo porque ya nos amaba (Juan 3:16).',
          estudioId: 'dios-trino-2',
          estudioLabel: 'Leer estudio: Dios el Padre →'
        },
        {
          num: '02',
          nombre: 'Dios el Hijo',
          tiempo: 'Redentor y Único Mediador',
          libraDe: 'Cumple tu salvación en la cruz',
          label1: 'Quién es y qué hace',
          queSignifica:
            'El Verbo eterno hecho carne que vivió la vida perfecta que nosotros no pudimos vivir, pagó nuestra deuda y resucitó (Juan 1:1, 14).',
          label2: 'Lo que desarma',
          clave:
            'No es un ángel ni un ser inferior al Padre: es plenamente Dios y vive siempre para interceder personalmente por ti (Hebreos 7:25).',
          estudioId: 'dios-trino-3',
          estudioLabel: 'Leer estudio: Dios el Hijo →'
        },
        {
          num: '03',
          nombre: 'Dios el Espíritu Santo',
          tiempo: 'Consolador que Mora',
          libraDe: 'Aplica la salvación en tu corazón',
          label1: 'Quién es y qué hace',
          queSignifica:
            'El Consolador prometido que da nueva vida, ilumina las Escrituras, forma el carácter de Cristo en ti y te sella para siempre (Efesios 1:13–14).',
          label2: 'Lo que desarma',
          clave:
            'No es una energía impersonal ni una emoción pasajera: es Dios mismo habitando en el creyente como garantía de nuestra herencia (Juan 14:16–17).',
          estudioId: 'dios-trino-4',
          estudioLabel: 'Leer estudio: Dios el Espíritu Santo →'
        }
      ]
    },
    armadura: {
      key: 'armadura',
      layout: 'six',
      hashAnchor: 'armadura-de-dios',
      fileName: 'codice-biblico-armadura-de-dios.png',
      eyebrow: 'Infografía Esencial · Efesios 6:10–18 a la Luz de Cristo',
      titulo: 'La Armadura de Dios',
      lead: 'Vestir la armadura no es repetir un ritual mágico cada mañana, sino vestirnos de Jesucristo y del Evangelio para estar firmes frente al engaño y la acusación:',
      pngSubtitle: 'Efesios 6:10–18 · Vestidos de Cristo y del Evangelio, no de rituales mágicos',
      bannerEyebrow: 'EFESIOS 6:18 · EL OXÍGENO DE TODA LA ARMADURA',
      bannerQuote: '«Orando en todo tiempo con toda oración y súplica en el Espíritu» — la victoria es de Cristo.',
      footerHtml:
        '<strong>Efesios 6:18:</strong> Cada pieza de la armadura apunta a Jesucristo y se sostiene en <strong>oración constante en el Espíritu</strong> (Romanos 13:14).',
      jumpFichaId: 'efesios-6-14-cinturon',
      jumpLabel: 'Ver las 6 fichas de la Armadura ↓',
      stages: [
        {
          num: '01',
          nombre: 'Cinturón de la Verdad',
          tiempo: 'Efesios 6:14a',
          libraDe: 'Sostiene toda tu vida en Cristo',
          label1: 'A la luz del Evangelio',
          queSignifica:
            'Afirmarnos en la verdad de la Escritura y rechazar la doble vida y las mentiras del enemigo.',
          label2: 'No es ritual',
          clave: 'No es un cinto invisible, sino integridad y claridad bíblica.',
          fichaId: 'efesios-6-14-cinturon',
          estudioLabel: 'Ver ficha del Cinturón →'
        },
        {
          num: '02',
          nombre: 'Coraza de Justicia',
          tiempo: 'Efesios 6:14b',
          libraDe: 'Guarda el corazón de la culpa',
          label1: 'A la luz del Evangelio',
          queSignifica:
            'La justicia perfecta de Cristo acreditada a tu favor (2 Cor. 5:21), que silencia toda acusación.',
          label2: 'No es mérito propio',
          clave: 'Tu defensa no es tu récord moral, sino la obediencia de Jesús.',
          fichaId: 'efesios-6-14-coraza',
          estudioLabel: 'Ver ficha de la Coraza →'
        },
        {
          num: '03',
          nombre: 'Calzado de la Paz',
          tiempo: 'Efesios 6:15',
          libraDe: 'Pies firmes en la tormenta',
          label1: 'A la luz del Evangelio',
          queSignifica:
            'Estabilidad que nace de tener paz definitiva con Dios por medio de la cruz (Rom. 5:1).',
          label2: 'Sin pánico',
          clave: 'No peleas para ganar paz con Dios, sino desde Su paz.',
          fichaId: 'efesios-6-15-calzado',
          estudioLabel: 'Ver ficha del Calzado →'
        },
        {
          num: '04',
          nombre: 'Escudo de la Fe',
          tiempo: 'Efesios 6:16',
          libraDe: 'Apaga los dardos de duda',
          label1: 'A la luz del Evangelio',
          queSignifica:
            'Interponer las promesas fieles de Dios frente a los pensamientos de temor y condenación.',
          label2: 'No es optimismo',
          clave: 'Es creerle al carácter de Dios por encima de tus emociones.',
          fichaId: 'efesios-6-16-escudo',
          estudioLabel: 'Ver ficha del Escudo →'
        },
        {
          num: '05',
          nombre: 'Yelmo de la Salvación',
          tiempo: 'Efesios 6:17a',
          libraDe: 'Protege la mente con certeza',
          label1: 'A la luz del Evangelio',
          queSignifica:
            'La seguridad irrevocable de tu salvación consumada en Cristo (1 Tes. 5:8; Rom. 8:30).',
          label2: 'Mente guardada',
          clave: 'Saber que eres salvo para siempre vence el desánimo.',
          fichaId: 'efesios-6-17-yelmo',
          estudioLabel: 'Ver ficha del Yelmo →'
        },
        {
          num: '06',
          nombre: 'Espada del Espíritu',
          tiempo: 'Efesios 6:17b–18',
          libraDe: 'La Palabra aplicada en oración',
          label1: 'A la luz del Evangelio',
          queSignifica:
            'La Escritura bien comprendida y aplicada con precisión (rhēma), como Jesús en Mateo 4.',
          label2: 'No es decreto mágico',
          clave: 'Funciona unida al contexto bíblico y a la oración humilde.',
          fichaId: 'efesios-6-17-espada',
          estudioLabel: 'Ver ficha de la Espada →'
        }
      ]
    }
  };

  let triptychActivo = 'salvacion';

  const triptychTabsEl = document.getElementById('triptych-tabs');
  const standardPanelEl = document.getElementById('triptych-standard-panel');
  const gal5PanelEl = document.getElementById('galatas5-panel');
  const perdon33PanelEl = document.getElementById('perdon33-panel');
  const triptychEyebrowEl = document.getElementById('triptych-eyebrow');
  const triptychTitleEl = document.getElementById('salvation-triptych-title');
  const triptychLeadEl = document.getElementById('triptych-lead');
  const stagesGridEl = document.getElementById('salvation-stages-grid');
  const triptychAnchorVerseEl = document.getElementById('triptych-anchor-verse');
  const triptychJumpLinkEl = document.getElementById('triptych-jump-link');
  const salvationWaBtn = document.getElementById('btn-share-salvation-wa');
  const salvationPngBtn = document.getElementById('btn-download-salvation-png');

  function buildTriptychWaUrl(t) {
    const emojiNums = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣'];
    const bloques = t.stages.flatMap((s, i) => [
      `${emojiNums[i] || '✦'} *${s.nombre.toUpperCase()}* (${s.tiempo})`,
      `✦ ${s.libraDe}: ${s.queSignifica}`,
      `${s.clave}`,
      ``
    ]);
    const totalFichas = Array.isArray(fichas) && fichas.length ? fichas.length : 27;
    const waText = [
      `✦ *${t.titulo}* — Códice Bíblico`,
      `_(${t.pngSubtitle})_`,
      ``,
      ...bloques,
      `Ver infografía y ${totalFichas} fichas más en:`,
      `${PAGE_PUBLIC_URL}#${t.hashAnchor}`
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(waText)}`;
  }

  function renderTriptych(gal5Slug) {
    if (triptychTabsEl) {
      triptychTabsEl.querySelectorAll('.triptych-tab-btn').forEach((btn) => {
        const isActive = btn.getAttribute('data-triptych') === triptychActivo;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    }

    if (triptychActivo === 'galatas5') {
      if (standardPanelEl) standardPanelEl.hidden = true;
      if (perdon33PanelEl) perdon33PanelEl.hidden = true;
      if (gal5PanelEl) {
        gal5PanelEl.hidden = false;
        if (window.Galatas5Panel && typeof window.Galatas5Panel.render === 'function') {
          window.Galatas5Panel.render(gal5PanelEl, gal5Slug || null);
        }
      }
      return;
    }

    if (triptychActivo === 'perdon') {
      if (standardPanelEl) standardPanelEl.hidden = true;
      if (gal5PanelEl) gal5PanelEl.hidden = true;
      if (perdon33PanelEl) {
        perdon33PanelEl.hidden = false;
        if (window.PerdonGenesis33Panel && typeof window.PerdonGenesis33Panel.render === 'function') {
          window.PerdonGenesis33Panel.render(perdon33PanelEl);
        }
      }
      return;
    }

    if (standardPanelEl) standardPanelEl.hidden = false;
    if (gal5PanelEl) gal5PanelEl.hidden = true;
    if (perdon33PanelEl) perdon33PanelEl.hidden = true;

    const t = TRIPTYCHS[triptychActivo] || TRIPTYCHS.salvacion;
    const isSix = t.layout === 'six';

    if (triptychEyebrowEl) triptychEyebrowEl.textContent = t.eyebrow;
    if (triptychTitleEl) triptychTitleEl.textContent = t.titulo;
    if (triptychLeadEl) triptychLeadEl.textContent = t.lead;
    if (triptychAnchorVerseEl) triptychAnchorVerseEl.innerHTML = t.footerHtml;
    if (triptychJumpLinkEl) {
      triptychJumpLinkEl.href = `#${t.jumpFichaId}`;
      triptychJumpLinkEl.textContent = t.jumpLabel;
      triptychJumpLinkEl.setAttribute('data-jump-ficha', t.jumpFichaId);
    }
    if (salvationWaBtn) salvationWaBtn.href = buildTriptychWaUrl(t);

    if (stagesGridEl) {
      stagesGridEl.classList.toggle('salvation-stages-grid--six', isSix);
      stagesGridEl.innerHTML = t.stages
        .map((s, idx) => {
          const isAccent = idx === t.stages.length - 1;
          const linkHtml = s.fichaId
            ? `<a href="#${escapeHtml(s.fichaId)}" class="salvation-stage-link" data-jump-ficha="${escapeHtml(s.fichaId)}">
                 ${ICON_KEY}
                 <span>${escapeHtml(s.estudioLabel)}</span>
               </a>`
            : `<a href="${urlEstudio(s.estudioId)}" class="salvation-stage-link">
                 ${ICON_BOOK}
                 <span>${escapeHtml(s.estudioLabel)}</span>
               </a>`;
          return `
          <div class="salvation-stage-card${isAccent ? ' salvation-stage-card--accent' : ''}">
            <div class="salvation-stage-top">
              <span class="salvation-stage-num">${s.num}</span>
              <span class="salvation-stage-time">${escapeHtml(s.tiempo)}</span>
            </div>
            <h3 class="salvation-stage-name">${escapeHtml(s.nombre)}</h3>
            <div class="salvation-stage-pill">${escapeHtml(s.libraDe)}</div>
            <div class="salvation-stage-block">
              <span class="salvation-mini-label">${escapeHtml(s.label1)}</span>
              <p>${escapeHtml(s.queSignifica)}</p>
            </div>
            <div class="salvation-stage-block salvation-stage-block--soft">
              <span class="salvation-mini-label">${escapeHtml(s.label2)}</span>
              <p>${escapeHtml(s.clave)}</p>
            </div>
            ${linkHtml}
          </div>`;
        })
        .join('');

      stagesGridEl.querySelectorAll('[data-jump-ficha]').forEach((a) => {
        a.addEventListener('click', (e) => {
          const fid = a.getAttribute('data-jump-ficha');
          if (fid && fichasPorId.has(fid)) {
            e.preventDefault();
            navegarAFicha(fid);
          }
        });
      });
    }
  }

  async function descargarInfografiaTripticoPng(t, btn) {
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span>Generando...</span>`;

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const W = 1080;
      const H = 1350;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#FCFBF8');
      bgGrad.addColorStop(1, '#F5F0E6');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      roundRect(ctx, 34, 34, W - 68, H - 68, 18);
      ctx.stroke();

      ctx.fillStyle = '#9A7B3E';
      ctx.fillRect(34, 34, W - 68, 8);

      const sello = await loadImage('assets/sello.png');
      if (sello) ctx.drawImage(sello, 74, 68, 54, 54);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#161618';
      ctx.font = '700 26px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('CÓDICE BÍBLICO', sello ? 142 : 74, 92);

      ctx.fillStyle = '#9A7B3E';
      ctx.font = '600 13px "Inter", sans-serif';
      ctx.fillText('A LA LUZ DE LA GRACIA · INFOGRAFÍA DOCTRINAL', sello ? 142 : 74, 114);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#161618';
      ctx.font = '700 50px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(t.titulo, W / 2, 198);

      ctx.fillStyle = '#5A5A62';
      ctx.font = 'italic 400 23px "Lora", Georgia, serif';
      ctx.fillText(t.pngSubtitle, W / 2, 236);

      let cardY = 274;
      const cardX = 72;
      const cardW = W - 144;

      if (t.layout === 'six') {
        const gapX = 22;
        const gapY = 20;
        const colW = (cardW - gapX) / 2;
        const boxH = 266;

        for (let i = 0; i < t.stages.length; i++) {
          const s = t.stages[i];
          const col = i % 2;
          const row = Math.floor(i / 2);
          const bx = cardX + col * (colW + gapX);
          const by = cardY + row * (boxH + gapY);
          const isLast = i === t.stages.length - 1;

          roundRect(ctx, bx, by, colW, boxH, 14);
          if (isLast) {
            const g = ctx.createLinearGradient(bx, by, bx, by + boxH);
            g.addColorStop(0, '#FCF8EF');
            g.addColorStop(1, '#F6EEDF');
            ctx.fillStyle = g;
          } else {
            ctx.fillStyle = '#FFFFFF';
          }
          ctx.fill();
          ctx.strokeStyle = isLast ? '#DECBA4' : '#E6E1D8';
          ctx.lineWidth = isLast ? 2 : 1.5;
          ctx.stroke();

          roundRect(ctx, bx, by, 7, boxH, 3);
          ctx.fillStyle = isLast ? '#7A5F2B' : '#9A7B3E';
          ctx.fill();

          ctx.textAlign = 'left';
          ctx.fillStyle = '#9A7B3E';
          ctx.font = '700 18px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(s.num, bx + 24, by + 36);

          ctx.fillStyle = '#7A5F2B';
          ctx.font = '700 13px "Inter", sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(s.tiempo.toUpperCase(), bx + colW - 22, by + 35);

          ctx.textAlign = 'left';
          ctx.fillStyle = '#161618';
          ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(s.nombre, bx + 24, by + 72);

          ctx.fillStyle = '#7A5F2B';
          ctx.font = '700 14px "Inter", sans-serif';
          ctx.fillText(`✦ ${s.libraDe}`, bx + 24, by + 100);

          ctx.fillStyle = '#1F1F23';
          ctx.font = '400 17.5px "Lora", Georgia, serif';
          const l1 = wrapLines(ctx, s.queSignifica, colW - 46);
          let ty = by + 132;
          for (const line of l1) {
            ctx.fillText(line, bx + 24, ty);
            ty += 25;
          }

          ctx.fillStyle = '#55555E';
          ctx.font = 'italic 400 16px "Lora", Georgia, serif';
          const l2 = wrapLines(ctx, s.clave, colW - 46);
          let cy = ty + 6;
          for (const line of l2) {
            if (cy > by + boxH - 12) break;
            ctx.fillText(line, bx + 24, cy);
            cy += 22;
          }
        }
        cardY = cardY + 3 * (boxH + gapY);
      } else {
        const cardH = 264;
        const cardGap = 24;

        for (let i = 0; i < t.stages.length; i++) {
          const s = t.stages[i];
          const isLast = i === 2;

          roundRect(ctx, cardX, cardY, cardW, cardH, 16);
          if (isLast) {
            const g = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
            g.addColorStop(0, '#FCF8EF');
            g.addColorStop(1, '#F6EEDF');
            ctx.fillStyle = g;
          } else {
            ctx.fillStyle = '#FFFFFF';
          }
          ctx.fill();
          ctx.strokeStyle = isLast ? '#DECBA4' : '#E6E1D8';
          ctx.lineWidth = isLast ? 2 : 1.5;
          ctx.stroke();

          roundRect(ctx, cardX, cardY, 9, cardH, 4);
          ctx.fillStyle = isLast ? '#7A5F2B' : '#9A7B3E';
          ctx.fill();

          ctx.textAlign = 'left';
          ctx.fillStyle = '#9A7B3E';
          ctx.font = '700 22px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(s.num, cardX + 34, cardY + 46);

          ctx.fillStyle = '#161618';
          ctx.font = '700 34px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(s.nombre, cardX + 74, cardY + 48);

          ctx.font = '600 14px "Inter", sans-serif';
          const pillText = s.tiempo.toUpperCase();
          const pillW = ctx.measureText(pillText).width + 30;
          roundRect(ctx, cardX + cardW - pillW - 28, cardY + 20, pillW, 34, 17);
          ctx.fillStyle = isLast ? '#EFE2C5' : '#F3EFEA';
          ctx.fill();
          ctx.fillStyle = '#7A5F2B';
          ctx.textAlign = 'center';
          ctx.fillText(pillText, cardX + cardW - pillW / 2 - 28, cardY + 42);

          ctx.textAlign = 'left';
          ctx.fillStyle = '#7A5F2B';
          ctx.font = '700 16px "Inter", sans-serif';
          ctx.fillText(`✦  ${s.libraDe}`, cardX + 34, cardY + 84);

          ctx.fillStyle = '#1F1F23';
          ctx.font = '400 20px "Lora", Georgia, serif';
          const lines1 = wrapLines(ctx, s.queSignifica, cardW - 68);
          let ty = cardY + 118;
          for (const l of lines1) {
            ctx.fillText(l, cardX + 34, ty);
            ty += 29;
          }

          ctx.fillStyle = '#52525A';
          ctx.font = 'italic 400 18.5px "Lora", Georgia, serif';
          const lines2 = wrapLines(ctx, s.clave, cardW - 68);
          let cy = ty + 8;
          for (const l of lines2) {
            if (cy > cardY + cardH - 14) break;
            ctx.fillText(l, cardX + 34, cy);
            cy += 26;
          }

          cardY += cardH + cardGap;
        }
      }

      const bannerY = cardY + 4;
      roundRect(ctx, cardX, bannerY, cardW, 92, 12);
      ctx.fillStyle = '#F7F2E7';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 15px "Inter", sans-serif';
      ctx.fillText(t.bannerEyebrow, W / 2, bannerY + 34);

      ctx.fillStyle = '#161618';
      ctx.font = 'italic 600 23px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(t.bannerQuote, W / 2, bannerY + 69);

      ctx.strokeStyle = '#E6E1D8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(74, H - 96);
      ctx.lineTo(W - 74, H - 96);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '600 18px "Inter", sans-serif';
      ctx.fillText('codicebiblico.netlify.app', 74, H - 58);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#76767E';
      ctx.font = 'italic 600 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Soli Deo Gloria · Biblioteca Teológica Gratuita', W - 74, H - 58);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = t.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      btn.innerHTML = `<span>✓ Guardada</span>`;
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.disabled = false;
      }, 1800);
    } catch (err) {
      console.error('Error generando infografía esencial:', err);
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  }

  if (triptychTabsEl) {
    triptychTabsEl.querySelectorAll('.triptych-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-triptych');
        if (key && (key === 'galatas5' || key === 'perdon' || TRIPTYCHS[key])) {
          triptychActivo = key;
          renderTriptych(null);
          if (key === 'galatas5') {
            history.replaceState(null, '', '#galatas-5');
          } else if (key === 'perdon') {
            history.replaceState(null, '', '#perdon-confianza-cercania');
          } else if (TRIPTYCHS[key]?.hashAnchor) {
            history.replaceState(null, '', `#${TRIPTYCHS[key].hashAnchor}`);
          }
        }
      });
    });
  }

  if (salvationPngBtn) {
    salvationPngBtn.addEventListener('click', () => {
      const t = TRIPTYCHS[triptychActivo] || TRIPTYCHS.salvacion;
      descargarInfografiaTripticoPng(t, salvationPngBtn);
    });
  }

  // =========================================================================
  // GALERÍA DE FICHAS: DATOS, BUSCADOR, FILTROS Y PAGINACIÓN
  // =========================================================================
  let fichas = [];
  try {
    const res = await fetch('data/luz-gracia.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    fichas = await res.json();
  } catch (err) {
    console.error('Error cargando data/luz-gracia.json:', err);
    listEl.innerHTML = `
      <div class="grace-empty-state">
        <p>No se pudieron cargar las fichas en este momento. Intenta recargar la página.</p>
      </div>`;
    renderTriptych();
    return;
  }

  let temaActivo = 'Todas';
  let consultaBusqueda = '';
  let paginaActual = 1;
  const fichasPorId = new Map(fichas.map((f) => [f.id, f]));

  function buildWhatsAppUrl(ficha) {
    const link = `${PAGE_PUBLIC_URL}#${encodeURIComponent(ficha.id)}`;
    const texto = [
      `✦ *A la Luz de la Gracia* — Códice Bíblico`,
      ``,
      `_${ficha.versiculo}_`,
      `*${ficha.referencia}*`,
      ``,
      `☁️ *Lo que solemos pensar:*`,
      ficha.solemosPensar,
      ``,
      `☀️ *Lo que Dios quiere que sepamos:*`,
      ficha.diosQuiereQueSepamos,
      ``,
      `🔑 *La clave:*`,
      ficha.laClave,
      ``,
      `Léelo y comparte más fichas aquí:`,
      link
    ].join('\n');

    return `https://wa.me/?text=${encodeURIComponent(texto)}`;
  }

  function obtenerFichasFiltradas() {
    const q = normalizar(consultaBusqueda);
    return fichas.filter((f) => {
      if (temaActivo !== 'Todas' && f.tema !== temaActivo) return false;
      if (!q) return true;
      const haystack = normalizar(
        `${f.referencia} ${f.versiculo} ${f.tema} ${f.solemosPensar} ${f.diosQuiereQueSepamos} ${f.laClave}`
      );
      return haystack.includes(q);
    });
  }

  function renderFilters() {
    const temas = [...new Set(fichas.map((f) => f.tema).filter(Boolean))];
    if (!toolbarEl || !pillsEl) return;

    toolbarEl.hidden = false;
    const opciones = ['Todas', ...temas];

    pillsEl.innerHTML = opciones
      .map((tema) => {
        const count =
          tema === 'Todas' ? fichas.length : fichas.filter((f) => f.tema === tema).length;
        const active = tema === temaActivo;
        return `
          <button
            type="button"
            class="grace-filter-pill${active ? ' active' : ''}"
            data-tema="${escapeHtml(tema)}"
            role="tab"
            aria-selected="${active ? 'true' : 'false'}"
          >
            <span>${escapeHtml(tema)}</span>
            <span class="grace-pill-count">${count}</span>
          </button>`;
      })
      .join('');

    pillsEl.querySelectorAll('.grace-filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        temaActivo = btn.getAttribute('data-tema') || 'Todas';
        paginaActual = 1;
        renderFilters();
        renderCards();
      });
    });
  }

  function renderPagination(totalItems, totalPages) {
    if (!paginationEl) return;
    if (totalPages <= 1) {
      paginationEl.hidden = true;
      paginationEl.innerHTML = '';
      return;
    }

    paginationEl.hidden = false;
    const pageButtons = [];
    for (let p = 1; p <= totalPages; p++) {
      pageButtons.push(`
        <button
          type="button"
          class="grace-page-btn${p === paginaActual ? ' active' : ''}"
          data-page="${p}"
          aria-label="Página ${p}"
          ${p === paginaActual ? 'aria-current="page"' : ''}
        >${p}</button>`);
    }

    paginationEl.innerHTML = `
      <button
        type="button"
        class="grace-page-btn grace-page-nav"
        data-page="${paginaActual - 1}"
        ${paginaActual <= 1 ? 'disabled' : ''}
      >← Anterior</button>
      <div class="grace-page-numbers">${pageButtons.join('')}</div>
      <button
        type="button"
        class="grace-page-btn grace-page-nav"
        data-page="${paginaActual + 1}"
        ${paginaActual >= totalPages ? 'disabled' : ''}
      >Siguiente →</button>
      <span class="grace-page-summary">Página ${paginaActual} de ${totalPages}</span>`;

    paginationEl.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Number(btn.getAttribute('data-page'));
        if (!Number.isNaN(next) && next >= 1 && next <= totalPages && next !== paginaActual) {
          paginaActual = next;
          renderCards();
          if (gallerySectionEl) {
            gallerySectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  function renderCards() {
    const filtradas = obtenerFichasFiltradas();
    const total = filtradas.length;
    const totalPages = Math.max(1, Math.ceil(total / FICHAS_POR_PAGINA));
    if (paginaActual > totalPages) paginaActual = totalPages;

    const inicio = (paginaActual - 1) * FICHAS_POR_PAGINA;
    const visibles = filtradas.slice(inicio, inicio + FICHAS_POR_PAGINA);

    if (countEl) {
      if (total === 0) {
        countEl.textContent = '0 resultados';
      } else if (totalPages > 1) {
        countEl.textContent = `Mostrando ${inicio + 1}–${inicio + visibles.length} de ${total} fichas`;
      } else {
        countEl.textContent = `${total} ${total === 1 ? 'ficha' : 'fichas'}`;
      }
    }

    if (total === 0) {
      listEl.innerHTML = `
        <div class="grace-empty-state">
          <p>No encontramos fichas que coincidan con <strong>«${escapeHtml(consultaBusqueda)}»</strong>.</p>
          <button type="button" class="grace-reset-btn" id="grace-reset-filters">Mostrar todas las fichas</button>
        </div>`;
      const resetBtn = document.getElementById('grace-reset-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          temaActivo = 'Todas';
          consultaBusqueda = '';
          paginaActual = 1;
          if (searchInputEl) searchInputEl.value = '';
          if (searchClearEl) searchClearEl.hidden = true;
          renderFilters();
          renderCards();
        });
      }
      renderPagination(0, 0);
      return;
    }

    listEl.innerHTML = visibles
      .map((ficha) => {
        const numero = String(fichas.indexOf(ficha) + 1).padStart(2, '0');
        const waUrl = buildWhatsAppUrl(ficha);
        const estudioHtml =
          ficha.estudioRelacionado && ficha.estudioRelacionado.id
            ? `<a href="${urlEstudio(ficha.estudioRelacionado.id)}" class="grace-related-link">
                 ${ICON_BOOK}
                 <span>Profundizar: <strong>${escapeHtml(ficha.estudioRelacionado.titulo)}</strong> →</span>
               </a>`
            : `<span class="grace-reading-time">Lectura de 30 seg · Códice Bíblico</span>`;

        return `
          <article class="grace-card" id="${escapeHtml(ficha.id)}" aria-labelledby="title-${escapeHtml(ficha.id)}">
            <header class="grace-card-header">
              <div class="grace-card-meta">
                <div class="grace-meta-left">
                  <span class="grace-card-num">${numero}</span>
                  ${ficha.tema ? `<span class="grace-theme-tag">${escapeHtml(ficha.tema)}</span>` : ''}
                </div>
                <span class="grace-ref-badge">${escapeHtml(ficha.referencia)}</span>
              </div>

              <h2 class="grace-verse-quote" id="title-${escapeHtml(ficha.id)}">
                ${escapeHtml(ficha.versiculo)}
              </h2>
            </header>

            <div class="grace-contrast" role="group" aria-label="Contraste interpretativo">
              <div class="grace-col grace-col--misconception">
                <div class="grace-col-label">
                  ${ICON_CLOUD}
                  <span>Lo que solemos pensar</span>
                </div>
                <p>${escapeHtml(ficha.solemosPensar)}</p>
              </div>

              <div class="grace-col grace-col--truth">
                <div class="grace-col-label">
                  ${ICON_SUN}
                  <span>Lo que Dios quiere que sepamos</span>
                </div>
                <p>${escapeHtml(ficha.diosQuiereQueSepamos)}</p>
              </div>
            </div>

            <div class="grace-key-block">
              <div class="grace-key-label">
                ${ICON_KEY}
                <span>La clave</span>
              </div>
              <p>${escapeHtml(ficha.laClave)}</p>
            </div>

            <footer class="grace-card-footer">
              <div class="grace-card-bridge">
                ${estudioHtml}
              </div>

              <div class="grace-card-actions">
                <button
                  type="button"
                  class="grace-action-btn grace-action-btn--image"
                  data-download-id="${escapeHtml(ficha.id)}"
                  title="Descargar esta ficha como imagen HD lista para estados o redes"
                >
                  ${ICON_DOWNLOAD}
                  <span>Guardar imagen</span>
                </button>
                <a
                  href="${waUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="grace-action-btn grace-action-btn--wa"
                  title="Compartir esta ficha por WhatsApp"
                >
                  ${ICON_WHATSAPP}
                  <span>WhatsApp</span>
                </a>
              </div>
            </footer>
          </article>`;
      })
      .join('');

    listEl.querySelectorAll('[data-download-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-download-id');
        const ficha = fichasPorId.get(id);
        if (ficha) descargarFichaPng(ficha, btn);
      });
    });

    renderPagination(total, totalPages);
  }

  // Navegar inteligentemente a cualquier ficha aunque esté en otra página del paginador
  function navegarAFicha(fichaId) {
    if (!fichasPorId.has(fichaId)) return false;

    temaActivo = 'Todas';
    consultaBusqueda = '';
    if (searchInputEl) searchInputEl.value = '';
    if (searchClearEl) searchClearEl.hidden = true;

    const idx = fichas.findIndex((f) => f.id === fichaId);
    paginaActual = Math.floor(idx / FICHAS_POR_PAGINA) + 1;
    renderFilters();
    renderCards();

    const targetCard = document.getElementById(fichaId);
    if (targetCard) {
      setTimeout(() => {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetCard.classList.add('is-highlighted');
        setTimeout(() => targetCard.classList.remove('is-highlighted'), 2600);
      }, 120);
    }
    return true;
  }

  // Enlace «Ver ficha... ↓» en el pie de las infografías esenciales
  if (triptychJumpLinkEl) {
    triptychJumpLinkEl.addEventListener('click', (e) => {
      const fichaId = triptychJumpLinkEl.getAttribute('data-jump-ficha');
      if (fichaId && fichasPorId.has(fichaId)) {
        e.preventDefault();
        navegarAFicha(fichaId);
      }
    });
  }

  // Eventos del buscador
  if (searchInputEl) {
    searchInputEl.addEventListener('input', () => {
      consultaBusqueda = searchInputEl.value;
      paginaActual = 1;
      if (searchClearEl) searchClearEl.hidden = !consultaBusqueda;
      renderCards();
    });
  }

  if (searchClearEl && searchInputEl) {
    searchClearEl.addEventListener('click', () => {
      consultaBusqueda = '';
      paginaActual = 1;
      searchInputEl.value = '';
      searchClearEl.hidden = true;
      searchInputEl.focus();
      renderCards();
    });
  }

  // =========================================================================
  // GENERADOR DE IMAGEN PNG HD (1080×1350) PARA FICHAS INDIVIDUALES
  // =========================================================================
  async function descargarFichaPng(ficha, btn) {
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span>Generando...</span>`;

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const W = 1080;
      const H = 1350;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#FCFBF8');
      bgGrad.addColorStop(1, '#F5F0E6');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      roundRect(ctx, 34, 34, W - 68, H - 68, 18);
      ctx.stroke();

      ctx.fillStyle = '#9A7B3E';
      ctx.fillRect(34, 34, W - 68, 8);

      const sello = await loadImage('assets/sello.png');
      let y = 78;
      if (sello) {
        ctx.drawImage(sello, 74, y - 6, 56, 56);
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#161618';
      ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('CÓDICE BÍBLICO', sello ? 146 : 74, y + 18);

      ctx.fillStyle = '#9A7B3E';
      ctx.font = '600 14px "Inter", sans-serif';
      ctx.fillText('A LA LUZ DE LA GRACIA · VERSÍCULOS EN CONTEXTO', sello ? 146 : 74, y + 42);

      ctx.font = '700 20px "Cormorant Garamond", Georgia, serif';
      const refW = ctx.measureText(ficha.referencia).width + 38;
      roundRect(ctx, W - 74 - refW, y, refW, 44, 22);
      ctx.fillStyle = '#F7F2E7';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#7A5F2B';
      ctx.textAlign = 'center';
      ctx.fillText(ficha.referencia, W - 74 - refW / 2, y + 29);

      y = 158;
      ctx.strokeStyle = '#E6E1D8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(74, y);
      ctx.lineTo(W - 74, y);
      ctx.stroke();

      y = 224;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#161618';
      ctx.font = 'italic 600 46px "Cormorant Garamond", Georgia, serif';
      const verseLines = wrapLines(ctx, ficha.versiculo, W - 168);
      for (const line of verseLines) {
        ctx.fillText(line, W / 2, y);
        y += 56;
      }

      const contrastY = Math.max(y + 22, 340);
      const colGap = 28;
      const colW = (W - 148 - colGap) / 2;
      const leftX = 74;
      const rightX = leftX + colW + colGap;

      ctx.font = '400 24px "Lora", Georgia, serif';
      const leftLines = wrapLines(ctx, ficha.solemosPensar, colW - 60);
      const rightLines = wrapLines(ctx, ficha.diosQuiereQueSepamos, colW - 60);
      const maxContrastLines = Math.max(leftLines.length, rightLines.length);
      const colH = Math.max(260, 118 + maxContrastLines * 36);

      roundRect(ctx, leftX, contrastY, colW, colH, 14);
      ctx.fillStyle = '#F3EFEA';
      ctx.fill();
      ctx.strokeStyle = '#E2DDD4';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#6D6D74';
      ctx.font = '700 15px "Inter", sans-serif';
      ctx.fillText('LO QUE SOLEMOS PENSAR', leftX + 30, contrastY + 46);

      ctx.fillStyle = '#4A4A50';
      ctx.font = '400 24px "Lora", Georgia, serif';
      let ly = contrastY + 92;
      for (const line of leftLines) {
        ctx.fillText(line, leftX + 30, ly);
        ly += 36;
      }

      roundRect(ctx, rightX, contrastY, colW, colH, 14);
      const warmGrad = ctx.createLinearGradient(rightX, contrastY, rightX, contrastY + colH);
      warmGrad.addColorStop(0, '#FCF8EF');
      warmGrad.addColorStop(1, '#F6EEDF');
      ctx.fillStyle = warmGrad;
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 15px "Inter", sans-serif';
      ctx.fillText('LO QUE DIOS QUIERE QUE SEPAMOS', rightX + 30, contrastY + 46);

      ctx.fillStyle = '#161618';
      ctx.font = '500 24px "Lora", Georgia, serif';
      let ry = contrastY + 92;
      for (const line of rightLines) {
        ctx.fillText(line, rightX + 30, ry);
        ry += 36;
      }

      const keyY = contrastY + colH + 34;
      ctx.font = '400 24px "Lora", Georgia, serif';
      const keyLines = wrapLines(ctx, ficha.laClave, W - 216);
      const keyH = Math.min(H - keyY - 120, Math.max(250, 108 + keyLines.length * 36));

      roundRect(ctx, 74, keyY, W - 148, keyH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#E6E1D8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      roundRect(ctx, 74, keyY, 8, keyH, 4);
      ctx.fillStyle = '#9A7B3E';
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 16px "Inter", sans-serif';
      ctx.fillText('✦  LA CLAVE', 108, keyY + 46);

      ctx.fillStyle = '#1F1F23';
      ctx.font = '400 24px "Lora", Georgia, serif';
      let ky = keyY + 90;
      for (const line of keyLines) {
        if (ky > keyY + keyH - 22) break;
        ctx.fillText(line, 108, ky);
        ky += 36;
      }

      ctx.strokeStyle = '#E6E1D8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(74, H - 102);
      ctx.lineTo(W - 74, H - 102);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '600 18px "Inter", sans-serif';
      ctx.fillText('codicebiblico.netlify.app', 74, H - 62);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#76767E';
      ctx.font = 'italic 600 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Soli Deo Gloria · Biblioteca Teológica Gratuita', W - 74, H - 62);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `codice-biblico-${ficha.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      btn.innerHTML = `<span>✓ Guardada</span>`;
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.disabled = false;
      }, 1800);
    } catch (err) {
      console.error('Error generando imagen PNG de ficha:', err);
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  }

  // Inicializar vista y manejar anclas de URL (#dios-trino, #armadura-de-dios, #galatas-5, #galatas-5/<slug>, #tres-tiempos-salvacion o cualquier #ficha-id)
  function aplicarHashActual(esCargaInicial) {
    const hashId = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : '';
    if (hashId === 'perdon-confianza-cercania') {
      triptychActivo = 'perdon';
      renderTriptych();
      if (esCargaInicial) {
        renderFilters();
        renderCards();
      }
      return;
    }
    if (hashId === 'galatas-5' || hashId.startsWith('galatas-5/')) {
      const slug = hashId.startsWith('galatas-5/') ? hashId.slice('galatas-5/'.length) : null;
      triptychActivo = 'galatas5';
      renderTriptych(slug);
      if (esCargaInicial) {
        renderFilters();
        renderCards();
      }
      return;
    }
    if (hashId === 'dios-trino') {
      triptychActivo = 'trinidad';
      renderTriptych();
      if (esCargaInicial) {
        renderFilters();
        renderCards();
      }
      return;
    }
    if (hashId === 'armadura-de-dios') {
      triptychActivo = 'armadura';
      renderTriptych();
      if (esCargaInicial) {
        renderFilters();
        renderCards();
      }
      return;
    }
    if (hashId === 'tres-tiempos-salvacion') {
      triptychActivo = 'salvacion';
      renderTriptych();
      if (esCargaInicial) {
        renderFilters();
        renderCards();
      }
      return;
    }
    if (esCargaInicial) renderTriptych();
    if (hashId && fichasPorId.has(hashId)) {
      navegarAFicha(hashId);
    } else if (esCargaInicial) {
      renderFilters();
      renderCards();
    }
  }

  aplicarHashActual(true);
  window.addEventListener('hashchange', () => aplicarHashActual(false));
  window.addEventListener('popstate', () => aplicarHashActual(false));
});
