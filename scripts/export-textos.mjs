import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const siteRoot = '/Users/macbook-m4/proyectos/biblia/codiceBiblico';
const studioRoot = '/Users/macbook-m4/Proyectos/biblia/codice-biblico-studio';
const requireStudio = createRequire(path.join(studioRoot, 'package.json'));

const React = requireStudio('react');
const ReactDOMServer = requireStudio('react-dom/server');
const { default: ReactMarkdown } = await import(
  path.join(studioRoot, 'node_modules/react-markdown/index.js')
);
const { default: remarkGfm } = await import(
  path.join(studioRoot, 'node_modules/remark-gfm/index.js')
);

const estudios = JSON.parse(
  fs.readFileSync(path.join(siteRoot, 'data/estudios.json'), 'utf8')
);
const studioDir = path.join(studioRoot, 'data/estudios');
const outDir = path.join(siteRoot, 'data/textos');
fs.mkdirSync(outDir, { recursive: true });

// Indexar todos los JSON del studio priorizando el más reciente en caso de duplicados
const studioFiles = fs
  .readdirSync(studioDir)
  .filter((f) => f.endsWith('.json'))
  .sort(); // orden cronológico ascendente -> el último sobrescribe al anterior

const byCustom = new Map();
const byPdf = new Map();
const bySlug = new Map();

for (const file of studioFiles) {
  const raw = JSON.parse(fs.readFileSync(path.join(studioDir, file), 'utf8'));
  if (!raw.contentMarkdown || !raw.contentMarkdown.trim()) continue;
  if (raw.customFileName) byCustom.set(raw.customFileName, raw);
  if (raw.pdfFileName) byPdf.set(raw.pdfFileName, raw);
  if (raw.slug) bySlug.set(raw.slug, raw);
}

let exported = 0;
let missing = [];

for (const e of estudios) {
  const pdfBase = path.basename(e.pdfUrl || '');
  const match = byCustom.get(e.id) || byPdf.get(pdfBase) || bySlug.get(e.slug);
  if (!match) {
    missing.push(e.id);
    continue;
  }

  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      { remarkPlugins: [remarkGfm] },
      match.contentMarkdown
    )
  );

  const payload = {
    id: e.id,
    coverCaption: match.coverCaption || '',
    html,
  };

  fs.writeFileSync(
    path.join(outDir, `${e.id}.json`),
    JSON.stringify(payload),
    'utf8'
  );
  exported++;
}

console.log(`Exportados ${exported}/${estudios.length} textos de lectura a data/textos/`);
if (missing.length) {
  console.error('Faltantes:', missing);
  process.exit(1);
}
