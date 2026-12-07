/**
 * Códice Bíblico — A la Luz de la Gracia
 * Galería de fichas infográficas de lectura en 30 segundos,
 * con filtros por tema, enlace a estudios relacionados,
 * compartir por WhatsApp y descarga en imagen PNG HD (1080×1350).
 */

document.addEventListener('DOMContentLoaded', async () => {
  const listEl = document.getElementById('grace-cards-list');
  const toolbarEl = document.getElementById('grace-toolbar');
  const pillsEl = document.getElementById('grace-filter-pills');
  const countEl = document.getElementById('grace-count');

  if (!listEl) return;

  const SITE_URL = 'https://codicebiblico.netlify.app';
  const PAGE_PUBLIC_URL = `${SITE_URL}/a-la-luz-de-la-gracia.html`;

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

  // SVGs sutiles inline (coherentes con el estilo editorial minimalista)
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

  // Cargar fichas desde el archivo de datos desacoplado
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
    return;
  }

  let temaActivo = 'Todas';
  const fichasPorId = new Map(fichas.map((f) => [f.id, f]));

  // Construir enlace de WhatsApp formateado y directo a la ficha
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

  // Renderizar barra de filtros temáticos
  function renderFilters() {
    const temas = [...new Set(fichas.map((f) => f.tema).filter(Boolean))];
    if (!toolbarEl || !pillsEl || temas.length < 2) return;

    toolbarEl.hidden = false;
    const opciones = ['Todas', ...temas];

    pillsEl.innerHTML = opciones
      .map((tema) => {
        const count = tema === 'Todas' ? fichas.length : fichas.filter((f) => f.tema === tema).length;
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
        renderFilters();
        renderCards();
      });
    });
  }

  // Renderizar galería de fichas
  function renderCards() {
    const visibles =
      temaActivo === 'Todas' ? fichas : fichas.filter((f) => f.tema === temaActivo);

    if (countEl) {
      countEl.textContent = `${visibles.length} ${visibles.length === 1 ? 'ficha' : 'fichas'}`;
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
  }

  // =========================================================================
  // GENERADOR DE IMAGEN PNG HD (1080×1350) EN CANVAS PARA WHATSAPP / REDES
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

      // Fondo papel editorial
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#FCFBF8');
      bgGrad.addColorStop(1, '#F5F0E6');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Marco editorial doble en bronce
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      roundRect(ctx, 34, 34, W - 68, H - 68, 18);
      ctx.stroke();

      ctx.fillStyle = '#9A7B3E';
      ctx.fillRect(34, 34, W - 68, 8);

      // Cabecera con sello + marca + etiqueta sección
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

      // Etiqueta de referencia arriba a la derecha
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

      // Línea divisoria superior
      y = 158;
      ctx.strokeStyle = '#E6E1D8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(74, y);
      ctx.lineTo(W - 74, y);
      ctx.stroke();

      // Versículo destacado
      y = 224;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#161618';
      ctx.font = 'italic 600 46px "Cormorant Garamond", Georgia, serif';
      const verseLines = wrapLines(ctx, ficha.versiculo, W - 168);
      for (const line of verseLines) {
        ctx.fillText(line, W / 2, y);
        y += 56;
      }

      // Dos cajas de contraste lado a lado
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

      // Columna izquierda (sobria / piedra)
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

      // Columna derecha (cálida / bronce luminoso)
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

      // Bloque inferior: La clave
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

      // Acento lateral bronce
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

      // Pie de página editorial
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

      // Disparar descarga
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

  // =========================================================================
  // INFOGRAFÍA MAESTRA: LOS 3 TIEMPOS DE LA SALVACIÓN
  // =========================================================================
  const SALVATION_STAGES = [
    {
      num: '01',
      nombre: 'Justificación',
      tiempo: 'Pasado · En un instante',
      libraDe: 'Libres de la PENA del pecado',
      queSignifica:
        'Dios te declara completamente inocente delante de Su tribunal por lo que Cristo hizo en la cruz, no por tus méritos.',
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
      queSignifica:
        'El Espíritu Santo va moldeando poco a poco tu corazón y tus hábitos para parecerte cada día más a Jesús.',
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
      queSignifica:
        'El día en que Cristo regrese y nos transforme por completo, sin pecado, lágrimas ni dolor jamás.',
      clave:
        'Es tan segura que Romanos 8:30 ya la escribe en pasado («glorificó»): ninguna oveja justificada se pierde.',
      estudioId: 'gloria',
      estudioLabel: 'Leer estudio: La Glorificación →'
    }
  ];

  const stagesGridEl = document.getElementById('salvation-stages-grid');
  const salvationWaBtn = document.getElementById('btn-share-salvation-wa');
  const salvationPngBtn = document.getElementById('btn-download-salvation-png');

  if (stagesGridEl) {
    stagesGridEl.innerHTML = SALVATION_STAGES.map(
      (s, idx) => `
        <div class="salvation-stage-card${idx === 2 ? ' salvation-stage-card--accent' : ''}">
          <div class="salvation-stage-top">
            <span class="salvation-stage-num">${s.num}</span>
            <span class="salvation-stage-time">${escapeHtml(s.tiempo)}</span>
          </div>
          <h3 class="salvation-stage-name">${escapeHtml(s.nombre)}</h3>
          <div class="salvation-stage-pill">${escapeHtml(s.libraDe)}</div>
          <div class="salvation-stage-block">
            <span class="salvation-mini-label">¿Qué significa?</span>
            <p>${escapeHtml(s.queSignifica)}</p>
          </div>
          <div class="salvation-stage-block salvation-stage-block--soft">
            <span class="salvation-mini-label">Para descansar hoy</span>
            <p>${escapeHtml(s.clave)}</p>
          </div>
          <a href="${urlEstudio(s.estudioId)}" class="salvation-stage-link">
            ${ICON_BOOK}
            <span>${escapeHtml(s.estudioLabel)}</span>
          </a>
        </div>`
    ).join('');
  }

  if (salvationWaBtn) {
    const waText = [
      `✦ *Los 3 Tiempos de la Salvación* — Códice Bíblico`,
      `_(Para entenderlos en 30 segundos y descansar en Cristo)_`,
      ``,
      `1️⃣ *JUSTIFICACIÓN* (Pasado · En un instante)`,
      `Libres de la *pena* del pecado: Dios te declara inocente por la cruz de Cristo, no por tus méritos (Rom. 8:1).`,
      ``,
      `2️⃣ *SANTIFICACIÓN* (Presente · Todo el camino)`,
      `Libres del *poder* del pecado: El Espíritu transforma tu carácter día a día. Tropezar en el proceso no borra tu justificación (Fil. 2:13).`,
      ``,
      `3️⃣ *GLORIFICACIÓN* (Futuro ya asegurado en pasado)`,
      `Libres de la *presencia* del pecado: Es tan segura que Romanos 8:30 ya la escribe en pasado («a los que justificó, a éstos también *glorificó*»).`,
      ``,
      `Ver infografía y 21 fichas más en:`,
      `${PAGE_PUBLIC_URL}#tres-tiempos-salvacion`
    ].join('\n');
    salvationWaBtn.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
  }

  async function descargarInfografiaSalvacionPng(btn) {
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

      // Título central
      ctx.textAlign = 'center';
      ctx.fillStyle = '#161618';
      ctx.font = '700 50px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Los 3 Tiempos de la Salvación', W / 2, 198);

      ctx.fillStyle = '#5A5A62';
      ctx.font = 'italic 400 23px "Lora", Georgia, serif';
      ctx.fillText('Justificación · Santificación · Glorificación en lenguaje sencillo', W / 2, 236);

      // 3 tarjetas horizontales apiladas (clarísimas en móvil y estados de WhatsApp)
      let cardY = 274;
      const cardX = 72;
      const cardW = W - 144;
      const cardH = 264;
      const cardGap = 24;

      for (let i = 0; i < SALVATION_STAGES.length; i++) {
        const s = SALVATION_STAGES[i];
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

        // Acento lateral bronce
        roundRect(ctx, cardX, cardY, 9, cardH, 4);
        ctx.fillStyle = isLast ? '#7A5F2B' : '#9A7B3E';
        ctx.fill();

        // Fila superior: número + título + badge de tiempo
        ctx.textAlign = 'left';
        ctx.fillStyle = '#9A7B3E';
        ctx.font = '700 22px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(s.num, cardX + 34, cardY + 46);

        ctx.fillStyle = '#161618';
        ctx.font = '700 36px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(s.nombre, cardX + 74, cardY + 48);

        ctx.font = '600 15px "Inter", sans-serif';
        const pillText = s.tiempo.toUpperCase();
        const pillW = ctx.measureText(pillText).width + 32;
        roundRect(ctx, cardX + cardW - pillW - 28, cardY + 20, pillW, 34, 17);
        ctx.fillStyle = isLast ? '#EFE2C5' : '#F3EFEA';
        ctx.fill();
        ctx.fillStyle = '#7A5F2B';
        ctx.textAlign = 'center';
        ctx.fillText(pillText, cardX + cardW - pillW / 2 - 28, cardY + 42);

        // Subtítulo clave (pena / poder / presencia)
        ctx.textAlign = 'left';
        ctx.fillStyle = '#7A5F2B';
        ctx.font = '700 17px "Inter", sans-serif';
        ctx.fillText(`✦  ${s.libraDe}`, cardX + 34, cardY + 86);

        // Explicación sencilla
        ctx.fillStyle = '#1F1F23';
        ctx.font = '400 21px "Lora", Georgia, serif';
        const lines1 = wrapLines(ctx, s.queSignifica, cardW - 68);
        let ty = cardY + 122;
        for (const l of lines1) {
          ctx.fillText(l, cardX + 34, ty);
          ty += 31;
        }

        // Clave pastoral inferior
        ctx.fillStyle = '#52525A';
        ctx.font = 'italic 400 19px "Lora", Georgia, serif';
        const lines2 = wrapLines(ctx, s.clave, cardW - 68);
        let cy = ty + 8;
        for (const l of lines2) {
          if (cy > cardY + cardH - 16) break;
          ctx.fillText(l, cardX + 34, cy);
          cy += 27;
        }

        cardY += cardH + cardGap;
      }

      // Franja de cierre con Romanos 8:30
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
      ctx.fillText('ROMANOS 8:30 · LA CADENA INQUEBRANTABLE DE LA GRACIA', W / 2, bannerY + 34);

      ctx.fillStyle = '#161618';
      ctx.font = 'italic 600 24px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('«A los que justificó, a éstos también glorificó» — en pasado, porque en Cristo ya está sellado.', W / 2, bannerY + 69);

      // Pie de página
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
      a.download = 'codice-biblico-3-tiempos-salvacion.png';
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
      console.error('Error generando infografía de salvación:', err);
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  }

  if (salvationPngBtn) {
    salvationPngBtn.addEventListener('click', () => descargarInfografiaSalvacionPng(salvationPngBtn));
  }

  // Inicializar vista
  renderFilters();
  renderCards();

  // Si llega con un #hash (ej. desde WhatsApp), desplazar suavemente y resaltar la ficha
  const hashId = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : '';
  if (hashId) {
    const targetCard = document.getElementById(hashId);
    if (targetCard) {
      setTimeout(() => {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetCard.classList.add('is-highlighted');
        setTimeout(() => targetCard.classList.remove('is-highlighted'), 2600);
      }, 180);
    }
  }
});
