/**
 * Códice Bíblico — Miniserie «Gálatas 5:19–23» dentro de A la Luz de la Gracia
 * - Infografía Madre (Mapa General): Fruto del Espíritu vs. Obras de la Carne (9 contrastes apilados)
 * - Fichas Individuales (escalables por slug en data/galatas-5.json, iniciando con Paciencia vs. Iras)
 * - Navegación bidireccional limpia + enlaces profundos (#galatas-5 y #galatas-5/<slug>)
 * - Compartir por WhatsApp + Descarga en imagen PNG HD (1080×1350 / 1080×1600)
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

  const ICON_SUN = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2"></path><path d="M12 20v2"></path>
      <path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>
      <path d="M2 12h2"></path><path d="M20 12h2"></path>
      <path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>
    </svg>`;

  const ICON_CLOUD = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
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
  let fichasPorSlug = new Map();
  let currentSlug = null; // null = Mapa General; string = Ficha Individual

  async function loadData() {
    if (dataCache) return dataCache;
    const res = await fetch('data/galatas-5.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    dataCache = await res.json();
    fichasPorSlug = new Map((dataCache.fichas || []).map((f) => [f.slug, f]));
    return dataCache;
  }

  // Utilidades Canvas PNG HD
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

  function buildMapaWaUrl(mapa) {
    const filas = mapa.contrastes
      .map((c) => `✦ *${c.fruto}* (_${c.frutoGriego}_) vs. *${c.obraCarne}* — ${c.claveRapida}`)
      .join('\n');
    const text = [
      `✦ *${mapa.titulo}* (${mapa.referencia}) — Códice Bíblico`,
      ``,
      filas,
      ``,
      `🔑 *${mapa.cierreGracia.resaltado}*`,
      mapa.cierreGracia.texto,
      ``,
      `Explora el Mapa General y sus fichas en:`,
      `${PAGE_PUBLIC_URL}#galatas-5`
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  function buildFichaWaUrl(ficha) {
    const frutoTexto = ficha.fruto.puntos.map((p) => `• *${p.etiqueta}:* ${p.texto}`).join('\n');
    const carneTexto = ficha.carne.puntos.map((p) => `• *${p.etiqueta}:* ${p.texto}`).join('\n');
    const text = [
      `✦ *${ficha.titulo}* (${ficha.referencia}) — Códice Bíblico`,
      `_${ficha.subtitulo}_`,
      ``,
      `📜 *${ficha.datoGriego.etiqueta}:*`,
      ficha.datoGriego.texto,
      ``,
      `☀️ *${ficha.fruto.etiqueta} — ${ficha.fruto.titulo} (${ficha.fruto.terminoGriego}):*`,
      frutoTexto,
      ``,
      `☁️ *${ficha.carne.etiqueta} — ${ficha.carne.titulo} (${ficha.carne.terminoGriego}):*`,
      carneTexto,
      ``,
      `🔑 *${ficha.cierreGracia.resaltado}*`,
      ficha.cierreGracia.texto,
      ``,
      `Ver ficha visual completa en:`,
      `${PAGE_PUBLIC_URL}#galatas-5/${encodeURIComponent(ficha.slug)}`
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  async function descargarMapaPng(mapa, btn) {
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span>Generando...</span>';
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const W = 1080;
      const H = 1620;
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
      roundRect(ctx, 32, 32, W - 64, H - 64, 18);
      ctx.stroke();

      ctx.fillStyle = '#9A7B3E';
      ctx.fillRect(32, 32, W - 64, 8);

      const sello = await loadImage('assets/sello.png');
      if (sello) ctx.drawImage(sello, 68, 62, 50, 50);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#161618';
      ctx.font = '700 24px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('CÓDICE BÍBLICO', sello ? 132 : 68, 84);

      ctx.fillStyle = '#9A7B3E';
      ctx.font = '700 12px "Inter", sans-serif';
      ctx.fillText(mapa.etiqueta.toUpperCase(), sello ? 132 : 68, 104);

      ctx.font = '700 18px "Cormorant Garamond", Georgia, serif';
      const refW = ctx.measureText(mapa.referencia).width + 34;
      roundRect(ctx, W - 68 - refW, 66, refW, 38, 19);
      ctx.fillStyle = '#F7F2E7';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#7A5F2B';
      ctx.textAlign = 'center';
      ctx.fillText(mapa.referencia, W - 68 - refW / 2, 91);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#161618';
      ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(mapa.titulo, W / 2, 168);

      ctx.fillStyle = '#52525A';
      ctx.font = 'italic 400 18.5px "Lora", Georgia, serif';
      const leadLines = wrapLines(ctx, mapa.bajada, W - 150);
      let y = 204;
      for (const l of leadLines) {
        ctx.fillText(l, W / 2, y);
        y += 26;
      }

      // 9 filas comparativas limpias
      y += 14;
      const rowX = 68;
      const rowW = W - 136;
      const rowH = 104;
      const gap = 12;
      const splitX = rowX + 350;

      for (const c of mapa.contrastes) {
        roundRect(ctx, rowX, y, rowW, rowH, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = c.badge ? '#C9AE74' : '#E6E1D8';
        ctx.lineWidth = c.badge ? 2 : 1.25;
        ctx.stroke();

        // Mitad izquierda cálida (Fruto)
        roundRect(ctx, rowX + 6, y + 6, 336, 54, 8);
        ctx.fillStyle = '#FAF4E7';
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#9A7B3E';
        ctx.font = '700 15px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(c.numero, rowX + 18, y + 38);

        ctx.fillStyle = '#161618';
        ctx.font = '700 24px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(c.fruto, rowX + 46, y + 38);

        const fw = ctx.measureText(c.fruto).width;
        ctx.fillStyle = '#7A5F2B';
        ctx.font = 'italic 600 17px "Lora", Georgia, serif';
        ctx.fillText(`(${c.frutoGriego})`, rowX + 54 + fw, y + 38);

        // Mitad derecha neutra (Obras de la carne)
        roundRect(ctx, splitX, y + 6, rowW - 356, 54, 8);
        ctx.fillStyle = '#F3EFEA';
        ctx.fill();

        ctx.fillStyle = '#6D6D74';
        ctx.font = '700 11px "Inter", sans-serif';
        ctx.fillText('OBRA DE LA CARNE', splitX + 16, y + 25);

        ctx.fillStyle = '#3F3F46';
        ctx.font = '600 17.5px "Lora", Georgia, serif';
        let obraTxt = c.obraGriego ? `${c.obraCarne} (${c.obraGriego})` : c.obraCarne;
        const maxObraW = rowW - 384;
        if (ctx.measureText(obraTxt).width > maxObraW) {
          ctx.font = '600 15px "Lora", Georgia, serif';
          if (ctx.measureText(obraTxt).width > maxObraW) {
            obraTxt = c.obraCarne;
          }
        }
        ctx.fillText(obraTxt, splitX + 16, y + 48);

        // Clave rápida inferior
        ctx.fillStyle = '#4A4A50';
        ctx.font = 'italic 400 15.5px "Lora", Georgia, serif';
        ctx.fillText(`✦  ${c.claveRapida}`, rowX + 18, y + 86);

        y += rowH + gap;
      }

      // Recuadro de cierre A la Luz de la Gracia
      const closeY = y + 8;
      const closeH = H - closeY - 104;
      roundRect(ctx, rowX, closeY, rowW, closeH, 14);
      ctx.fillStyle = '#FCF8EF';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      roundRect(ctx, rowX, closeY, 8, closeH, 4);
      ctx.fillStyle = '#9A7B3E';
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 14px "Inter", sans-serif';
      ctx.fillText('✦  A LA LUZ DE LA GRACIA', rowX + 28, closeY + 36);

      ctx.fillStyle = '#161618';
      ctx.font = '600 19px "Lora", Georgia, serif';
      const fullClose = `${mapa.cierreGracia.resaltado} ${mapa.cierreGracia.texto}`;
      const cLines = wrapLines(ctx, fullClose, rowW - 56);
      let cy = closeY + 68;
      for (let i = 0; i < cLines.length; i++) {
        if (cy > closeY + closeH - 14) break;
        ctx.font = i === 0 ? '600 18.5px "Lora", Georgia, serif' : '400 18.5px "Lora", Georgia, serif';
        ctx.fillText(cLines[i], rowX + 28, cy);
        cy += 27;
      }

      // Footer
      ctx.strokeStyle = '#E6E1D8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(68, H - 82);
      ctx.lineTo(W - 68, H - 82);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '600 17px "Inter", sans-serif';
      ctx.fillText('codicebiblico.netlify.app', 68, H - 50);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#76767E';
      ctx.font = 'italic 600 20px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Soli Deo Gloria · A la Luz de la Gracia', W - 68, H - 50);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'codice-biblico-galatas-5-mapa-general.png';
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
      console.error('Error generando PNG Mapa Gálatas 5:', err);
      btn.innerHTML = orig;
      btn.disabled = false;
    }
  }

  async function descargarFichaIndividualPng(ficha, btn) {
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
      ctx.font = '700 25px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('CÓDICE BÍBLICO', sello ? 140 : 74, 88);

      ctx.fillStyle = '#9A7B3E';
      ctx.font = '700 13px "Inter", sans-serif';
      ctx.fillText(ficha.etiqueta.toUpperCase(), sello ? 140 : 74, 110);

      ctx.font = '700 19px "Cormorant Garamond", Georgia, serif';
      const refW = ctx.measureText(ficha.referencia).width + 36;
      roundRect(ctx, W - 74 - refW, 70, refW, 40, 20);
      ctx.fillStyle = '#F7F2E7';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#7A5F2B';
      ctx.textAlign = 'center';
      ctx.fillText(ficha.referencia, W - 74 - refW / 2, 96);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#161618';
      let titleSize = 50;
      ctx.font = `700 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
      while (ctx.measureText(ficha.titulo).width > W - 150 && titleSize > 34) {
        titleSize -= 2;
        ctx.font = `700 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
      }
      ctx.fillText(ficha.titulo, W / 2, 184);

      ctx.fillStyle = '#52525A';
      ctx.font = 'italic 400 21px "Lora", Georgia, serif';
      const subLines = wrapLines(ctx, ficha.subtitulo, W - 150);
      let subY = 220;
      for (const sl of subLines.slice(0, 2)) {
        ctx.fillText(sl, W / 2, subY);
        subY += 27;
      }

      // Bloque dato griego (altura dinámica para 2 o 3 líneas sin recorte)
      const gx = 74;
      const gw = W - 148;
      const gy = subY + 6;
      ctx.font = '400 19px "Lora", Georgia, serif';
      const gLines = wrapLines(ctx, ficha.datoGriego.texto, gw - 52);
      const gh = Math.max(104, 58 + gLines.length * 26);
      roundRect(ctx, gx, gy, gw, gh, 12);
      ctx.fillStyle = '#F7F2E7';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 13px "Inter", sans-serif';
      ctx.fillText(`✦  ${ficha.datoGriego.etiqueta.toUpperCase()}`, gx + 26, gy + 32);

      ctx.fillStyle = '#161618';
      ctx.font = '400 19px "Lora", Georgia, serif';
      let gty = gy + 62;
      for (const l of gLines) {
        ctx.fillText(l, gx + 26, gty);
        gty += 26;
      }

      // Dos columnas comparativas (Fruto izq cálido | Carne der neutro)
      const colY = gy + gh + 20;
      const colGap = 24;
      const colW = (gw - colGap) / 2;
      const closeReserve = 246;
      const colH = Math.min(545, H - colY - closeReserve - 110);

      // Columna Fruto del Espíritu (izquierda)
      roundRect(ctx, gx, colY, colW, colH, 14);
      const warmG = ctx.createLinearGradient(gx, colY, gx, colY + colH);
      warmG.addColorStop(0, '#FCF8EF');
      warmG.addColorStop(1, '#F6EEDF');
      ctx.fillStyle = warmG;
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 13px "Inter", sans-serif';
      ctx.fillText(`☀️  ${ficha.fruto.etiqueta.toUpperCase()}`, gx + 26, colY + 36);

      ctx.fillStyle = '#161618';
      ctx.font = '700 31px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(ficha.fruto.titulo, gx + 26, colY + 72);

      ctx.fillStyle = '#7A5F2B';
      ctx.font = 'italic 600 18.5px "Lora", Georgia, serif';
      ctx.fillText(`(${ficha.fruto.terminoGriego})`, gx + 26, colY + 99);

      let fy = colY + 134;
      const fruitPtGap = ficha.fruto.puntos.length >= 4 ? 10 : 16;
      const fruitLineH = ficha.fruto.puntos.length >= 4 ? 23.5 : 25;
      for (const p of ficha.fruto.puntos) {
        if (fy > colY + colH - 36) break;
        ctx.fillStyle = '#7A5F2B';
        ctx.font = '700 12.5px "Inter", sans-serif';
        ctx.fillText(p.etiqueta.toUpperCase(), gx + 26, fy);
        fy += 22;
        ctx.fillStyle = '#1F1F23';
        ctx.font = '400 18px "Lora", Georgia, serif';
        const lines = wrapLines(ctx, p.texto, colW - 52);
        for (const l of lines) {
          if (fy > colY + colH - 14) break;
          ctx.fillText(l, gx + 26, fy);
          fy += fruitLineH;
        }
        fy += fruitPtGap;
      }

      // Columna Obra de la carne (derecha)
      const rx = gx + colW + colGap;
      roundRect(ctx, rx, colY, colW, colH, 14);
      ctx.fillStyle = '#F3EFEA';
      ctx.fill();
      ctx.strokeStyle = '#E0DAD0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#6D6D74';
      ctx.font = '700 13px "Inter", sans-serif';
      ctx.fillText(`☁️  ${ficha.carne.etiqueta.toUpperCase()}`, rx + 26, colY + 36);

      ctx.fillStyle = '#2B2B30';
      const carneTitleFont = ficha.carne.titulo.length > 26 ? '700 25px "Cormorant Garamond", Georgia, serif' : '700 31px "Cormorant Garamond", Georgia, serif';
      ctx.font = carneTitleFont;
      const carneTitleLines = wrapLines(ctx, ficha.carne.titulo, colW - 52);
      let cHeadY = colY + 70;
      for (const cl of carneTitleLines.slice(0, 2)) {
        ctx.fillText(cl, rx + 26, cHeadY);
        cHeadY += ficha.carne.titulo.length > 26 ? 28 : 34;
      }

      ctx.fillStyle = '#6D6D74';
      ctx.font = 'italic 600 17.5px "Lora", Georgia, serif';
      const carneGreekLines = wrapLines(ctx, `(${ficha.carne.terminoGriego})`, colW - 52);
      for (const cgl of carneGreekLines.slice(0, 2)) {
        ctx.fillText(cgl, rx + 26, cHeadY);
        cHeadY += 24;
      }

      let cy = Math.max(colY + 134, cHeadY + 14);
      for (const p of ficha.carne.puntos) {
        if (cy > colY + colH - 36) break;
        ctx.fillStyle = '#6D6D74';
        ctx.font = '700 12.5px "Inter", sans-serif';
        ctx.fillText(p.etiqueta.toUpperCase(), rx + 26, cy);
        cy += 22;
        ctx.fillStyle = '#44444A';
        ctx.font = '400 18.5px "Lora", Georgia, serif';
        const lines = wrapLines(ctx, p.texto, colW - 52);
        for (const l of lines) {
          if (cy > colY + colH - 14) break;
          ctx.fillText(l, rx + 26, cy);
          cy += 26;
        }
        cy += 18;
      }

      // Recuadro de cierre A la Luz de la Gracia
      const keyY = colY + colH + 20;
      const keyH = H - keyY - 108;
      roundRect(ctx, gx, keyY, gw, keyH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      roundRect(ctx, gx, keyY, 8, keyH, 4);
      ctx.fillStyle = '#9A7B3E';
      ctx.fill();

      ctx.fillStyle = '#7A5F2B';
      ctx.font = '700 14px "Inter", sans-serif';
      ctx.fillText('✦  A LA LUZ DE LA GRACIA', gx + 30, keyY + 38);

      ctx.fillStyle = '#161618';
      const closeFull = `${ficha.cierreGracia.resaltado} ${ficha.cierreGracia.texto}`;
      ctx.font = '400 20px "Lora", Georgia, serif';
      const kLines = wrapLines(ctx, closeFull, gw - 60);
      let ky = keyY + 74;
      for (let i = 0; i < kLines.length; i++) {
        if (ky > keyY + keyH - 14) break;
        ctx.font = i === 0 ? '600 20px "Lora", Georgia, serif' : '400 20px "Lora", Georgia, serif';
        ctx.fillText(kLines[i], gx + 30, ky);
        ky += 30;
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
      a.download = `codice-biblico-galatas-5-${ficha.slug}.png`;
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
      console.error('Error generando PNG Ficha Gálatas 5:', err);
      btn.innerHTML = orig;
      btn.disabled = false;
    }
  }

  function renderMapa(container, data) {
    const mapa = data.mapaGeneral;
    const rowsHtml = mapa.contrastes
      .map((c) => {
        const isInteractive = Boolean(c.detailSlug && fichasPorSlug.has(c.detailSlug));
        const tag = isInteractive ? 'a' : 'article';
        const interactiveAttrs = isInteractive
          ? `href="#galatas-5/${escapeHtml(c.detailSlug)}" class="gal5-row-card gal5-row-card--interactive" data-gal5-slug="${escapeHtml(c.detailSlug)}"`
          : `class="gal5-row-card"`;

        return `
          <${tag} ${interactiveAttrs}>
            <div class="gal5-row-columns">
              <div class="gal5-col gal5-col--spirit">
                <div class="gal5-col-top">
                  <span class="gal5-col-tag">${ICON_SUN} <span>Fruto del Espíritu</span></span>
                  <span class="gal5-row-num">${escapeHtml(c.numero)}</span>
                </div>
                <div class="gal5-term-line">
                  <strong class="gal5-term-title">${escapeHtml(c.fruto)}</strong>
                  <em class="gal5-term-greek">(${escapeHtml(c.frutoGriego)})</em>
                </div>
                ${c.badge ? `<span class="gal5-exact-badge">${escapeHtml(c.badge)}</span>` : ''}
              </div>

              <div class="gal5-col gal5-col--flesh">
                <div class="gal5-col-top">
                  <span class="gal5-col-tag">${ICON_CLOUD} <span>Obras de la carne</span></span>
                </div>
                <div class="gal5-term-line">
                  <strong class="gal5-term-title">${escapeHtml(c.obraCarne)}</strong>
                  ${c.obraGriego ? `<em class="gal5-term-greek">(${escapeHtml(c.obraGriego)})</em>` : ''}
                </div>
              </div>
            </div>

            <div class="gal5-row-key">
              <p><span class="gal5-key-dot" aria-hidden="true">✦</span> ${escapeHtml(c.claveRapida)}</p>
              ${isInteractive ? `<span class="gal5-detail-cta">Ver ficha →</span>` : ''}
            </div>
          </${tag}>`;
      })
      .join('');

    const relatedHtml = mapa.estudioRelacionado
      ? `<a href="${urlEstudio(mapa.estudioRelacionado.id)}" class="grace-related-link">
           ${ICON_BOOK}
           <span>Profundizar en el estudio: <strong>${escapeHtml(mapa.estudioRelacionado.titulo)}</strong> →</span>
         </a>`
      : '';

    const firstFicha = Array.isArray(data.fichas) && data.fichas.length ? data.fichas[0] : null;
    const footerCtaHtml = firstFicha
      ? `<a href="#galatas-5/${escapeHtml(firstFicha.slug)}" class="salvation-jump-link" data-gal5-slug="${escapeHtml(firstFicha.slug)}">Abrir Ficha #1: ${escapeHtml(firstFicha.titulo)} →</a>`
      : '';

    container.innerHTML = `
      <header class="salvation-triptych-header">
        <div>
          <div class="gal5-header-badges">
            <span class="eyebrow" style="margin-bottom: 0;">${escapeHtml(mapa.etiqueta)}</span>
            <span class="grace-ref-badge">${escapeHtml(mapa.referencia)}</span>
          </div>
          <h2>${escapeHtml(mapa.titulo)}</h2>
          <p class="salvation-triptych-lead">${escapeHtml(mapa.bajada)}</p>
        </div>
        <div class="salvation-triptych-actions">
          <button type="button" class="grace-action-btn grace-action-btn--image" id="btn-gal5-download-map" title="Descargar Mapa General en PNG HD">
            ${ICON_DOWNLOAD}
            <span>Guardar mapa</span>
          </button>
          <a href="${buildMapaWaUrl(mapa)}" target="_blank" rel="noopener noreferrer" class="grace-action-btn grace-action-btn--wa" title="Compartir Mapa General por WhatsApp">
            ${ICON_WHATSAPP}
            <span>WhatsApp</span>
          </a>
        </div>
      </header>

      <div class="gal5-body">
        <div class="gal5-rows-stack" role="list" aria-label="9 contrastes entre el fruto del Espíritu y las obras de la carne">
          ${rowsHtml}
        </div>

        <aside class="gal5-grace-box" aria-label="Cierre a la luz de la gracia">
          <div class="gal5-grace-label">${ICON_SPARK} <span>${escapeHtml(mapa.cierreGracia.etiqueta)}</span></div>
          <p><strong>${escapeHtml(mapa.cierreGracia.resaltado)}</strong> ${escapeHtml(mapa.cierreGracia.texto)}</p>
        </aside>
      </div>

      <footer class="salvation-triptych-footer">
        <div>${relatedHtml}</div>
        ${footerCtaHtml}
      </footer>`;

    container.querySelectorAll('[data-gal5-slug]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const slug = el.getAttribute('data-gal5-slug');
        if (slug) openFicha(container, slug, true);
      });
    });

    const dlBtn = document.getElementById('btn-gal5-download-map');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => descargarMapaPng(mapa, dlBtn));
    }
  }

  function formatGreekHighlight(texto, term) {
    const safe = escapeHtml(texto);
    if (!term) return safe;
    const safeTerm = escapeHtml(term);
    return safe.replace(safeTerm, `<strong class="gal5-greek-highlight">${safeTerm}</strong>`);
  }

  function renderFicha(container, ficha) {
    const frutoPuntosHtml = ficha.fruto.puntos
      .map(
        (p) => `
        <div class="gal5-detail-point">
          <span class="gal5-point-label">${escapeHtml(p.etiqueta)}</span>
          <p>${escapeHtml(p.texto)}</p>
        </div>`
      )
      .join('');

    const carnePuntosHtml = ficha.carne.puntos
      .map(
        (p) => `
        <div class="gal5-detail-point">
          <span class="gal5-point-label">${escapeHtml(p.etiqueta)}</span>
          <p>${escapeHtml(p.texto)}</p>
        </div>`
      )
      .join('');

    const relatedHtml = ficha.estudioRelacionado
      ? `<a href="${urlEstudio(ficha.estudioRelacionado.id)}" class="grace-related-link">
           ${ICON_BOOK}
           <span>Profundizar en el estudio: <strong>${escapeHtml(ficha.estudioRelacionado.titulo)}</strong> →</span>
         </a>`
      : '';

    const allFichas = (dataCache && Array.isArray(dataCache.fichas)) ? dataCache.fichas : [];
    const idx = allFichas.findIndex((item) => item.slug === ficha.slug);
    const prevFicha = idx > 0 ? allFichas[idx - 1] : null;
    const nextFicha = idx >= 0 && idx < allFichas.length - 1 ? allFichas[idx + 1] : null;

    const stepperHtml = allFichas.length > 1
      ? `<nav class="gal5-stepper" aria-label="Navegación entre fichas de Gálatas 5">
          ${prevFicha
            ? `<a href="#galatas-5/${escapeHtml(prevFicha.slug)}" class="gal5-step-btn" data-gal5-slug="${escapeHtml(prevFicha.slug)}">
                 <span class="gal5-step-dir">← Anterior</span>
                 <strong>${escapeHtml(prevFicha.titulo)}</strong>
               </a>`
            : `<button type="button" class="gal5-step-btn gal5-step-btn--map" id="btn-gal5-step-map-prev">
                 <span class="gal5-step-dir">← Serie completa</span>
                 <strong>Mapa General (9 contrastes)</strong>
               </button>`}
          ${nextFicha
            ? `<a href="#galatas-5/${escapeHtml(nextFicha.slug)}" class="gal5-step-btn gal5-step-btn--next" data-gal5-slug="${escapeHtml(nextFicha.slug)}">
                 <span class="gal5-step-dir">Siguiente →</span>
                 <strong>${escapeHtml(nextFicha.titulo)}</strong>
               </a>`
            : `<button type="button" class="gal5-step-btn gal5-step-btn--next gal5-step-btn--map" id="btn-gal5-step-map-next">
                 <span class="gal5-step-dir">Fin de la serie</span>
                 <strong>Volver al Mapa General →</strong>
               </button>`}
        </nav>`
      : '';

    container.innerHTML = `
      <div class="gal5-subnav">
        <button type="button" class="gal5-back-btn" id="btn-gal5-back-map">
          ← Volver al Mapa General de Gálatas 5
        </button>
        <a href="#galeria-fichas" class="gal5-gallery-link">Explorar todas las fichas de A la Luz de la Gracia ↓</a>
      </div>

      <header class="salvation-triptych-header">
        <div>
          <div class="gal5-header-badges">
            <span class="eyebrow" style="margin-bottom: 0;">${escapeHtml(ficha.etiqueta)}</span>
            <span class="grace-ref-badge">${escapeHtml(ficha.referencia)}</span>
          </div>
          <h2>${escapeHtml(ficha.titulo)}</h2>
          <p class="salvation-triptych-lead">${escapeHtml(ficha.subtitulo)}</p>
        </div>
        <div class="salvation-triptych-actions">
          <button type="button" class="grace-action-btn grace-action-btn--image" id="btn-gal5-download-ficha" title="Descargar esta ficha en PNG HD">
            ${ICON_DOWNLOAD}
            <span>Guardar imagen</span>
          </button>
          <a href="${buildFichaWaUrl(ficha)}" target="_blank" rel="noopener noreferrer" class="grace-action-btn grace-action-btn--wa" title="Compartir esta ficha por WhatsApp">
            ${ICON_WHATSAPP}
            <span>WhatsApp</span>
          </a>
        </div>
      </header>

      <div class="gal5-body">
        <div class="gal5-greek-callout">
          <span class="gal5-greek-callout-label">${ICON_BOOK} <span>${escapeHtml(ficha.datoGriego.etiqueta)}</span></span>
          <p>${formatGreekHighlight(ficha.datoGriego.texto, ficha.datoGriego.terminoDestacado)}</p>
        </div>

        <div class="gal5-detail-grid" role="group" aria-label="Comparativa entre fruto del Espíritu y obra de la carne">
          <section class="gal5-detail-col gal5-detail-col--spirit">
            <div class="gal5-detail-col-head">
              <span class="gal5-col-tag">${ICON_SUN} <span>${escapeHtml(ficha.fruto.etiqueta)}</span></span>
              <h3>${escapeHtml(ficha.fruto.titulo)} <em class="gal5-term-greek">(${escapeHtml(ficha.fruto.terminoGriego)})</em></h3>
            </div>
            <div class="gal5-detail-points">${frutoPuntosHtml}</div>
          </section>

          <section class="gal5-detail-col gal5-detail-col--flesh">
            <div class="gal5-detail-col-head">
              <span class="gal5-col-tag">${ICON_CLOUD} <span>${escapeHtml(ficha.carne.etiqueta)}</span></span>
              <h3>${escapeHtml(ficha.carne.titulo)} <em class="gal5-term-greek">(${escapeHtml(ficha.carne.terminoGriego)})</em></h3>
            </div>
            <div class="gal5-detail-points">${carnePuntosHtml}</div>
          </section>
        </div>

        <aside class="gal5-grace-box" aria-label="Cierre a la luz de la gracia">
          <div class="gal5-grace-label">${ICON_SPARK} <span>${escapeHtml(ficha.cierreGracia.etiqueta)}</span></div>
          <p><strong>${escapeHtml(ficha.cierreGracia.resaltado)}</strong> ${escapeHtml(ficha.cierreGracia.texto)}</p>
        </aside>

        ${stepperHtml}
      </div>

      <footer class="salvation-triptych-footer">
        <div>${relatedHtml}</div>
        <button type="button" class="salvation-jump-link" id="btn-gal5-back-map-bottom">← Volver al Mapa General</button>
      </footer>`;

    const backHandler = () => openMapa(container, true);
    document.getElementById('btn-gal5-back-map')?.addEventListener('click', backHandler);
    document.getElementById('btn-gal5-back-map-bottom')?.addEventListener('click', backHandler);
    document.getElementById('btn-gal5-step-map-prev')?.addEventListener('click', backHandler);
    document.getElementById('btn-gal5-step-map-next')?.addEventListener('click', backHandler);

    container.querySelectorAll('[data-gal5-slug]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const slug = el.getAttribute('data-gal5-slug');
        if (slug) openFicha(container, slug, true);
      });
    });

    const dlBtn = document.getElementById('btn-gal5-download-ficha');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => descargarFichaIndividualPng(ficha, dlBtn));
    }
  }

  function scrollToPanelTop(container) {
    const target = container.closest('.salvation-triptych-section') || container;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function openMapa(container, updateHash) {
    const data = await loadData();
    currentSlug = null;
    renderMapa(container, data);
    if (updateHash) {
      if (window.location.hash !== '#galatas-5') {
        history.pushState(null, '', '#galatas-5');
      }
      scrollToPanelTop(container);
    }
  }

  async function openFicha(container, slug, updateHash) {
    await loadData();
    const ficha = fichasPorSlug.get(slug);
    if (!ficha) {
      await openMapa(container, updateHash);
      return;
    }
    currentSlug = slug;
    renderFicha(container, ficha);
    if (updateHash) {
      const targetHash = `#galatas-5/${encodeURIComponent(slug)}`;
      if (window.location.hash !== targetHash) {
        history.pushState(null, '', targetHash);
      }
      scrollToPanelTop(container);
    }
  }

  window.Galatas5Panel = {
    async render(container, slug) {
      if (!container) return;
      try {
        if (slug) await openFicha(container, slug, false);
        else await openMapa(container, false);
      } catch (err) {
        console.error('Error cargando Miniserie Gálatas 5:', err);
        container.innerHTML = `<div class="grace-empty-state"><p>No se pudo cargar el mapa de Gálatas 5 en este momento.</p></div>`;
      }
    },
    getCurrentSlug: () => currentSlug
  };
})();
