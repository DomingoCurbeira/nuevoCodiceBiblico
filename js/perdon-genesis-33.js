/**
 * Códice Bíblico — Infografía «Perdón, Confianza y Cercanía» (Génesis 33)
 * - 3 niveles escalonados (Perdón · Confianza · Cercanía)
 * - Bloque de contraste compacto (Culpa religiosa vs. Sabiduría bíblica)
 * - Recuadro de cierre «A la Luz de la Gracia» + enlace al estudio completo
 * - Compartir por WhatsApp + Descarga en imagen PNG HD (1080×1350)
 */

(function () {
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

  const ICON_CLOUD = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
    </svg>`;

  const ICON_SUN = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2"></path><path d="M12 20v2"></path>
      <path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>
      <path d="M2 12h2"></path><path d="M20 12h2"></path>
      <path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>
    </svg>`;

  const ICON_SPARK = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"></path>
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

  let dataCache = null;

  async function loadData() {
    if (dataCache) return dataCache;
    const res = await fetch('data/perdon-genesis-33.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    dataCache = await res.json();
    return dataCache;
  }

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

  function buildWaUrl(d) {
    const nivelesTxt = d.niveles
      .map((n, i) => `${['1️⃣', '2️⃣', '3️⃣'][i] || '✦'} *${n.titulo}* _(${n.motor})_\n${n.texto}`)
      .join('\n\n');
    const text = [
      `✦ *${d.titulo}* (${d.referencia}) — Códice Bíblico`,
      `_${d.subtitulo}_`,
      ``,
      nivelesTxt,
      ``,
      `☁️ *${d.contraste.culpa.subetiqueta}:* ${d.contraste.culpa.texto}`,
      `☀️ *${d.contraste.biblia.subetiqueta}:* ${d.contraste.biblia.texto}`,
      ``,
      `🔑 *${d.cierreGracia.resaltado}*`,
      d.cierreGracia.texto,
      ``,
      `Ver infografía y estudio completo en:`,
      `${PAGE_PUBLIC_URL}#perdon-confianza-cercania`
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  async function descargarPng(d, btn) {
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span>Generando...</span>';
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const W = 1080;
      const H = 1350;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#FCFBF8');
      bg.addColorStop(1, '#F5F0E6');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      roundRect(ctx, 34, 34, W - 68, H - 68, 18);
      ctx.stroke();

      ctx.fillStyle = '#9A7B3E';
      ctx.fillRect(34, 34, W - 68, 8);

      const sello = await loadImage('assets/sello.png');
      if (sello) ctx.drawImage(sello, 74, 66, 52, 52);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#161618';
      ctx.font = '700 24px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('CÓDICE BÍBLICO', sello ? 138 : 74, 88);

      ctx.fillStyle = '#9A7B3E';
      ctx.font = '700 12.5px "Inter", sans-serif';
      ctx.fillText(d.etiqueta.toUpperCase(), sello ? 138 : 74, 110);

      ctx.font = '700 17px "Cormorant Garamond", Georgia, serif';
      const refW = ctx.measureText(d.referencia).width + 34;
      roundRect(ctx, W - 74 - refW, 70, refW, 38, 19);
      ctx.fillStyle = '#F7F2E7';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#7A5F2B';
      ctx.textAlign = 'center';
      ctx.fillText(d.referencia, W - 74 - refW / 2, 94);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#161618';
      ctx.font = '700 48px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(d.titulo, W / 2, 182);

      ctx.fillStyle = '#52525A';
      ctx.font = 'italic 400 21px "Lora", Georgia, serif';
      ctx.fillText(d.subtitulo, W / 2, 218);

      // 3 niveles en tarjetas diferenciadas (3 columnas)
      const padX = 74;
      const fullW = W - padX * 2;
      const gap = 18;
      const cardW = (fullW - gap * 2) / 3;
      const cardY = 250;
      const cardH = 392;

      d.niveles.forEach((n, idx) => {
        const cx = padX + idx * (cardW + gap);
        const stepOffset = idx * 8;
        const cy = cardY + stepOffset;
        const ch = cardH - stepOffset;

        roundRect(ctx, cx, cy, cardW, ch, 14);
        ctx.fillStyle = idx === 0 ? '#FCF8EF' : idx === 1 ? '#FAF6EC' : '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = idx === 0 ? '#C9AE74' : '#DECBA4';
        ctx.lineWidth = idx === 0 ? 2 : 1.5;
        ctx.stroke();

        // Top bronze accent bar
        roundRect(ctx, cx + 1, cy + 1, cardW - 2, 5, 3);
        ctx.fillStyle = idx === 0 ? '#9A7B3E' : idx === 1 ? '#B59659' : '#DECBA4';
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#9A7B3E';
        ctx.font = '700 18px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(n.numero, cx + 22, cy + 38);

        ctx.fillStyle = '#161618';
        ctx.font = '700 30px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(n.titulo, cx + 22, cy + 74);

        // Pill del motor
        ctx.font = '700 12.5px "Inter", sans-serif';
        const pillText = n.motor;
        const pw = Math.min(cardW - 44, ctx.measureText(pillText).width + 24);
        roundRect(ctx, cx + 22, cy + 88, pw, 28, 14);
        ctx.fillStyle = '#F7F2E7';
        ctx.fill();
        ctx.strokeStyle = '#DECBA4';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#7A5F2B';
        ctx.fillText(pillText, cx + 34, cy + 107);

        ctx.fillStyle = '#2B2B30';
        ctx.font = '400 17.5px "Lora", Georgia, serif';
        const lines = wrapLines(ctx, n.texto, cardW - 44);
        let ty = cy + 146;
        for (const l of lines) {
          if (ty > cy + ch - 18) break;
          ctx.fillText(l, cx + 22, ty);
          ty += 25;
        }
      });

      // Bloque de contraste rápido (2 columnas)
      const contrastY = cardY + cardH + 24;
      const contrastH = 290;
      const halfW = (fullW - 20) / 2;

      // Izquierda: Culpa religiosa (neutro piedra)
      roundRect(ctx, padX, contrastY, halfW, contrastH, 14);
      ctx.fillStyle = '#F3EFEA';
      ctx.fill();
      ctx.strokeStyle = '#E0DAD0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#6D6D74';
      ctx.font = '700 12.5px "Inter", sans-serif';
      ctx.fillText(`☁️  ${d.contraste.culpa.etiqueta.toUpperCase()}`, padX + 24, contrastY + 36);

      ctx.fillStyle = '#3F3F46';
      ctx.font = 'italic 400 20px "Lora", Georgia, serif';
      const culpaLines = wrapLines(ctx, d.contraste.culpa.texto, halfW - 48);
      let cly = contrastY + 78;
      for (const l of culpaLines) {
        ctx.fillText(l, padX + 24, cly);
        cly += 30;
      }

      // Derecha: Sabiduría bíblica (cálido bronce)
      const rx = padX + halfW + 20;
      roundRect(ctx, rx, contrastY, halfW, contrastH, 14);
      const warmG = ctx.createLinearGradient(rx, contrastY, rx, contrastY + contrastH);
      warmG.addColorStop(0, '#FCF8EF');
      warmG.addColorStop(1, '#F6EEDF');
      ctx.fillStyle = warmG;
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 12.5px "Inter", sans-serif';
      ctx.fillText(`☀️  ${d.contraste.biblia.etiqueta.toUpperCase()}`, rx + 24, contrastY + 36);

      ctx.fillStyle = '#1F1F23';
      ctx.font = '400 18.5px "Lora", Georgia, serif';
      const bibLines = wrapLines(ctx, d.contraste.biblia.texto, halfW - 48);
      let bly = contrastY + 72;
      for (const l of bibLines) {
        if (bly > contrastY + contrastH - 16) break;
        ctx.fillText(l, rx + 24, bly);
        bly += 26;
      }

      // Recuadro de cierre A la Luz de la Gracia
      const keyY = contrastY + contrastH + 22;
      const keyH = H - keyY - 110;
      roundRect(ctx, padX, keyY, fullW, keyH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      roundRect(ctx, padX, keyY, 8, keyH, 4);
      ctx.fillStyle = '#9A7B3E';
      ctx.fill();

      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 13.5px "Inter", sans-serif';
      ctx.fillText('✦  A LA LUZ DE LA GRACIA', padX + 28, keyY + 36);

      const closeFull = `${d.cierreGracia.resaltado} ${d.cierreGracia.texto}`;
      ctx.fillStyle = '#161618';
      ctx.font = '400 19.5px "Lora", Georgia, serif';
      const kLines = wrapLines(ctx, closeFull, fullW - 56);
      let ky = keyY + 72;
      for (let i = 0; i < kLines.length; i++) {
        if (ky > keyY + keyH - 14) break;
        ctx.font = i === 0 ? '600 19.5px "Lora", Georgia, serif' : '400 19.5px "Lora", Georgia, serif';
        ctx.fillText(kLines[i], padX + 28, ky);
        ky += 28;
      }

      // Footer
      ctx.strokeStyle = '#E6E1D8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(74, H - 88);
      ctx.lineTo(W - 74, H - 88);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '600 18px "Inter", sans-serif';
      ctx.fillText('codicebiblico.netlify.app', 74, H - 52);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#76767E';
      ctx.font = 'italic 600 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Soli Deo Gloria · A la Luz de la Gracia', W - 74, H - 52);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'codice-biblico-perdon-confianza-cercania.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      btn.innerHTML = '<span>✓ Guardada</span>';
      setTimeout(() => {
        btn.innerHTML = orig;
        btn.disabled = false;
      }, 1800);
    } catch (err) {
      console.error('Error generando PNG Génesis 33:', err);
      btn.innerHTML = orig;
      btn.disabled = false;
    }
  }

  function renderPanel(container, d) {
    const nivelesHtml = d.niveles
      .map(
        (n, idx) => `
        <article class="p33-level-card p33-level-card--step-${idx + 1}">
          <div class="p33-level-top">
            <span class="p33-level-num">${escapeHtml(n.numero)}</span>
            <span class="p33-level-motor">${escapeHtml(n.motor)}</span>
          </div>
          <h3 class="p33-level-title">${escapeHtml(n.titulo)}</h3>
          <p class="p33-level-text">${escapeHtml(n.texto)}</p>
        </article>`
      )
      .join('');

    const studyHref = urlEstudio(d.estudioRelacionado.id);

    container.innerHTML = `
      <header class="salvation-triptych-header">
        <div>
          <div class="gal5-header-badges">
            <span class="eyebrow" style="margin-bottom: 0;">${escapeHtml(d.etiqueta)}</span>
            <span class="grace-ref-badge">${escapeHtml(d.referencia)}</span>
          </div>
          <h2>${escapeHtml(d.titulo)}</h2>
          <p class="p33-subtitle">${escapeHtml(d.subtitulo)}</p>
          <p class="salvation-triptych-lead">${escapeHtml(d.bajada)}</p>
        </div>
        <div class="salvation-triptych-actions">
          <button type="button" class="grace-action-btn grace-action-btn--image" id="btn-p33-download-png" title="Descargar esta infografía en PNG HD">
            ${ICON_DOWNLOAD}
            <span>Guardar infografía</span>
          </button>
          <a href="${buildWaUrl(d)}" target="_blank" rel="noopener noreferrer" class="grace-action-btn grace-action-btn--wa" title="Compartir esta infografía por WhatsApp">
            ${ICON_WHATSAPP}
            <span>WhatsApp</span>
          </a>
        </div>
      </header>

      <div class="gal5-body">
        <div class="p33-levels-grid" role="list" aria-label="Tres niveles: Perdón, Confianza y Cercanía">
          ${nivelesHtml}
        </div>

        <div class="p33-contrast-grid" role="group" aria-label="Contraste entre culpa religiosa y sabiduría bíblica">
          <section class="p33-contrast-box p33-contrast-box--guilt">
            <div class="p33-contrast-label">${ICON_CLOUD} <span>${escapeHtml(d.contraste.culpa.etiqueta)}</span></div>
            <p class="p33-contrast-quote">${escapeHtml(d.contraste.culpa.texto)}</p>
          </section>

          <section class="p33-contrast-box p33-contrast-box--wisdom">
            <div class="p33-contrast-label">${ICON_SUN} <span>${escapeHtml(d.contraste.biblia.etiqueta)}</span></div>
            <p>${escapeHtml(d.contraste.biblia.texto)}</p>
          </section>
        </div>

        <aside class="gal5-grace-box" aria-label="Cierre a la luz de la gracia">
          <div class="gal5-grace-label">${ICON_SPARK} <span>${escapeHtml(d.cierreGracia.etiqueta)}</span></div>
          <p><strong>${escapeHtml(d.cierreGracia.resaltado)}</strong> ${escapeHtml(d.cierreGracia.texto)}</p>
        </aside>
      </div>

      <footer class="salvation-triptych-footer">
        <span class="salvation-anchor-verse">
          <strong>${escapeHtml(d.estudioRelacionado.titulo)}</strong> · Génesis 33:1–17; 35:29
        </span>
        <a href="${studyHref}" class="p33-study-cta">
          ${ICON_BOOK}
          <span>Profundizar en el estudio completo →</span>
        </a>
      </footer>`;

    const dlBtn = document.getElementById('btn-p33-download-png');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => descargarPng(d, dlBtn));
    }
  }

  window.PerdonGenesis33Panel = {
    async render(container) {
      if (!container) return;
      try {
        const data = await loadData();
        renderPanel(container, data);
      } catch (err) {
        console.error('Error cargando Perdón, Confianza y Cercanía:', err);
        container.innerHTML = `<div class="grace-empty-state"><p>No se pudo cargar esta infografía en este momento.</p></div>`;
      }
    }
  };
})();
