/**
 * js/empieza-aqui.js
 * Renderiza la Guía de Lectura para nuevos creyentes (Primeros 5 Estudios,
 * Mapa Visual Interactivo de 5 Etapas y Brújula Pastoral) y genera gratis la
 * Tarjeta Infográfica de Invitación en PNG HD (1600x2260) para compartir.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const starterGridEl = document.getElementById('starter-five-grid');
  const starterBadgeEl = document.getElementById('starter-progress-badge');
  const stagesEl = document.getElementById('roadmap-stages-container');
  const compassEl = document.getElementById('compass-grid');

  const READ_STORAGE_KEY = 'codice_estudios_leidos';
  const GUIDE_PUBLIC_URL = 'https://codicebiblico.netlify.app/empieza-aqui.html';

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const esEntornoLocal =
    window.location.protocol === 'file:' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === 'localhost';

  const urlEstudio = (id) =>
    esEntornoLocal
      ? `estudio.html?id=${encodeURIComponent(id)}`
      : `estudios/${encodeURIComponent(id)}/`;

  const normalizar = (str) =>
    (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  function obtenerNumeroEpisodio(edicionStr) {
    const limpio = normalizar(edicionStr);
    if (/\b(introduccion|prologo)\b/.test(limpio)) return 0;
    if (/\b(conclusion|epilogo)\b/.test(limpio)) return 9998;
    const match = String(edicionStr || '').match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 999;
  }

  function obtenerLeidosSet() {
    try {
      const raw = localStorage.getItem(READ_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  const leidosSet = obtenerLeidosSet();

  const PRIMEROS_CINCO = [
    {
      paso: 'Paso 1 · La Biblia',
      pregunta: '¿Cómo leer la Biblia sin enredos?',
      id: 'sola-scriptura-5',
      resumen: 'Cinco reglas claras y prácticas para leer cualquier pasaje en su contexto sin torcer la Palabra de Dios.'
    },
    {
      paso: 'Paso 2 · Quién Es Dios',
      pregunta: '¿Cómo es el Dios de la Biblia?',
      id: 'dios-trino-1',
      resumen: 'Un recorrido claro y reverente para conocer al único Dios verdadero: Padre, Hijo y Espíritu Santo.'
    },
    {
      paso: 'Paso 3 · El Evangelio',
      pregunta: '¿Cómo me salva Dios realmente?',
      id: 'deuda',
      resumen: 'El corazón de las Buenas Nuevas: por qué eres salvo por el intercambio perfecto de Cristo, no por tus méritos.'
    },
    {
      paso: 'Paso 4 · La Comunidad',
      pregunta: '¿Por qué necesito una iglesia local?',
      id: 'eclesiologia-1',
      resumen: 'Descubre qué es realmente la Iglesia (Ekklēsía): el Cuerpo vivo de Cristo frente al aislamiento y al espectáculo.'
    },
    {
      paso: 'Paso 5 · Seguridad y Paz',
      pregunta: '¿Cómo sé que Su perdón es definitivo?',
      id: 'pactos-6',
      resumen: 'El Nuevo Pacto en la sangre de Cristo: un corazón transformado, perdón completo y un Fiador que jamás falla.'
    }
  ];

  const ETAPAS_MAPA = [
    {
      roman: 'Etapa I',
      titulo: 'El Cimiento: La Palabra y Quién Es Dios',
      subtitulo: 'Aprende a escuchar a Dios con claridad en Su Palabra y a conocer Su carácter fiel.',
      series: [
        {
          serie: 'Sola Scriptura: La Voz Escrita de Dios',
          etiqueta: 'Empieza aquí · Cómo leer y confiar en la Biblia'
        },
        {
          serie: 'Conociendo al Dios Trino',
          etiqueta: 'Padre, Hijo y Espíritu Santo en armonía'
        },
        {
          serie: 'Conoce el Corazón de tu Padre',
          etiqueta: 'Los 24 Nombres de Dios como torre fuerte'
        }
      ]
    },
    {
      roman: 'Etapa II',
      titulo: 'El Corazón del Evangelio: Cómo Nos Salva Dios',
      subtitulo: 'Descubre la gracia soberana que resucita al pecador y asegura tu salvación en Cristo.',
      series: [
        {
          serie: 'La Gracia Soberana',
          etiqueta: 'La iniciativa de Dios que nos busca primero'
        },
        {
          serie: 'Trilogía de la Salvación',
          etiqueta: 'Justificación, santificación y glorificación'
        }
      ]
    },
    {
      roman: 'Etapa III',
      titulo: 'El Hilo de Toda la Biblia: Todo Apunta a Cristo',
      subtitulo: 'Une los 66 libros del Antiguo y Nuevo Testamento en una sola historia de redención.',
      series: [
        {
          serie: 'Teología de los Pactos: El Hilo Dorado de la Redención',
          etiqueta: 'Del Edén y Abraham hasta el Nuevo Pacto'
        },
        {
          serie: 'Cristo en las Sombras',
          etiqueta: 'Cómo el Antiguo Testamento anuncia a Jesús'
        }
      ],
      recursosExtra: [
        { href: 'panorama.html', label: '🗺️ Apoyo: Panorama de los 66 Libros' },
        { href: 'genealogia.html', label: '🌿 Apoyo: Genealogía de Jesús' }
      ]
    },
    {
      roman: 'Etapa IV',
      titulo: 'Vida Cristiana e Iglesia: Caminar en la Práctica',
      subtitulo: 'Aprende a vivir con discernimiento, carácter transformado y amor en tu iglesia local.',
      series: [
        {
          serie: 'El Sermón del Monte',
          etiqueta: 'El carácter del discípulo según Jesús (Mt 5–7)'
        },
        {
          serie: 'La Anatomía de la Nueva Criatura',
          etiqueta: 'El fruto del Espíritu frente a las falsificaciones del ego'
        },
        {
          serie: 'Teología Reformada',
          etiqueta: 'Desmontando supersticiones y clichés religiosos'
        },
        {
          serie: 'La Armadura de Dios: Vestidos de Cristo Frente al Engaño',
          etiqueta: 'Guerra espiritual bíblica (Efesios 6) sin rituales mágicos'
        },
        {
          serie: 'La Iglesia del Dios Vivo: Cuerpo, Mesa y Misión',
          etiqueta: 'Comunión, Cena del Señor, liderazgo y misión'
        }
      ]
    },
    {
      roman: 'Etapa V',
      titulo: 'Ancla en el Fuego y la Eternidad',
      subtitulo: 'Consuelo profundo en medio del dolor y esperanza firme ante el regreso del Rey.',
      series: [
        {
          serie: 'Teología del Sufrimiento: Cuando Dios No Quita la Espina',
          etiqueta: 'Lamento, providencia y el Varón de dolores'
        },
        {
          serie: 'La Esperanza Bienaventurada: El Regreso del Rey y la Eternidad',
          etiqueta: 'El cielo, el regreso de Cristo y ¡Maranatha! sin sensacionalismo'
        }
      ]
    }
  ];

  const BRUJULA_ATAJOS = [
    {
      icono: '📖',
      titulo: '«No sé cómo empezar a leer la Biblia»',
      desc: 'Aprende 5 reglas sencillas para entender cualquier libro sin perderte ni sacar versículos de contexto.',
      enlaces: [
        { label: 'Leer «Cómo Leer la Biblia Sin Torcerla» →', href: urlEstudio('sola-scriptura-5') },
        { label: 'Explorar Panorama de los 66 Libros →', href: 'panorama.html' }
      ]
    },
    {
      icono: '🕊️',
      titulo: '«Estoy atravesando dolor, enfermedad o duelo»',
      desc: 'Consuelo bíblico sin clichés crueles: por qué sufren los hijos de Dios y cómo Cristo camina contigo en el fuego.',
      enlaces: [
        { label: 'Empezar «Teología del Sufrimiento» →', href: urlEstudio('sufrimiento-1') },
        { label: 'Leer «El Varón de Dolores» →', href: urlEstudio('sufrimiento-5') }
      ]
    },
    {
      icono: '⚖️',
      titulo: '«Siento culpa o dudo de mi salvación»',
      desc: 'Descansa en el veredicto definitivo de la cruz y en un Fiador perfecto que jamás falla.',
      enlaces: [
        { label: 'Leer «La Justificación: El Gran Intercambio» →', href: urlEstudio('deuda') },
        { label: 'Leer «El Nuevo Pacto en Su Sangre» →', href: urlEstudio('pactos-6') }
      ]
    },
    {
      icono: '🛡️',
      titulo: '«Vengo herido o confundido por falsas enseñanzas»',
      desc: 'Sana con la Escritura: liderazgo bíblico frente al caudillismo y libertad frente a la superstición religiosa.',
      enlaces: [
        { label: 'Leer «Liderazgo Bíblico vs. Caudillismo» →', href: urlEstudio('eclesiologia-3') },
        { label: 'Leer «Suficiencia de la Escritura» →', href: urlEstudio('sola-scriptura-2') }
      ]
    }
  ];

  // Cargar catálogo para títulos, portadas y progreso real
  let estudios = [];
  try {
    const res = await fetch('data/estudios.json');
    if (res.ok) estudios = await res.json();
  } catch (err) {
    console.error('Error cargando catálogo en Empieza Aquí:', err);
  }

  const porId = new Map(estudios.map((e) => [e.id, e]));
  const totalStudiesEl = document.getElementById('start-total-studies');
  if (totalStudiesEl && estudios.length > 0) {
    totalStudiesEl.textContent = String(estudios.length);
  }

  // 1. Renderizar «Tus Primeros 5 Estudios»
  if (starterGridEl) {
    let completadosCinco = 0;
    starterGridEl.innerHTML = PRIMEROS_CINCO.map((item, idx) => {
      const est = porId.get(item.id);
      const leido = leidosSet.has(item.id);
      if (leido) completadosCinco++;
      const titulo = est ? est.titulo : item.pregunta;
      const portada = est ? est.portada : 'assets/sello.png';
      return `
        <a href="${urlEstudio(item.id)}" class="starter-card${leido ? ' is-read' : ''}">
          <div class="starter-card-top">
            <span class="starter-step-num">${leido ? '✓' : idx + 1}</span>
            <span class="starter-step-label">${escapeHtml(item.paso)}</span>
            ${leido ? '<span class="starter-done-pill">Leído</span>' : ''}
          </div>
          <div class="starter-card-media">
            <img src="${escapeHtml(portada)}" alt="${escapeHtml(titulo)}" loading="lazy">
          </div>
          <div class="starter-card-body">
            <p class="starter-question">${escapeHtml(item.pregunta)}</p>
            <h3>${escapeHtml(titulo)}</h3>
            <p class="starter-summary">${escapeHtml(item.resumen)}</p>
            <span class="starter-cta">${leido ? 'Volver a leer →' : 'Leer este estudio →'}</span>
          </div>
        </a>
      `;
    }).join('');

    if (starterBadgeEl) {
      starterBadgeEl.textContent = `${completadosCinco} / 5 completados`;
      if (completadosCinco === 5) starterBadgeEl.classList.add('is-complete');
    }
  }

  // 2. Renderizar Infografía Interactiva de 5 Etapas
  if (stagesEl) {
    stagesEl.innerHTML = ETAPAS_MAPA.map((etapa, idx) => {
      const seriesCardsHtml = etapa.series
        .map((s) => {
          const eps = estudios
            .filter((e) => e.serie === s.serie)
            .sort((a, b) => obtenerNumeroEpisodio(a.edicion) - obtenerNumeroEpisodio(b.edicion));
          const total = eps.length;
          const leidos = eps.filter((e) => leidosSet.has(e.id)).length;
          const siguiente = eps.find((e) => !leidosSet.has(e.id)) || eps[0];
          const hrefInicio = siguiente ? urlEstudio(siguiente.id) : 'index.html';
          const hrefCatalogo = `index.html?serie=${encodeURIComponent(s.serie)}`;

          let ctaText = 'Comenzar →';
          if (leidos > 0 && leidos < total) ctaText = `Continuar (${leidos}/${total}) →`;
          else if (total > 0 && leidos >= total) ctaText = `✓ Completada (${total}/${total})`;

          return `
            <div class="roadmap-series-card${total > 0 && leidos >= total ? ' is-complete' : ''}">
              <div class="roadmap-series-info">
                <div class="roadmap-series-meta">
                  <span>${total} ${total === 1 ? 'estudio' : 'estudios'}</span>
                  ${leidos > 0 ? `<span class="roadmap-series-progress">✓ ${leidos}/${total}</span>` : ''}
                </div>
                <h4>${escapeHtml(s.serie)}</h4>
                <p>${escapeHtml(s.etiqueta)}</p>
              </div>
              <div class="roadmap-series-actions">
                <a href="${hrefInicio}" class="roadmap-primary-link">${escapeHtml(ctaText)}</a>
                <a href="${hrefCatalogo}" class="roadmap-secondary-link">Ver episodios</a>
              </div>
            </div>
          `;
        })
        .join('');

      const extraHtml = etapa.recursosExtra
        ? `<div class="roadmap-extra-links">
            ${etapa.recursosExtra
              .map((r) => `<a href="${r.href}" class="roadmap-extra-pill">${escapeHtml(r.label)}</a>`)
              .join('')}
          </div>`
        : '';

      return `
        <article class="roadmap-stage">
          <div class="roadmap-stage-rail" aria-hidden="true">
            <span class="roadmap-stage-dot">${idx + 1}</span>
            ${idx < ETAPAS_MAPA.length - 1 ? '<span class="roadmap-stage-line"></span>' : ''}
          </div>
          <div class="roadmap-stage-content">
            <div class="roadmap-stage-head">
              <span class="roadmap-stage-roman">${escapeHtml(etapa.roman)}</span>
              <h3>${escapeHtml(etapa.titulo)}</h3>
              <p>${escapeHtml(etapa.subtitulo)}</p>
            </div>
            <div class="roadmap-series-grid">
              ${seriesCardsHtml}
            </div>
            ${extraHtml}
          </div>
        </article>
      `;
    }).join('');
  }

  // 3. Renderizar Brújula «¿Cómo Llegas Hoy?»
  if (compassEl) {
    compassEl.innerHTML = BRUJULA_ATAJOS.map(
      (item) => `
      <article class="compass-card">
        <span class="compass-icon" aria-hidden="true">${item.icono}</span>
        <h3>${escapeHtml(item.titulo)}</h3>
        <p>${escapeHtml(item.desc)}</p>
        <div class="compass-links">
          ${item.enlaces
            .map((l) => `<a href="${l.href}" class="compass-link">${escapeHtml(l.label)}</a>`)
            .join('')}
        </div>
      </article>
    `
    ).join('');
  }

  // 4. Botones de Compartir Guía por WhatsApp y Copiar Enlace
  const shareMessage =
    '📖 *¿Nuevo en la fe o quieres estudiar la Biblia con orden?*\n\n' +
    'Te comparto la *Guía de Lectura Gratuita* de Códice Bíblico: incluye los 5 primeros estudios esenciales y el Mapa de Crecimiento en 5 Etapas:\n' +
    GUIDE_PUBLIC_URL;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  ['btn-share-guide-wa', 'btn-share-guide-wa-2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = waHref;
  });

  const copyBtn = document.getElementById('btn-copy-guide-link');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(GUIDE_PUBLIC_URL);
        const prev = copyBtn.textContent;
        copyBtn.textContent = '✓ Enlace copiado';
        setTimeout(() => {
          copyBtn.textContent = prev;
        }, 2000);
      } catch (err) {
        console.error(err);
      }
    });
  }

  // ========================================================================
  // GENERADOR GRATUITO DE TARJETA INFOGRÁFICA DE INVITACIÓN HD (1600×2260)
  // ========================================================================
  function cargarImagen(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawWrapped(ctx, text, x, y, maxWidth, lineHeight, font, color, align = 'left') {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    const words = String(text || '').split(' ');
    let line = '';
    let curY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) {
      ctx.fillText(line.trim(), x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  async function descargarTarjetaInfografica() {
    const W = 1600;
    const H = 2260;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Fondo pergamino cálido y marco doble en bronce
    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#9A7B3E';
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 46, W - 92, H - 92);

    ctx.strokeStyle = '#DECBA4';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(60, 60, W - 120, H - 120);

    // Cabecera con sello oficial
    const selloImg = await cargarImagen('assets/sello.png');
    if (selloImg) {
      const sSize = 112;
      ctx.drawImage(selloImg, W / 2 - sSize / 2, 86, sSize, sSize);
    }

    ctx.fillStyle = '#9A7B3E';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CÓDICE BÍBLICO  ·  GUÍA DE LECTURA GRATUITA', W / 2, 232);

    ctx.fillStyle = '#161618';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('¿Nuevo en la Fe? Empieza Aquí', W / 2, 298);

    drawWrapped(
      ctx,
      'Un mapa claro, bíblico y 100% gratuito para dar tus primeros pasos en el Evangelio y crecer con orden.',
      W / 2,
      344,
      1180,
      34,
      'italic 26px Georgia, serif',
      '#6E5423',
      'center'
    );

    // Línea divisoria
    ctx.strokeStyle = '#E6E1D8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 412);
    ctx.lineTo(W - 110, 412);
    ctx.stroke();

    // SECCIÓN I: TUS PRIMEROS 5 ESTUDIOS (Plan de 1 Semana)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9A7B3E';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText('I. PLAN DE 1 SEMANA — TUS PRIMEROS 5 ESTUDIOS', 110, 462);

    const boxTop = 486;
    const boxW = 262;
    const boxH = 268;
    const gap = 17.5;

    const primerosCortos = [
      { n: '1', tema: 'LA BIBLIA', titulo: 'Cómo Leer la Biblia Sin Torcerla', nota: '5 reglas prácticas' },
      { n: '2', tema: 'QUIÉN ES DIOS', titulo: 'Un Solo Dios, Tres Personas', nota: 'El Dios Trino' },
      { n: '3', tema: 'EL EVANGELIO', titulo: 'La Justificación: El Gran Intercambio', nota: 'Gracia, no obras' },
      { n: '4', tema: 'LA IGLESIA', titulo: '¿Qué Es Realmente la Iglesia?', nota: 'Cuerpo vivo' },
      { n: '5', tema: 'SEGURIDAD', titulo: 'El Nuevo Pacto en Su Sangre', nota: 'Perdón definitivo' }
    ];

    primerosCortos.forEach((p, idx) => {
      const bx = 110 + idx * (boxW + gap);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx, boxTop, boxW, boxH);
      ctx.strokeStyle = '#DECBA4';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, boxTop, boxW, boxH);

      ctx.fillStyle = '#9A7B3E';
      ctx.fillRect(bx, boxTop, boxW, 8);

      // Círculo numerado
      ctx.beginPath();
      ctx.arc(bx + 36, boxTop + 44, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#9A7B3E';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.n, bx + 36, boxTop + 50);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A5F2B';
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.fillText(p.tema, bx + 66, boxTop + 50);

      drawWrapped(ctx, p.titulo, bx + 20, boxTop + 104, boxW - 40, 32, 'bold 24px Georgia, serif', '#161618', 'left');

      ctx.fillStyle = '#686870';
      ctx.font = 'italic 20px Georgia, serif';
      ctx.fillText(`✦ ${p.nota}`, bx + 20, boxTop + boxH - 26);
    });

    // SECCIÓN II: EL CAMINO COMPLETO EN 5 ETAPAS (13 Rutas · 110 Estudios)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9A7B3E';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText('II. EL MAPA COMPLETO DE CRECIMIENTO EN 5 ETAPAS (13 RUTAS · 110 ESTUDIOS)', 110, 822);

    const etapasCardData = [
      {
        num: '1',
        roman: 'ETAPA I · EL CIMIENTO',
        titulo: 'La Palabra y Quién Es Dios',
        rutas: 'Sola Scriptura  •  Conociendo al Dios Trino  •  Los 24 Nombres de Dios (El Corazón de tu Padre)'
      },
      {
        num: '2',
        roman: 'ETAPA II · EL EVANGELIO',
        titulo: 'Cómo Nos Salva Dios por Gracia',
        rutas: 'La Gracia Soberana (Monergismo)  •  Trilogía de la Salvación (Justificación, Santificación y Gloria)'
      },
      {
        num: '3',
        roman: 'ETAPA III · TODA LA BIBLIA',
        titulo: 'El Hilo Dorado Que Apunta a Cristo',
        rutas: 'Teología de los Pactos  •  Cristo en las Sombras (AT)  •  Apoyo: Panorama 66 Libros y Genealogía'
      },
      {
        num: '4',
        roman: 'ETAPA IV · VIDA E IGLESIA',
        titulo: 'Caminar Con Cristo en la Práctica',
        rutas: 'El Sermón del Monte  •  Anatomía de la Nueva Criatura  •  Desmontando la Religión  •  La Iglesia del Dios Vivo'
      },
      {
        num: '5',
        roman: 'ETAPA V · ANCLA Y FUTURO',
        titulo: 'Sufrir Con Paz y Esperar al Rey',
        rutas: 'Teología del Sufrimiento (Cuando Dios No Quita la Espina)  •  La Esperanza Bienaventurada (Escatología)'
      }
    ];

    let rowY = 852;
    const rowH = 196;
    const rowGap = 22;

    // Línea vertical conectora
    ctx.strokeStyle = '#DECBA4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(154, rowY + 60);
    ctx.lineTo(154, rowY + (rowH + rowGap) * 4 + 60);
    ctx.stroke();

    etapasCardData.forEach((et) => {
      // Tarjeta
      const cx = 212;
      const cw = W - 110 - cx;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx, rowY, cw, rowH);
      ctx.strokeStyle = '#D8CEBC';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, rowY, cw, rowH);

      ctx.fillStyle = '#9A7B3E';
      ctx.fillRect(cx, rowY, 8, rowH);

      // Círculo de etapa en el riel izquierdo
      ctx.beginPath();
      ctx.arc(154, rowY + rowH / 2, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#9A7B3E';
      ctx.fill();
      ctx.strokeStyle = '#FAF8F5';
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(et.num, 154, rowY + rowH / 2 + 10);

      // Textos internos
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9A7B3E';
      ctx.font = 'bold 19px Inter, sans-serif';
      ctx.fillText(et.roman, cx + 34, rowY + 46);

      ctx.fillStyle = '#161618';
      ctx.font = 'bold 32px Georgia, serif';
      ctx.fillText(et.titulo, cx + 34, rowY + 90);

      drawWrapped(ctx, et.rutas, cx + 34, rowY + 132, cw - 68, 30, '400 22px Inter, sans-serif', '#4A4A50', 'left');

      rowY += rowH + rowGap;
    });

    // Caja de Invitación Inferior
    const inviteY = 1958;
    ctx.fillStyle = '#F6F0E3';
    ctx.fillRect(110, inviteY, W - 220, 176);
    ctx.strokeStyle = '#C9AF7A';
    ctx.lineWidth = 2;
    ctx.strokeRect(110, inviteY, W - 220, 176);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7A5F2B';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText('LECTURA EN LÍNEA 100% GRATUITA  ·  SOLA SCRIPTURA  ·  SOLI DEO GLORIA', W / 2, inviteY + 52);

    ctx.fillStyle = '#161618';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('Empieza hoy en:  codicebiblico.netlify.app/empieza-aqui.html', W / 2, inviteY + 108);

    ctx.fillStyle = '#55555C';
    ctx.font = 'italic 23px Georgia, serif';
    ctx.fillText('Incluye Modo Lectura Cómoda para celular, Etymos (489 raíces originales) y Panorama de los 66 libros', W / 2, inviteY + 148);

    // Descargar PNG
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'Codice-Biblico-Guia-de-Lectura-Empieza-Aqui.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  ['btn-download-roadmap-card', 'btn-download-roadmap-card-2', 'btn-download-roadmap-card-3'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const prev = btn.textContent;
      btn.disabled = true;
      btn.textContent = '⏳ Generando tarjeta HD...';
      try {
        await descargarTarjetaInfografica();
      } finally {
        btn.disabled = false;
        btn.textContent = prev;
      }
    });
  });
});
