const fs = require('fs');
const path = require('path');

console.log('📦 Empaquetando Códice Bíblico — Biblioteca Teológica Web (Edición Minimalista + SEO)...\n');

const rootDir = __dirname;
const distPath = path.join(rootDir, 'dist');
const SITE_URL = (process.env.URL || 'https://codicebiblico.netlify.app').replace(/\/$/, '');

const htmlFiles = ['index.html', 'empieza-aqui.html', 'a-la-luz-de-la-gracia.html', 'estudio.html', 'panorama.html', 'genealogia.html', 'etymos.html', 'nosotros.html', '404.html'];
const foldersToCopy = ['css', 'js', 'assets'];
const dataFilesToCopy = ['estudios.json', 'etymos.json', 'libros.json', 'genealogia.json', 'luz-gracia.json', 'galatas-5.json', 'perdon-genesis-33.json'];

const MESES_ES = {
  enero: '01',
  febrero: '02',
  marzo: '03',
  abril: '04',
  mayo: '05',
  junio: '06',
  julio: '07',
  agosto: '08',
  septiembre: '09',
  setiembre: '09',
  octubre: '10',
  noviembre: '11',
  diciembre: '12'
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseSpanishDateToIso(fechaStr) {
  const m = String(fechaStr || '')
    .toLowerCase()
    .match(/(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/);
  if (!m) return '2026-11-28';
  const day = m[1].padStart(2, '0');
  const month = MESES_ES[m[2]] || '11';
  const year = m[3];
  return `${year}-${month}-${day}`;
}

function buildReadingSheetHtml(estudio, textoData) {
  if (!textoData || !textoData.html) return '';
  const waUrl = 'https://whatsapp.com/channel/0029VbC3wXTDZ4LS6fQ4oB2U';
  const fbUrl = 'https://www.facebook.com/profile.php?id=61582655326586';

  return `
        <header class="reading-header">
          <div class="reading-meta-top">
            <span>${escapeHtml(estudio.categoria || estudio.serie)}</span>
            <span>${escapeHtml(estudio.edicion || '')}${estudio.fecha ? ' · ' + escapeHtml(estudio.fecha) : ''}</span>
          </div>
          <h2 class="reading-title">${escapeHtml(estudio.titulo)}</h2>
          ${estudio.subtitulo ? `<p class="reading-subtitle">${escapeHtml(estudio.subtitulo)}</p>` : ''}
          <div class="reading-scripture-bar">
            <div>
              <span class="reading-scripture-label">Pasajes Bíblicos Base:</span>
              <span class="reading-scripture-refs">${escapeHtml(estudio.referencia)}</span>
            </div>
            <span class="reading-author">Por <strong>${escapeHtml(estudio.autor || 'Códice Bíblico')}</strong></span>
          </div>
          ${
            estudio.portada
              ? `<figure class="reading-cover-figure">
                  <div class="reading-cover-frame">
                    <img src="${escapeHtml(estudio.portada)}" alt="${escapeHtml(estudio.titulo)}" loading="eager">
                  </div>
                  ${textoData.coverCaption ? `<figcaption class="reading-cover-caption">${escapeHtml(textoData.coverCaption)}</figcaption>` : ''}
                </figure>`
              : ''
          }
        </header>

        <article class="reading-prose">
          ${textoData.html}
        </article>

        <footer class="reading-colophon" id="reading-colophon-end">
          <div class="reading-colophon-inner">
            <img src="assets/sello.png" alt="Sello Códice Bíblico" class="reading-colophon-seal">
            <div>
              <p class="reading-colophon-title">Escudriñando las Escrituras · Soli Deo Gloria</p>
              <p class="reading-colophon-links">
                Más estudios gratuitos en nuestro
                <a href="${waUrl}" target="_blank" rel="noopener noreferrer">Canal de WhatsApp</a>
                y en
                <a href="${fbUrl}" target="_blank" rel="noopener noreferrer">Facebook Oficial</a>.
              </p>
            </div>
          </div>
        </footer>`;
}

function buildInfographicHtml(estudio) {
  const info = estudio.infografia;
  if (!info) return '';

  return `
      <div class="infographic-header">
        <span class="eyebrow">Esquema Doctrinal e Infografía</span>
        <h2>${escapeHtml(info.tema_central)}</h2>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-top: 0.35rem; margin-bottom: 1rem;">
          Síntesis teológica visual basada en ${escapeHtml(estudio.referencia)}
        </p>
        <button type="button" class="btn btn-outline" id="btn-download-infographic-only" style="padding: 0.5rem 1.1rem; font-size: 0.8rem;">
          🖼️ Descargar Lámina de Infografía (Imagen HD)
        </button>
      </div>

      <div class="lexicon-field-label" style="margin-bottom: 0.75rem;">I. Progresión Teológica del Pasaje</div>
      <div class="flow-diagram">
        ${(info.flujo || [])
          .map(
            f => `
          <div class="flow-step-card">
            <div class="flow-step-title">${escapeHtml(f.paso)}</div>
            <p class="flow-step-desc">${escapeHtml(f.detalle)}</p>
          </div>`
          )
          .join('')}
      </div>

      <div class="lexicon-field-label" style="margin-bottom: 0.75rem;">II. Contraste Doctrinal (Falso Misticismo vs. Verdad Bíblica)</div>
      <div class="contrast-grid">
        <div class="contrast-col error-col">
          <div class="contrast-col-header">
            <span>✕</span> ${escapeHtml(info.contraste && info.contraste.error_titulo)}
          </div>
          <ul class="contrast-list">
            ${((info.contraste && info.contraste.error_puntos) || [])
              .map(p => `<li><span class="contrast-icon">−</span><span>${escapeHtml(p)}</span></li>`)
              .join('')}
          </ul>
        </div>

        <div class="contrast-col truth-col">
          <div class="contrast-col-header">
            <span>✦</span> ${escapeHtml(info.contraste && info.contraste.verdad_titulo)}
          </div>
          <ul class="contrast-list">
            ${((info.contraste && info.contraste.verdad_puntos) || [])
              .map(p => `<li><span class="contrast-icon">✓</span><span>${escapeHtml(p)}</span></li>`)
              .join('')}
          </ul>
        </div>
      </div>

      <div class="lexicon-field-label" style="margin-bottom: 0.75rem;">III. Axiomas de «Vianda Sólida» (Para Reflexionar y Compartir)</div>
      <div class="axioms-grid">
        ${(info.axiomas || [])
          .map(
            (ax, idx) => `
          <div class="axiom-card">
            <p class="axiom-quote">${escapeHtml(ax)}</p>
            <div class="axiom-footer">
              <span>Códice Bíblico · Axioma ${idx + 1}</span>
              <button type="button" class="btn-copy-axiom" data-quote="${escapeHtml(ax)}">
                Copiar Cita
              </button>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <div class="etymos-chips-bar">
        <span class="lexicon-field-label" style="margin-bottom: 0;">Raíces en Etymos:</span>
        ${(info.terminos_etymos || [])
          .map(
            t => `
          <a href="etymos.html?q=${encodeURIComponent(t)}" class="etymos-chip">
            📜 Explorar «${escapeHtml(t)}» en Etymos →
          </a>`
          )
          .join('')}
      </div>`;
}

function buildPrerenderedStudyPage(estudio, estudioTemplate, textoData) {
  const safeId = encodeURIComponent(estudio.id);
  const canonicalUrl = `${SITE_URL}/estudios/${safeId}/`;
  const coverPath = String(estudio.portada || 'assets/sello.png').replace(/^\/+/, '');
  const imageUrl = `${SITE_URL}/${coverPath}`;
  const isWebp = coverPath.toLowerCase().endsWith('.webp');
  const imageType = isWebp ? 'image/webp' : coverPath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
  const isoDate = parseSpanishDateToIso(estudio.fecha);

  const pageTitle = `${estudio.titulo} | Códice Bíblico`;
  const rawDesc = `${estudio.serie}${estudio.edicion ? ' · ' + estudio.edicion : ''} — ${estudio.subtitulo || estudio.referencia || 'Estudio teológico en Códice Bíblico.'}`;
  const metaDesc = rawDesc.length > 220 ? `${rawDesc.slice(0, 217)}...` : rawDesc;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: estudio.titulo,
        description: metaDesc,
        image: imageUrl,
        datePublished: isoDate,
        dateModified: isoDate,
        inLanguage: 'es',
        wordCount: Number(estudio.palabras) || undefined,
        articleSection: estudio.serie,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl
        },
        author: {
          '@type': 'Organization',
          name: estudio.autor || 'Códice Bíblico',
          url: `${SITE_URL}/`
        },
        publisher: {
          '@type': 'Organization',
          name: 'Códice Bíblico',
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/assets/sello.png`
          }
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Estudios',
            item: `${SITE_URL}/`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: estudio.serie,
            item: `${SITE_URL}/`
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: estudio.titulo,
            item: canonicalUrl
          }
        ]
      }
    ]
  };

  const seoMetaBlock = `<base href="/">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="Códice Bíblico">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:image" content="${escapeHtml(imageUrl)}">
  <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}">
  <meta property="og:image:type" content="${imageType}">
  <meta property="og:image:width" content="720">
  <meta property="og:image:height" content="720">
  <meta property="og:image:alt" content="${escapeHtml(estudio.titulo)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;

  let html = estudioTemplate;

  // 1. Etiquetar el ID de estudio en <html> para hidratación instantánea sin query string
  html = html.replace(
    '<html lang="es">',
    `<html lang="es" data-study-id="${escapeHtml(estudio.id)}">`
  );

  // 2. Reemplazar bloque <title>..twitter:card con metadatos SEO/OG/JSON-LD exactos
  html = html.replace(
    /<title>[\s\S]*?<meta name="twitter:card"[^>]*>/,
    seoMetaBlock
  );

  // 3. Pre-poblar metadatos visibles en breadcrumb y barra lateral (incluye <h1> real)
  html = html.replace(
    'id="breadcrumb-study-title">Sala de Lectura</span>',
    `id="breadcrumb-study-title">${escapeHtml(estudio.titulo)}</span>`
  );
  html = html.replace(
    '<span class="eyebrow" id="study-series">Serie Doctrinal</span>',
    `<span class="eyebrow" id="study-series">${escapeHtml(estudio.serie)}${estudio.edicion ? ' · ' + escapeHtml(estudio.edicion) : ''}</span>`
  );
  html = html.replace(
    '<h1 id="study-title">Cargando estudio...</h1>',
    `<h1 id="study-title">${escapeHtml(estudio.titulo)}</h1>`
  );
  html = html.replace(
    '<div class="study-meta-ref" id="study-ref"></div>',
    `<div class="study-meta-ref" id="study-ref">Pasajes base: ${escapeHtml(estudio.referencia)}</div>`
  );
  html = html.replace(
    '<p class="study-meta-desc" id="study-desc"></p>',
    `<p class="study-meta-desc" id="study-desc">${escapeHtml(estudio.subtitulo)}</p>`
  );

  // 4. Pre-renderizar texto editorial completo dentro de #reading-sheet-content (visible para Googlebot y carga instantánea)
  const readingHtml = buildReadingSheetHtml(estudio, textoData);
  if (readingHtml) {
    html = html.replace(
      /<div class="reading-sheet" id="reading-sheet-content">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/,
      `<div class="reading-sheet" id="reading-sheet-content" data-prerendered="true">${readingHtml}\n          </div>\n        </section>`
    );
  }

  // 5. Pre-renderizar la infografía doctrinal completa dentro de #study-infographic-section
  const infoHtml = buildInfographicHtml(estudio);
  if (infoHtml) {
    html = html.replace(
      /<section class="infographic-section" id="study-infographic-section"[^>]*>[\s\S]*?<\/section>/,
      `<section class="infographic-section" id="study-infographic-section" aria-label="Infografía y síntesis doctrinal" data-prerendered="true">${infoHtml}\n        </section>`
    );
  }

  // 6. Blindar enlaces raíz contra reescritura de Netlify Pretty URLs
  // (Netlify reescribe href="index.html" dentro de /estudios/<id>/index.html hacia /estudios/<id>/)
  html = html
    .replace(/href="index\.html"/g, 'href="/"')
    .replace(/href="empieza-aqui\.html"/g, 'href="/empieza-aqui.html"')
    .replace(/href="a-la-luz-de-la-gracia\.html"/g, 'href="/a-la-luz-de-la-gracia.html"')
    .replace(/href="panorama\.html"/g, 'href="/panorama.html"')
    .replace(/href="genealogia\.html"/g, 'href="/genealogia.html"')
    .replace(/href="etymos\.html/g, 'href="/etymos.html')
    .replace(/href="nosotros\.html"/g, 'href="/nosotros.html"');

  return html;
}

function buildSitemapXml(estudios) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const staticUrls = [
    { loc: `${SITE_URL}/`, lastmod: todayIso, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_URL}/empieza-aqui.html`, lastmod: todayIso, changefreq: 'monthly', priority: '0.95' },
    { loc: `${SITE_URL}/a-la-luz-de-la-gracia.html`, lastmod: todayIso, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/etymos.html`, lastmod: todayIso, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/panorama.html`, lastmod: todayIso, changefreq: 'monthly', priority: '0.9' },
    { loc: `${SITE_URL}/genealogia.html`, lastmod: todayIso, changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_URL}/nosotros.html`, lastmod: todayIso, changefreq: 'monthly', priority: '0.6' }
  ];

  const studyUrls = estudios
    .filter(e => e && e.id)
    .map(e => ({
      loc: `${SITE_URL}/estudios/${encodeURIComponent(e.id)}/`,
      lastmod: parseSpanishDateToIso(e.fecha),
      changefreq: 'monthly',
      priority: '0.85'
    }));

  const entries = [...staticUrls, ...studyUrls]
    .map(
      u => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function buildRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

try {
  if (fs.existsSync(distPath)) {
    fs.rmSync(distPath, { recursive: true, force: true });
  }
  fs.mkdirSync(distPath, { recursive: true });

  // 1. Copiar páginas HTML principales
  for (const file of htmlFiles) {
    const src = path.join(rootDir, file);
    const dest = path.join(distPath, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      console.log(`📄 Copiado: ${file}`);
    }
  }

  // 2. Copiar carpetas modulares (css, js, assets con portadas y PDFs)
  for (const folder of foldersToCopy) {
    const src = path.join(rootDir, folder);
    const dest = path.join(distPath, folder);
    if (fs.existsSync(src)) {
      fs.cpSync(src, dest, { recursive: true });
      console.log(`📂 Carpeta copiada: ${folder}/`);
    }
  }

  // 3. Copiar únicamente los JSON limpios de la biblioteca + textos de lectura cómoda
  const distDataDir = path.join(distPath, 'data');
  fs.mkdirSync(distDataDir, { recursive: true });
  for (const dataFile of dataFilesToCopy) {
    const src = path.join(rootDir, 'data', dataFile);
    const dest = path.join(distDataDir, dataFile);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      console.log(`📚 Datos copiados: data/${dataFile}`);
    }
  }

  const textosSrcDir = path.join(rootDir, 'data', 'textos');
  if (fs.existsSync(textosSrcDir)) {
    const textosDestDir = path.join(distDataDir, 'textos');
    fs.cpSync(textosSrcDir, textosDestDir, { recursive: true });
    const textosCount = fs.readdirSync(textosSrcDir).filter(f => f.endsWith('.json')).length;
    console.log(`📖 Textos de lectura copiados: data/textos/ (${textosCount} archivos)`);
  }

  // 4. Pre-renderizar páginas estáticas SEO + Open Graph + JSON-LD por estudio (dist/estudios/<id>/index.html)
  const estudiosJsonPath = path.join(rootDir, 'data', 'estudios.json');
  const estudioTemplatePath = path.join(rootDir, 'estudio.html');
  if (fs.existsSync(estudiosJsonPath) && fs.existsSync(estudioTemplatePath)) {
    const estudios = JSON.parse(fs.readFileSync(estudiosJsonPath, 'utf8'));
    const estudioTemplate = fs.readFileSync(estudioTemplatePath, 'utf8');
    const shareRootDir = path.join(distPath, 'estudios');
    fs.mkdirSync(shareRootDir, { recursive: true });

    let pageCount = 0;
    for (const estudio of estudios) {
      if (!estudio || !estudio.id) continue;
      const textoPath = path.join(textosSrcDir, `${estudio.id}.json`);
      const textoData = fs.existsSync(textoPath)
        ? JSON.parse(fs.readFileSync(textoPath, 'utf8'))
        : null;

      const studyDir = path.join(shareRootDir, estudio.id);
      fs.mkdirSync(studyDir, { recursive: true });
      fs.writeFileSync(
        path.join(studyDir, 'index.html'),
        buildPrerenderedStudyPage(estudio, estudioTemplate, textoData),
        'utf8'
      );
      pageCount++;
    }
    console.log(`🔎 Pre-renderizadas ${pageCount} páginas SEO/OG completas en dist/estudios/<id>/index.html`);

    // 5. Generar sitemap.xml y robots.txt para Google Search Console
    fs.writeFileSync(path.join(distPath, 'sitemap.xml'), buildSitemapXml(estudios), 'utf8');
    fs.writeFileSync(path.join(distPath, 'robots.txt'), buildRobotsTxt(), 'utf8');
    console.log(`🗺️  Generados dist/sitemap.xml (${pageCount + 7} URLs) y dist/robots.txt`);
  }

  console.log('\n✅ Empaquetado finalizado con éxito en ./dist');
} catch (error) {
  console.error('❌ Error durante el empaquetado:', error);
  process.exit(1);
}
