/**
 * js/catalogo.js
 * Renderiza el catálogo de estudios teológicos en formato Grid Editorial.
 * En «Todos» muestra los estudios más recientes primero; al filtrar una serie,
 * ordena estrictamente por Episodio (1, 2, 3...) con Paginador Numérico de 12 estudios (4 filas).
 */
document.addEventListener('DOMContentLoaded', async () => {
  const gridEl = document.getElementById('studies-grid');
  const filtersEl = document.getElementById('filter-tabs');
  const searchInput = document.getElementById('catalog-search');
  const countEl = document.getElementById('studies-count');
  const paginationEl = document.getElementById('catalog-pagination');
  const pathsGridEl = document.getElementById('paths-grid');
  const routeModalBackdrop = document.getElementById('route-modal-backdrop');
  const routeModalContent = document.getElementById('route-modal-content');

  if (!gridEl) return;

  const ITEMS_PER_PAGE = 12; // 4 filas de 3 columnas
  const READ_STORAGE_KEY = 'codice_estudios_leidos';
  let estudios = [];
  let serieActiva = 'Todos';
  let busqueda = '';
  let paginaActual = 1;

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

  const RUTAS_DOCTRINALES = [
    {
      roman: 'Ruta I',
      serie: 'La Armadura de Dios: Vestidos de Cristo Frente al Engaño',
      enfoque: 'Guerra Espiritual Bíblica (Efesios 6)',
      etiqueta: '✦ Nueva',
      estado: 'Serie Completa',
      destacada: true,
      descripcion:
        'Exposición sobria y cristocéntrica de Efesios 6:10–18 que desmonta los rituales mágicos matutinos para mostrar que cada pieza —verdad, justicia imputada (thṓrax), paz (hetoimasía), fe (thyreós), seguridad eterna (perikephalaía), Escritura (máchaira) y oración vigilante (agrypnéō)— es vestirse de Jesucristo.'
    },
    {
      roman: 'Ruta II',
      serie: 'Teología del Sufrimiento: Cuando Dios No Quita la Espina',
      enfoque: 'Teología Pastoral y Consolación',
      estado: 'Serie Completa',
      descripcion:
        'Consuelo bíblico profundo frente al dolor, la enfermedad y la injusticia: contra el karma religioso y el azar ciego (Job y Juan 9), el lenguaje del lamento (Salmos), la espina en la carne (2 Cor. 12), la providencia en el mal ajeno (Gén. 50:20), el Varón de dolores con cicatrices y el crisol hacia la gloria eterna.'
    },
    {
      roman: 'Ruta III',
      serie: 'Teología de los Pactos: El Hilo Dorado de la Redención',
      enfoque: 'Teología Bíblica y Reformada',
      estado: 'Serie Completa',
      descripcion:
        'La columna vertebral que une los 66 libros de la Biblia en un solo plan de gracia: del Pacto en el Edén y Génesis 3:15 hasta Noé (qéshet), Abraham (Dios pasando solo entre las mitades), el Sinaí (la Ley como ayo), el trono eterno de David y el Nuevo Pacto en la sangre de Cristo.'
    },
    {
      roman: 'Ruta IV',
      serie: 'La Esperanza Bienaventurada: El Regreso del Rey y la Eternidad',
      enfoque: 'Escatología Bíblica Sobria',
      estado: 'Serie Completa',
      descripcion:
        'Una escatología pastoral sin sensacionalismo ni fechas falsas: el estado intermedio y el paraíso al morir, discernimiento en los postreros días, la Segunda Venida visible (parousía) y la resurrección corporal, el Tribunal de Cristo sin condenación, Cielos Nuevos y Tierra Nueva y cómo vivir hoy en ¡Maranatha!.'
    },
    {
      roman: 'Ruta V',
      serie: 'La Iglesia del Dios Vivo: Cuerpo, Mesa y Misión',
      enfoque: 'Eclesiología Bíblica Práctica',
      estado: 'Serie Completa',
      descripcion:
        'Recupera el diseño de Cristo para Su pueblo (ekklēsía): el Cuerpo vivo frente al individualismo, la Cena del Señor sin superstición ni miedo legalista, liderazgo plural de pastores siervos frente al caudillismo, culto centrado en la Palabra, disciplina restauradora y la Gran Comisión invencible.'
    },
    {
      roman: 'Ruta VI',
      serie: 'Sola Scriptura: La Voz Escrita de Dios',
      enfoque: 'Bibliología y Hermenéutica Práctica',
      estado: 'Serie Completa',
      descripcion:
        'El cimiento de nuestra fe: inspiración e inerrancia (theópneustos), suficiencia frente a nuevas revelaciones, el Canon de los 66 libros, claridad e iluminación del Espíritu, 5 reglas para interpretar la Biblia sin torcerla y la obediencia que tiembla ante la Palabra.'
    },
    {
      roman: 'Ruta VII',
      serie: 'La Anatomía de la Nueva Criatura',
      enfoque: 'Gálatas 5: El Fruto del Espíritu vs. El Ego',
      estado: 'Serie Completa',
      descripcion:
        'Un análisis quirúrgico de Gálatas 5:16–26 que desenmascara las nueve falsificaciones piadosas del ego —falsa empatía, euforia emocional, control, victimismo, buenismo, moralismo, fe mágica, falsa modestia y represión— para formar el fruto indivisible de Cristo.'
    },
    {
      roman: 'Ruta VIII',
      serie: 'Conociendo al Dios Trino',
      enfoque: 'Doctrina Bíblica de la Trinidad',
      estado: 'Serie Completa',
      descripcion:
        'Un recorrido bíblico, claro y reverente para contemplar al único Dios verdadero en tres Personas eternas —Padre, Hijo y Espíritu Santo—, desarmando los errores comunes y descansando en la obra unida del Dios Trino.'
    },
    {
      roman: 'Ruta IX',
      serie: 'Conoce el Corazón de tu Padre',
      enfoque: 'Los 24 Nombres de Dios',
      estado: 'Serie Completa',
      descripcion:
        'De El-Shaddai, El-Roi y YHWH-Shalom hasta El-Gibbor, Ha-Tsur, Emanuel, Abba Padre y el Alfa y la Omega: corre a la torre fuerte del Nombre de Dios.'
    },
    {
      roman: 'Ruta X',
      serie: 'Cristo en las Sombras',
      enfoque: 'Tipología y Cristofanías del AT',
      estado: 'Serie Completa',
      descripcion:
        'Contempla a Jesucristo revelado en el Antiguo Testamento: del Camino a Emaús, Moriah, la Pascua y Booz hasta Isaías 53, Zacarías 3 y el Cuerpo consumado.'
    },
    {
      roman: 'Ruta XI',
      serie: 'El Sermón del Monte',
      enfoque: 'Exégesis de Mateo 5 al 7',
      estado: 'Serie Completa',
      descripcion:
        'Del Nuevo Sinaí y las Bienaventuranzas hasta la puerta estrecha, los frutos del corazón y el gran final de la casa edificada sobre la Roca.'
    },
    {
      roman: 'Ruta XII',
      serie: 'Trilogía de la Salvación',
      enfoque: 'El Orden de la Redención',
      descripcion:
        'Comprende la obra trinitaria desde el veredicto legal de la cruz y el reflector de la santificación hasta las dos resurrecciones.'
    },
    {
      roman: 'Ruta XIII',
      serie: 'La Gracia Soberana',
      enfoque: 'Monergismo Bíblico',
      descripcion:
        'La iniciativa unilateral de Dios que resucita al muerto en su «cuarto día», abraza nuestra fe herida y nos escolta a la gloria.'
    },
    {
      roman: 'Ruta XIV',
      serie: 'Teología Reformada',
      enfoque: 'Desmontando la Religión',
      descripcion:
        'Derriba los rituales mágicos, los clichés místicos, el fatalismo pasivo, la guerra espiritual carnal y el miedo a la criatura para descansar en la supremacía del Creador.'
    }
  ];

  function obtenerEstudiosLeidos() {
    try {
      const raw = localStorage.getItem(READ_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  const leidosSet = obtenerEstudiosLeidos();

  const ORDEN_SERIES = [
    'La Armadura de Dios: Vestidos de Cristo Frente al Engaño',
    'Teología del Sufrimiento: Cuando Dios No Quita la Espina',
    'Teología de los Pactos: El Hilo Dorado de la Redención',
    'La Esperanza Bienaventurada: El Regreso del Rey y la Eternidad',
    'La Iglesia del Dios Vivo: Cuerpo, Mesa y Misión',
    'Sola Scriptura: La Voz Escrita de Dios',
    'La Anatomía de la Nueva Criatura',
    'Conociendo al Dios Trino',
    'Conoce el Corazón de tu Padre',
    'Cristo en las Sombras',
    'El Sermón del Monte',
    'Trilogía de la Salvación',
    'La Gracia Soberana',
    'Teología Reformada'
  ];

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

  function ordenarEstudios(lista) {
    // En la vista «Todos», conservar el orden cronológico inverso de publicación (más recientes primero)
    if (serieActiva === 'Todos') {
      return [...lista];
    }

    // Dentro de una serie específica, ordenar estrictamente del Episodio 1 al último
    return [...lista].sort((a, b) => {
      const epA = obtenerNumeroEpisodio(a.edicion);
      const epB = obtenerNumeroEpisodio(b.edicion);
      if (epA !== epB) return epA - epB;

      return (a.titulo || '').localeCompare(b.titulo || '', 'es');
    });
  }

  try {
    const res = await fetch('data/estudios.json');
    if (!res.ok) throw new Error('No se pudo cargar el catálogo de estudios');
    estudios = await res.json();
    inicializarFiltros();

    const urlParams = new URLSearchParams(window.location.search);
    const serieParam = urlParams.get('serie');
    if (serieParam && estudios.some(e => e.serie === serieParam)) {
      seleccionarSerieYDesplazar(serieParam);
    } else {
      renderizarCatalogo();
    }
  } catch (err) {
    console.error(err);
    gridEl.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
        No se pudieron cargar los estudios en este momento.
      </div>
    `;
  }

  function cerrarModalRuta() {
    if (routeModalBackdrop) {
      routeModalBackdrop.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function seleccionarSerieYDesplazar(targetSerie) {
    cerrarModalRuta();
    serieActiva = targetSerie;
    paginaActual = 1;
    if (filtersEl) {
      filtersEl.querySelectorAll('.filter-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.serie === targetSerie);
      });
    }
    renderizarCatalogo();
    const controls = document.querySelector('.catalog-controls') || gridEl;
    controls.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function abrirModalRuta(ruta) {
    if (!routeModalBackdrop || !routeModalContent) {
      seleccionarSerieYDesplazar(ruta.serie);
      return;
    }

    const deSerie = estudios
      .filter(e => e.serie === ruta.serie)
      .sort((a, b) => {
        const epA = obtenerNumeroEpisodio(a.edicion);
        const epB = obtenerNumeroEpisodio(b.edicion);
        if (epA !== epB) return epA - epB;
        return (a.titulo || '').localeCompare(b.titulo || '', 'es');
      });

    const totalEp = deSerie.length;
    const leidosEnSerie = deSerie.filter(e => leidosSet.has(e.id)).length;
    const siguientePorLeer = deSerie.find(e => !leidosSet.has(e.id)) || deSerie[0];

    let ctaLabel = 'Comenzar Ruta →';
    if (leidosEnSerie > 0 && leidosEnSerie < totalEp && siguientePorLeer) {
      ctaLabel = `Continuar (${siguientePorLeer.edicion || 'Siguiente'}) →`;
    } else if (totalEp > 0 && leidosEnSerie >= totalEp) {
      ctaLabel = 'Volver a leer desde el inicio →';
    }

    const epRowsHtml = deSerie
      .map((ep, idx) => {
        const esLeido = leidosSet.has(ep.id);
        const badgeText = ep.edicion || `Estudio ${idx + 1}`;
        return `
          <a href="${urlEstudio(ep.id)}" class="route-ep-row${esLeido ? ' is-read' : ''}">
            <span class="route-ep-num">${esLeido ? '✓' : idx + 1}</span>
            <div class="route-ep-info">
              <span class="route-ep-edition">${escapeHtml(badgeText)}</span>
              <span class="route-ep-title">${escapeHtml(ep.titulo)}</span>
            </div>
            <span class="route-ep-arrow" aria-hidden="true">→</span>
          </a>
        `;
      })
      .join('');

    routeModalContent.innerHTML = `
      <button type="button" class="modal-close-btn" id="route-modal-close" aria-label="Cerrar ruta">✕</button>
      <div class="route-modal-head">
        <div class="route-modal-meta-row">
          <span class="eyebrow" style="margin-bottom: 0;">${escapeHtml(ruta.roman)} · ${escapeHtml(ruta.enfoque)}</span>
          ${ruta.estado ? `<span class="panorama-ready-badge">✦ ${escapeHtml(ruta.estado)}</span>` : ''}
          ${leidosEnSerie > 0 ? `<span class="path-progress-pill">✓ ${leidosEnSerie}/${totalEp} leídos</span>` : ''}
        </div>
        <h2 id="route-modal-title" class="route-modal-title">${escapeHtml(ruta.serie)}</h2>
        <p class="route-modal-desc">${escapeHtml(ruta.descripcion)}</p>
      </div>

      <div class="route-modal-list-wrap">
        <div class="lexicon-field-label" style="margin-bottom: 0.65rem;">
          Recorrido paso a paso (${totalEp} ${totalEp === 1 ? 'entrega' : 'entregas'})
        </div>
        <div class="route-modal-episodes">
          ${epRowsHtml}
        </div>
      </div>

      <div class="route-modal-actions">
        ${
          siguientePorLeer
            ? `<a href="${urlEstudio(siguientePorLeer.id)}" class="btn btn-bronze">
                ${escapeHtml(ctaLabel)}
              </a>`
            : ''
        }
        <button type="button" class="btn btn-outline" id="btn-filter-route-catalog">
          Ver serie en el catálogo
        </button>
      </div>
    `;

    const closeBtn = document.getElementById('route-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', cerrarModalRuta);

    const filterBtn = document.getElementById('btn-filter-route-catalog');
    if (filterBtn) {
      filterBtn.addEventListener('click', () => seleccionarSerieYDesplazar(ruta.serie));
    }

    routeModalBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  if (routeModalBackdrop) {
    routeModalBackdrop.addEventListener('click', (e) => {
      if (e.target === routeModalBackdrop) cerrarModalRuta();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && routeModalBackdrop.classList.contains('open')) {
        cerrarModalRuta();
      }
    });
  }

  function renderizarRutasDoctrinales() {
    if (!pathsGridEl) return;

    pathsGridEl.innerHTML = RUTAS_DOCTRINALES.map((ruta, idx) => {
      const deSerie = estudios.filter(e => e.serie === ruta.serie);
      const totalEp = deSerie.length;
      const leidosEnSerie = deSerie.filter(e => leidosSet.has(e.id)).length;
      const badgeHtml =
        leidosEnSerie > 0
          ? `<span class="path-compact-progress">✓ ${leidosEnSerie}/${totalEp}</span>`
          : ruta.etiqueta
            ? `<span class="path-compact-new">${escapeHtml(ruta.etiqueta)}</span>`
            : '';

      return `
        <button
          type="button"
          class="path-compact-card${ruta.destacada ? ' is-featured' : ''}"
          data-route-index="${idx}"
          aria-label="Abrir recorrido de ${escapeHtml(ruta.serie)} (${totalEp} entregas)"
        >
          <div class="path-compact-top">
            <span class="path-compact-roman">${escapeHtml(ruta.roman)} · ${totalEp} ep.</span>
            ${badgeHtml}
          </div>
          <h3 class="path-compact-title">${escapeHtml(ruta.serie)}</h3>
          <span class="path-compact-cue">Ver recorrido →</span>
        </button>
      `;
    }).join('');

    pathsGridEl.querySelectorAll('.path-compact-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.routeIndex, 10);
        const ruta = RUTAS_DOCTRINALES[idx];
        if (ruta) abrirModalRuta(ruta);
      });
    });
  }

  function inicializarFiltros() {
    if (!filtersEl) return;
    const seriesPresentes = [...new Set(estudios.map(e => e.serie).filter(Boolean))];
    seriesPresentes.sort((a, b) => {
      const ia = ORDEN_SERIES.indexOf(a);
      const ib = ORDEN_SERIES.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    const series = ['Todos', ...seriesPresentes];
    filtersEl.innerHTML = series
      .map(
        serie => `
        <button type="button" class="filter-tab ${serie === serieActiva ? 'active' : ''}" data-serie="${serie}">
          ${serie}
        </button>
      `
      )
      .join('');

    filtersEl.querySelectorAll('.filter-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        serieActiva = btn.dataset.serie;
        paginaActual = 1;
        filtersEl.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderizarCatalogo();
      });
    });

    renderizarRutasDoctrinales();
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      busqueda = e.target.value.trim();
      paginaActual = 1;
      renderizarCatalogo();
    });
  }

  function generarRangoPaginas(actual, total) {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages = [1];
    if (actual > 3) pages.push('...');
    const start = Math.max(2, actual - 1);
    const end = Math.min(total - 1, actual + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (actual < total - 2) pages.push('...');
    pages.push(total);
    return pages;
  }

  function renderizarPaginador(totalItems) {
    if (!paginationEl) return;
    const totalPaginas = Math.ceil(totalItems / ITEMS_PER_PAGE);

    if (totalPaginas <= 1) {
      paginationEl.style.display = 'none';
      paginationEl.innerHTML = '';
      return;
    }

    paginationEl.style.display = 'flex';
    const rango = generarRangoPaginas(paginaActual, totalPaginas);

    const botonesNumeros = rango
      .map(p => {
        if (p === '...') {
          return `<span class="page-ellipsis" aria-hidden="true">…</span>`;
        }
        return `
          <button
            type="button"
            class="page-btn ${p === paginaActual ? 'active' : ''}"
            data-page="${p}"
            aria-label="Página ${p}"
            ${p === paginaActual ? 'aria-current="page"' : ''}
          >
            ${p}
          </button>
        `;
      })
      .join('');

    paginationEl.innerHTML = `
      <button type="button" class="page-btn" data-page="${paginaActual - 1}" ${paginaActual <= 1 ? 'disabled' : ''}>
        ← Anterior
      </button>
      ${botonesNumeros}
      <button type="button" class="page-btn" data-page="${paginaActual + 1}" ${paginaActual >= totalPaginas ? 'disabled' : ''}>
        Siguiente →
      </button>
    `;

    paginationEl.querySelectorAll('button[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetPage = parseInt(btn.dataset.page, 10);
        if (!targetPage || targetPage === paginaActual || targetPage < 1 || targetPage > totalPaginas) return;
        paginaActual = targetPage;
        renderizarCatalogo();
        const controls = document.querySelector('.catalog-controls') || gridEl;
        controls.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function renderizarCatalogo() {
    const q = normalizar(busqueda);

    const filtrados = estudios.filter(item => {
      const coincideSerie = serieActiva === 'Todos' || item.serie === serieActiva;
      if (!coincideSerie) return false;
      if (!q) return true;

      const texto = normalizar(
        `${item.titulo} ${item.subtitulo} ${item.referencia} ${item.categoria} ${item.serie} ${item.edicion}`
      );
      return texto.includes(q);
    });

    const ordenados = ordenarEstudios(filtrados);
    const total = ordenados.length;
    const totalPaginas = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
    if (paginaActual > totalPaginas) paginaActual = totalPaginas;

    const inicio = (paginaActual - 1) * ITEMS_PER_PAGE;
    const fin = Math.min(inicio + ITEMS_PER_PAGE, total);
    const paginados = ordenados.slice(inicio, fin);

    const leidosEnVista = ordenados.filter(item => leidosSet.has(item.id)).length;
    const progresoTexto =
      leidosEnVista > 0 ? ` · ✓ ${leidosEnVista} de ${total} leídos` : '';

    if (countEl) {
      const ordenLabel = serieActiva === 'Todos' ? 'Más recientes primero' : 'Ordenados por episodio';
      if (total === 0) {
        countEl.textContent = '0 estudios disponibles';
      } else if (total <= ITEMS_PER_PAGE) {
        countEl.textContent = `${total} ${total === 1 ? 'estudio disponible' : 'estudios disponibles'} · ${ordenLabel}${progresoTexto}`;
      } else {
        countEl.textContent = `Mostrando ${inicio + 1}–${fin} de ${total} estudios · ${ordenLabel} (Página ${paginaActual} de ${totalPaginas})${progresoTexto}`;
      }
    }

    if (total === 0) {
      gridEl.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3.5rem 1rem; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
          <p class="serif-title" style="font-size: 1.4rem; margin-bottom: 0.4rem;">Sin resultados para tu búsqueda</p>
          <p style="color: var(--text-muted); font-size: 0.9rem;">Intenta con otro término doctrinal o selecciona «Todos» en las categorías.</p>
        </div>
      `;
      renderizarPaginador(0);
      return;
    }

    gridEl.innerHTML = paginados
      .map(estudio => {
        const esLeido = leidosSet.has(estudio.id);
        return `
        <article class="study-card${esLeido ? ' is-read' : ''}">
          <a href="${urlEstudio(estudio.id)}" class="study-cover-wrap" aria-label="Leer ${estudio.titulo}">
            <img src="${estudio.portada}" alt="Portada de ${estudio.titulo}" class="study-cover-img" loading="lazy">
            ${esLeido ? '<span class="study-read-badge" title="Ya leíste este estudio">✓ Leído</span>' : ''}
            <span class="study-edition-badge">${estudio.edicion || 'Estudio'}</span>
          </a>
          <div class="study-body">
            <div class="study-series">${estudio.serie}</div>
            <h2 class="study-title">
              <a href="${urlEstudio(estudio.id)}">${estudio.titulo}</a>
            </h2>
            <div class="study-scripture">${estudio.referencia}</div>
            <p class="study-excerpt">${estudio.subtitulo}</p>
            <div class="study-footer">
              <span class="${esLeido ? 'study-footer-read' : ''}">${esLeido ? '✓ Estudio leído' : 'Lectura en línea · PDF'}</span>
              <a href="${urlEstudio(estudio.id)}" class="study-read-link">
                ${esLeido ? 'Volver a leer' : 'Leer estudio'}
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
            </div>
          </div>
        </article>
      `;
      })
      .join('');

    renderizarPaginador(total);
  }

  // Píldora del Día · A la Luz de la Gracia (Franja Compacta en Portada)
  async function cargarPildoraDelDia() {
    const sectionEl = document.getElementById('daily-grace-section');
    const bannerEl = document.getElementById('daily-grace-banner');
    if (!sectionEl || !bannerEl) return;

    try {
      const res = await fetch('data/luz-gracia.json');
      if (!res.ok) return;
      const fichas = await res.json();
      if (!Array.isArray(fichas) || fichas.length === 0) return;

      const hoy = new Date();
      const inicioAnio = new Date(hoy.getFullYear(), 0, 0);
      const diaDelAnio = Math.floor((hoy - inicioAnio) / 86400000);
      const indice = (diaDelAnio + hoy.getFullYear() * 31) % fichas.length;
      const ficha = fichas[indice];

      const enlaceFicha = `a-la-luz-de-la-gracia.html#${encodeURIComponent(ficha.id)}`;

      bannerEl.innerHTML = `
        <div class="daily-grace-content">
          <div class="daily-grace-meta">
            <span class="daily-grace-kicker">✦ Píldora del Día · A la Luz de la Gracia</span>
            <span class="daily-grace-ref">${escapeHtml(ficha.referencia)}</span>
          </div>
          <p class="daily-grace-quote">${escapeHtml(ficha.versiculo)}</p>
          <p class="daily-grace-truth">${escapeHtml(ficha.diosQuiereQueSepamos)}</p>
        </div>
        <div class="daily-grace-actions">
          <a href="${enlaceFicha}" class="daily-grace-cta">Ver «La clave» y compartir →</a>
          <a href="a-la-luz-de-la-gracia.html" class="daily-grace-all">Explorar las ${fichas.length} fichas</a>
        </div>
      `;
      sectionEl.hidden = false;
    } catch (err) {
      console.error('No se pudo cargar la píldora del día:', err);
    }
  }

  cargarPildoraDelDia();
});
