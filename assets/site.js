/* Renders the pages from the YAML files in /content. You should not need to edit this file.
   The same code runs in two places:
   - tools/build.js (Node) writes the finished HTML into index.html and the project pages, so search engines,
     AI tools and link previews can read them without running JavaScript;
   - the browser, which only re-renders if the YAML changed after the last build. */
(function () {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// **bold** and [text](url) inside content text
const fmt = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[\w./#-]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
const list = a => (a || []).map(x => `<li>${fmt(x)}</li>`).join('');
const tags = a => `<div class="tags">${(a || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
const arrow = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ext = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const out = (url, label, cls = 'btn ghost') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ${ext}</a>`;

// Short fingerprint of the YAML text, to know whether the built HTML is up to date.
const hashText = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
const brandHtml = site => { const words = String(site.name).split(' '); const last = words.pop(); return `${esc(words.join(' '))}<span class="last"> ${esc(last)}</span><i>.</i>`; };

/* ───────── languages ─────────
   English is the default and lives at the root; the others live in /es/ and /fr/.
   Fixed labels are here. The rest of the text is in /content: site.yml (English) plus site.es.yml and site.fr.yml. */
const LANGS = { en: 'English', es: 'Español', fr: 'Français' };
const UI = {
  en: {
    home: 'Home', about: 'About', experience: 'Experience', education: 'Education', projects: 'Projects', contact: 'Contact', language: 'Language',
    seeWork: 'See my work', cv: 'Download CV', portrait: 'Portrait of', example: 'example', logo: 'logo', dashboard: 'dashboard',
    howIWork: 'How I work',
    experienceIntro: 'Growth, business intelligence and finance: three angles on the same job, helping leaders decide with data.',
    educationIntro: 'Engineering foundations in modeling and optimization, specialized in data and business analytics.',
    projectsIntro: 'End-to-end case studies: the business question, what I built and what the business should do.',
    readCase: 'Read the case study', copy: 'Copy email', copied: 'Copied', copyFail: 'Select it to copy', outside: 'Outside work: ',
    allProjects: 'All projects', cover: 'Dashboard preview', deliverables: 'Deliverables', deliverablesIntro: 'Everything this project produced, ready to open.',
    preview: 'preview', question: 'The question', parts: 'Project parts', recommendations: 'Recommendations', did: 'What I did', found: 'What I found',
    exploreLive: 'Explore it live', exploreText: 'Filter by date, category and state in the interactive version.', openTableau: 'Open in Tableau Public',
    takeawaysIntro: 'Four decisions the analysis supports.', assumptions: 'Assumptions.', getInTouch: 'Get in touch', backToProjects: 'Back to projects',
    imageLabel: 'Dashboard image', close: 'Close', decimal: '.',
  },
  es: {
    home: 'Inicio', about: 'Sobre mí', experience: 'Experiencia', education: 'Educación', projects: 'Proyectos', contact: 'Contacto', language: 'Idioma',
    seeWork: 'Ver mi trabajo', cv: 'Descargar CV', portrait: 'Retrato de', example: 'ejemplo', logo: 'logo', dashboard: 'dashboard',
    howIWork: 'Cómo trabajo',
    experienceIntro: 'Growth, inteligencia de negocios y finanzas: tres ángulos de un mismo trabajo, ayudar a los líderes a decidir con datos.',
    educationIntro: 'Bases de ingeniería en modelado y optimización, con especialización en datos y analítica de negocios.',
    projectsIntro: 'Casos de estudio de principio a fin: la pregunta de negocio, lo que construí y lo que la empresa debería hacer.',
    readCase: 'Leer el caso de estudio', copy: 'Copiar correo', copied: 'Copiado', copyFail: 'Selecciónalo para copiar', outside: 'Fuera del trabajo: ',
    allProjects: 'Todos los proyectos', cover: 'Vista previa del dashboard', deliverables: 'Entregables', deliverablesIntro: 'Todo lo que produjo este proyecto, listo para abrir.',
    preview: 'vista previa', question: 'La pregunta', parts: 'Partes del proyecto', recommendations: 'Recomendaciones', did: 'Qué hice', found: 'Qué encontré',
    exploreLive: 'Explóralo en vivo', exploreText: 'Filtra por fecha, categoría y estado en la versión interactiva.', openTableau: 'Abrir en Tableau Public',
    takeawaysIntro: 'Cuatro decisiones que respalda el análisis.', assumptions: 'Supuestos.', getInTouch: 'Contáctame', backToProjects: 'Volver a proyectos',
    imageLabel: 'Imagen del dashboard', close: 'Cerrar', decimal: '.',
  },
  fr: {
    home: 'Accueil', about: 'À propos', experience: 'Expérience', education: 'Formation', projects: 'Projets', contact: 'Contact', language: 'Langue',
    seeWork: 'Voir mon travail', cv: 'Télécharger le CV', portrait: 'Portrait de', example: 'exemple', logo: 'logo', dashboard: 'tableau de bord',
    howIWork: 'Ma méthode',
    experienceIntro: 'Growth, business intelligence et finance : trois angles d’un même métier, aider les dirigeants à décider grâce aux données.',
    educationIntro: 'Des bases d’ingénieur en modélisation et en optimisation, avec une spécialisation en data et business analytics.',
    projectsIntro: 'Des études de cas de bout en bout : la question métier, ce que j’ai construit et ce que l’entreprise devrait faire.',
    readCase: 'Lire l’étude de cas', copy: 'Copier l’e-mail', copied: 'Copié', copyFail: 'Sélectionnez-le pour le copier', outside: 'En dehors du travail : ',
    allProjects: 'Tous les projets', cover: 'Aperçu du tableau de bord', deliverables: 'Livrables', deliverablesIntro: 'Tout ce que ce projet a produit, prêt à consulter.',
    preview: 'aperçu', question: 'La question', parts: 'Parties du projet', recommendations: 'Recommandations', did: 'Ce que j’ai fait', found: 'Ce que j’ai trouvé',
    exploreLive: 'Explorez-le en direct', exploreText: 'Filtrez par date, catégorie et État dans la version interactive.', openTableau: 'Ouvrir dans Tableau Public',
    takeawaysIntro: 'Quatre décisions étayées par l’analyse.', assumptions: 'Hypothèses.', getInTouch: 'Me contacter', backToProjects: 'Retour aux projets',
    imageLabel: 'Image du tableau de bord', close: 'Fermer', decimal: ',',
  },
};
let lang = 'en', t = UI.en;
const setLang = l => { lang = UI[l] ? l : 'en'; t = UI[lang]; };
// Pages in /es/ and /fr/ sit one folder down, so shared files need "../"
const rebase = html => lang === 'en' ? html : html.replace(/(src|href)="(assets\/)/g, '$1="../$2');
const number = v => typeof v === 'number' ? String(v).replace('.', t.decimal) : v;
const translationPath = path => path.replace(/\.yml$/, `.${lang}.yml`);
/* Puts a translation on top of the English content. Whatever is not translated (photo, links, images…) stays as in English.
   If a list has a different number of items than the English one, the English list is shown, so texts never get mixed up. */
function merge(base, tr, where = '') {
  if (tr === undefined || tr === null) return base;
  if (Array.isArray(base)) {
    if (!Array.isArray(tr) || tr.length !== base.length) { console.warn(`Translation (${lang}) of "${where}" does not match the English list; showing English.`); return base; }
    return base.map((b, i) => merge(b, tr[i], `${where}[${i}]`));
  }
  if (base && typeof base === 'object') {
    if (typeof tr !== 'object' || Array.isArray(tr)) return base;
    const o = { ...base };
    for (const k of Object.keys(tr)) o[k] = merge(base[k], tr[k], where ? `${where}.${k}` : k);
    return o;
  }
  return tr;
}
const houseIcon = '<svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 7.2 8 2.5l5.5 4.7M4 6.2v7.3h8V6.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const globeIcon = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M1.8 8h12.4M8 1.8c4 3.6 4 8.8 0 12.4M8 1.8c-4 3.6-4 8.8 0 12.4"/></svg>';
// file: the page this menu is on, "index.html" or "ecommerce.html"
function navHtml(site, file) {
  const up = lang === 'en' ? '' : '../';
  const links = ['about', 'experience', 'education', 'projects'].map(k => `<li><a href="index.html#${k}">${t[k]}</a></li>`).join('');
  const langs = Object.keys(LANGS).map(l => `<li><a href="${up}${l === 'en' ? '' : l + '/'}${file}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ''}>${LANGS[l]}</a></li>`).join('');
  return `<a class="brand" href="index.html#top">${brandHtml(site)}</a>
<ul class="menu"><li class="home"><a href="index.html#top" aria-label="${t.home}">${houseIcon}<span>${t.home}</span></a></li>${links}<li class="contact-link"><a class="cta" href="index.html#contact">${t.contact}</a></li></ul>
<details class="lang"><summary aria-label="${t.language}: ${LANGS[lang]}">${globeIcon}<span>${lang.toUpperCase()}</span></summary><ul>${langs}</ul></details>`;
}
const footHtml = (site, right) => `<div class="wrap"><span>© ${new Date().getFullYear()} ${esc(site.name)}</span><span>${right}</span></div>`;
// "Hello, I'm Jorge." -> two lines, last word in accent
function greeting(g) {
  const parts = String(g).split(/,\s*/);
  const last = parts.pop();
  const words = last.split(' ');
  const tail = words.pop();
  return [...parts.map(p => `<span>${esc(p)},</span>`), `<span>${esc(words.join(' '))} <em>${esc(tail)}</em></span>`].join('');
}
// Length of the longest greeting line: the headline size adapts to it, so it never runs over the photo
const longestLine = g => Math.max(...String(g).split(/,\s*/).map(l => l.length + 1));
// "A: b" -> "A:" + accent "b"
const escTitle = s => esc(s).replace(/e-commerce/gi, '<span class="nw">$&</span>'); // never split "e-commerce" in two lines
const accentAfterColon = s => { const i = String(s).indexOf(':'); return i < 0 ? escTitle(s) : `${escTitle(s.slice(0, i + 1))} <em>${escTitle(s.slice(i + 1).trim())}</em>`; };

/* ───────── home page ───────── */
function homeHtml(d) {
  const c = d.contact || {};
  const main = `
  <header class="hero" id="top"><div class="wrap">
    <div class="meta rise"><span><span class="dot"></span><b>${esc(d.role)}</b></span><span>${esc(d.location)}</span>${d.availability ? `<span>${esc(d.availability)}</span>` : ''}</div>
    <div class="stage">
      <div class="say">
        <h1 class="rise d1" style="--chars:${longestLine(d.greeting || d.name)}">${greeting(d.greeting || d.name)}</h1>
        <div class="intro rise d2">
          <p class="hl1">${fmt(d.headline)}</p>
          <p>${fmt(d.summary)}</p>
          <div class="btns">
            <a class="btn" href="#projects">${t.seeWork} ${arrow}</a>
            ${d.cv ? out(d.cv, t.cv) : ''}
          </div>
        </div>
      </div>
      <div class="portrait rise d3">${d.photo ? `<img src="${esc(d.photo)}" alt="${t.portrait} ${esc(d.name)}">` : `<span class="initials">${esc(d.initials)}</span>`}</div>
    </div>
    ${d.stats ? `<div class="stats">${d.stats.map(s => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : ''}
  </div></header>

  <section class="band" id="about"><div class="wrap">
    <div class="head"><h2>${t.howIWork}</h2><p>${fmt(d.about.intro)}</p></div>
    <div class="pillars">${d.about.pillars.map(p => `<article class="pillar">
      <div class="pic${/card-/.test(p.image || '') ? ' chart' : ''}">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}, ${t.example}" loading="lazy">` : ''}</div>
      <div class="body"><h3>${esc(p.name)}</h3><p>${fmt(p.text)}</p>${tags(p.tools)}</div></article>`).join('')}</div>
    <div class="skills">${d.skills.map(s => `<div><h4>${esc(s.group)}</h4>${tags(s.items)}</div>`).join('')}</div>
  </div></section>

  <section class="band dark" id="experience"><div class="wrap">
    <div class="head"><h2>${t.experience}</h2><p>${t.experienceIntro}</p></div>
    ${d.experience.map(j => `<article class="job">
      <div><div class="when">${esc(j.dates)}</div><h3>${esc(j.company)}</h3><div class="org">${esc(j.about)}</div></div>
      <div><div class="title">${esc(j.role)}</div><ul>${list(j.points)}</ul>
        ${j.metrics ? `<div class="metrics">${j.metrics.map(m => `<div class="metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''}
      </div></article>`).join('')}
  </div></section>

  <section class="band" id="education"><div class="wrap">
    <div class="head"><h2>${t.education}</h2><p>${t.educationIntro}</p></div>
    <div class="edu">${d.education.map(e => `<div class="card">${e.logo ? `<div class="logo"><img src="${esc(e.logo)}" alt="${esc(e.school)}, ${t.logo}"></div>` : ''}<div><div class="when">${esc(e.dates)} · ${esc(e.place)}</div><h3>${esc(e.school)}</h3><div class="deg">${esc(e.degree)}</div><p>${fmt(e.note)}</p></div></div>`).join('')}</div>
  </div></section>

  <section class="band" id="projects" style="padding-top:0"><div class="wrap">
    <div class="head"><h2>${t.projects}</h2><p>${t.projectsIntro}</p></div>
    ${d.projects.map(p => `<a class="proj" href="${esc(p.id)}.html">
      <div class="pic"><img src="${esc(p.image)}" alt="${esc(p.title)}, ${t.dashboard}"></div>
      <div class="txt">${tags(p.tags)}<h3>${escTitle(p.title)}</h3><p>${fmt(p.summary)}</p>
        ${p.result ? `<div class="res"><b>${esc(String(p.result).split(' ')[0])}</b><span>${esc(String(p.result).split(' ').slice(1).join(' '))}</span></div>` : ''}
        <span class="btn go">${t.readCase} ${arrow}</span></div>
    </a>`).join('')}
  </div></section>

  <section class="band dark ember contact" id="contact"><div class="wrap">
    <h2 style="--chars:${String(c.title || '').length}">${accentAfterSpace(c.title)}</h2>
    <p class="lead">${fmt(c.text)}</p>
    ${c.email ? `<div class="mail"><a class="big" href="mailto:${esc(c.email)}">${esc(c.email)}</a><button type="button" id="copy" data-email="${esc(c.email)}">${t.copy}</button></div>` : ''}
    <div class="socials">${c.linkedin ? out(c.linkedin, 'LinkedIn') : ''}${c.github ? out(c.github, 'GitHub') : ''}${d.cv ? out(d.cv, 'CV') : ''}</div>
  </div></section>`;
  return { title: `${d.name} · ${d.role}`, brand: brandHtml(d), main,
           foot: footHtml(d, d.interests ? t.outside + esc(d.interests) : '') };
}
// "Let's work together" -> last word in accent
function accentAfterSpace(t) { const w = String(t || '').split(' '); const l = w.pop(); return `${esc(w.join(' '))} <em>${esc(l)}</em>`; }

/* ───────── project page ───────── */
function bars(b) {
  const max = Math.max(...b.items.map(i => +i.value), 1);
  return `<div class="bars"><h4>${esc(b.title)}</h4>${b.items.map(i => `<div class="bar${i.best ? ' best' : ''}"><span>${esc(i.label)}</span><span class="t"><i data-w="${(+i.value / max * 100).toFixed(1)}" style="width:0"></i></span><span class="n">${esc(number(i.value))}${esc(b.unit || '')}</span></div>`).join('')}</div>`;
}
const figure = (src, cap) => `<figure><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy"><figcaption>${fmt(cap)}</figcaption></figure>`;
function visual(s) {
  const v = s.visual;
  if (!v) return s.bars ? bars(s.bars) : '';
  if (v.type === 'gallery') return `<div class="gallery">${v.images.map(i => `<button class="shot" type="button" data-src="${esc(i.src)}"><img src="${esc(i.src)}" alt="${esc(i.caption)}" loading="lazy"><span>${esc(i.caption)}</span></button>`).join('')}</div>
    ${v.url ? `<div class="tabcta dark ember"><div><strong>${t.exploreLive}</strong><p>${t.exploreText}</p></div>${out(v.url, t.openTableau, 'btn')}</div>` : ''}`;
  return `<div class="${s.bars ? 'vis-grid' : ''}">${figure(v.src, v.caption)}${s.bars ? bars(s.bars) : ''}</div>`;
}

function projectHtml(p, site) {
  const main = `
  <header class="p-hero dark ember"><div class="wrap">
    <a class="back" href="index.html#projects">← ${t.allProjects}</a>
    <h1 class="rise">${accentAfterColon(p.title)}</h1>
    <div class="p-top rise d1">
      <div><p class="lead">${fmt(p.subtitle)}</p>
        <div class="btns">${(p.links || []).map((l, i) => out(l.url, l.label, i ? 'btn ghost' : 'btn acc')).join('')}</div></div>
      <div class="facts">${p.facts.map(f => `<div><small>${esc(f.label)}</small>${esc(f.value)}</div>`).join('')}</div>
    </div>
    ${p.cover ? `<div class="cover rise d2"><img src="${esc(p.cover)}" alt="${t.cover}"></div>` : ''}
  </div></header>

  <div class="wrap"><div class="hl">${p.highlights.map(h => `<div><b>${esc(h.value)}</b><span>${fmt(h.label)}</span></div>`).join('')}</div></div>

  ${p.deliverables ? `<section class="band" id="deliverables" style="padding-bottom:0"><div class="wrap">
    <div class="head"><h2>${t.deliverables}</h2><p>${t.deliverablesIntro}</p></div>
    <div class="deliv">${p.deliverables.map(x => `<a class="dv" href="${esc(x.url)}" target="_blank" rel="noopener">
      <div class="dv-pic${x.image ? '' : ' code'}">${x.image ? `<img src="${esc(x.image)}" alt="${esc(x.name)}, ${t.preview}" loading="lazy">` : `<span>&lt;/&gt;</span>`}</div>
      <div class="dv-body"><small>${esc(x.kind)}</small><h3>${esc(x.name)}</h3><p>${fmt(x.text)}</p><span class="btn ghost">${esc(x.action)} ${ext}</span></div></a>`).join('')}</div>
  </div></section>` : ''}

  <section class="band"><div class="wrap"><div class="head" style="border:0;padding:0;margin:0;align-items:start">
    <h2>${t.question}</h2>
    <div><p class="quote">${esc(p.question.quote)}</p><p class="muted">${fmt(p.question.text)}</p></div>
  </div></div></section>

  <nav class="steps" aria-label="${t.parts}"><div class="wrap">${p.parts.map(s => `<a href="#${esc(s.id)}" data-id="${esc(s.id)}">${esc(s.name)}</a>`).join('')}<a href="#takeaways" data-id="takeaways">${t.recommendations}</a>${p.deliverables ? `<a href="#deliverables">${t.deliverables}</a>` : ''}</div></nav>

  ${p.parts.map(s => `<section class="part" id="${esc(s.id)}"><div class="wrap">
    <p class="part-word">${esc(s.name)}<span>.</span></p>
    <h2>${esc(s.question)}</h2>
    <p class="goal">${fmt(s.goal)}</p>
    <div class="cols">
      <div class="blk"><h3>${t.did}</h3><ul>${list(s.did)}</ul>${tags(s.tools)}</div>
      <div class="blk"><h3>${t.found}</h3><ul>${list(s.findings)}</ul></div>
    </div>
    <div class="vis">${visual(s)}</div>
    ${s.notebooks ? `<div class="nb">${s.notebooks.map(n => `<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.label)} ${ext}</a>`).join('')}</div>` : ''}
  </div></section>`).join('')}

  <section class="band dark ember" id="takeaways"><div class="wrap">
    <div class="head"><h2>${esc(p.takeaways.title)}</h2><p>${t.takeawaysIntro}</p></div>
    <div class="todo">${p.takeaways.items.map(t => { const m = String(t).match(/^\*\*(.+?)\*\*\s*(.*)$/); return `<div>${m ? `<strong>${esc(m[1])}</strong>${fmt(m[2])}` : fmt(t)}</div>`; }).join('')}</div>
    ${p.assumptions ? `<p class="note"><strong>${t.assumptions}</strong> ${fmt(p.assumptions)}</p>` : ''}
    <div class="btns" style="margin-top:32px"><a class="btn acc" href="index.html#contact">${t.getInTouch} ${arrow}</a><a class="btn ghost" href="index.html#projects">${t.backToProjects}</a></div>
  </div></section>
  <div class="lightbox" id="lb" role="dialog" aria-modal="true" aria-label="${t.imageLabel}"><button type="button">${t.close}</button><img alt=""></div>`;
  return { title: `${p.title} · ${site.name}`, brand: brandHtml(site), main,
           foot: footHtml(site, `<a href="index.html">${t.home}</a>`) };
}

const render = { hashText, LANGS, setLang, merge, rebase, translationPath, nav: navHtml, home: homeHtml, project: projectHtml, plain: s => String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') };
if (typeof module !== 'undefined' && module.exports) { module.exports = render; return; }

/* ───────── browser: interactions ───────── */
function enhanceCommon() {
  const n = document.querySelector('.nav');
  const on = () => n.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', on, { passive: true }); on();
  const menu = document.querySelector('.lang');
  if (!menu) return;
  // Changing language keeps the reader in the same section
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { a.hash = location.hash; }));
  addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
}
function enhanceHome() {
  const b = document.getElementById('copy');
  if (b) b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.email); b.textContent = t.copied; }
    catch { b.textContent = t.copyFail; }
    setTimeout(() => b.textContent = t.copy, 2200);
  });
}
function enhanceProject() {

  const lb = document.getElementById('lb'), lbi = lb.querySelector('img');
  const close = () => lb.classList.remove('open');
  document.querySelectorAll('.shot').forEach(s => s.addEventListener('click', () => { lbi.src = s.dataset.src; lbi.alt = s.textContent.trim(); lb.classList.add('open'); lb.querySelector('button').focus(); }));
  lb.addEventListener('click', e => { if (e.target !== lbi) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  const grow = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('i[data-w]').forEach(i => i.style.width = i.dataset.w + '%'); grow.unobserve(e.target); } }), { threshold: .3 });
  document.querySelectorAll('.bars').forEach(b => grow.observe(b));
  const links = [...document.querySelectorAll('.steps a')];
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.dataset.id === e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.part, #takeaways').forEach(s => spy.observe(s));
}


async function start() {
  const app = document.getElementById('app');
  const id = document.body.dataset.project;
  setLang(document.documentElement.lang);
  const english = id ? [`content/projects/${id}.yml`, 'content/site.yml'] : ['content/site.yml'];
  try {
    const up = lang === 'en' ? '' : '../';
    const paths = lang === 'en' ? english : [...english, ...english.map(translationPath)];
    const texts = await Promise.all(paths.map(async (path, i) => {
      const r = await fetch(up + path, { cache: 'no-cache' });
      if (r.status === 404 && i >= english.length) return ''; // not translated yet: English text
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.text();
    }));
    // The HTML was built from these same files: keep it as it is.
    if (app.dataset.hash !== hashText(texts.join('\n'))) {
      const docs = texts.map(x => jsyaml.load(x));
      const data = english.map((_, i) => merge(docs[i], docs[i + english.length]));
      const page = id ? projectHtml(data[0], data[1]) : homeHtml(data[0]);
      document.title = page.title;
      document.querySelector('.brand').innerHTML = page.brand;
      app.innerHTML = rebase(page.main);
      document.getElementById('foot').innerHTML = rebase(page.foot);
      if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
    }
  } catch (e) {
    console.error(e);
    if (!app.dataset.hash) app.innerHTML = `<div class="wrap loading">Something went wrong loading this page.<br><small>${esc(e.message)}</small></div>`;
  }
  enhanceCommon();
  (id ? enhanceProject : enhanceHome)();
}
window.addEventListener('DOMContentLoaded', start);
})();
