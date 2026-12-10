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
const brandHtml = site => { const [first, ...rest] = String(site.name).split(' '); return `${esc(first)} ${esc(rest.join(' '))}<i>.</i>`; };
const footHtml = (site, right) => `<div class="wrap"><span>© ${new Date().getFullYear()} ${esc(site.name)}</span><span>${right}</span></div>`;
// "Hello, I'm Jorge." -> two lines, last word in accent
function greeting(g) {
  const parts = String(g).split(/,\s*/);
  const last = parts.pop();
  const words = last.split(' ');
  const tail = words.pop();
  return [...parts.map(p => `<span>${esc(p)},</span>`), `<span>${esc(words.join(' '))} <em>${esc(tail)}</em></span>`].join('');
}
// "A: b" -> "A:" + accent "b"
const accentAfterColon = t => { const i = String(t).indexOf(':'); return i < 0 ? esc(t) : `${esc(t.slice(0, i + 1))} <em>${esc(t.slice(i + 1).trim())}</em>`; };

/* ───────── home page ───────── */
function homeHtml(d) {
  const c = d.contact || {};
  const main = `
  <header class="hero" id="top"><div class="wrap">
    <div class="meta rise"><span><span class="dot"></span><b>${esc(d.role)}</b></span><span>${esc(d.location)}</span>${d.availability ? `<span>${esc(d.availability)}</span>` : ''}</div>
    <div class="stage">
      <div>
        <h1 class="rise d1">${greeting(d.greeting || d.name)}</h1>
        <div class="intro rise d2">
          <p class="hl1">${fmt(d.headline)}</p>
          <p>${fmt(d.summary)}</p>
          <div class="btns">
            <a class="btn" href="#projects">See my work ${arrow}</a>
            ${d.cv ? out(d.cv, 'Download CV') : ''}
          </div>
        </div>
      </div>
      <div class="portrait rise d3">${d.photo ? `<img src="${esc(d.photo)}" alt="Portrait of ${esc(d.name)}">` : `<span class="initials">${esc(d.initials)}</span>`}</div>
    </div>
    ${d.stats ? `<div class="stats">${d.stats.map(s => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : ''}
  </div></header>

  <section class="band" id="about"><div class="wrap">
    <div class="head"><h2>How I work</h2><p>${fmt(d.about.intro)}</p></div>
    <div class="pillars">${d.about.pillars.map(p => `<article class="pillar">
      <div class="pic${/card-/.test(p.image || '') ? ' chart' : ''}">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)} example" loading="lazy">` : ''}</div>
      <div class="body"><h3>${esc(p.name)}</h3><p>${fmt(p.text)}</p>${tags(p.tools)}</div></article>`).join('')}</div>
    <div class="skills">${d.skills.map(s => `<div><h4>${esc(s.group)}</h4>${tags(s.items)}</div>`).join('')}</div>
  </div></section>

  <section class="band dark" id="experience"><div class="wrap">
    <div class="head"><h2>Experience</h2><p>Growth, business intelligence and finance: three angles on the same job, helping leaders decide with data.</p></div>
    ${d.experience.map(j => `<article class="job">
      <div><div class="when">${esc(j.dates)}</div><h3>${esc(j.company)}</h3><div class="org">${esc(j.about)}</div></div>
      <div><div class="title">${esc(j.role)}</div><ul>${list(j.points)}</ul>
        ${j.metrics ? `<div class="metrics">${j.metrics.map(m => `<div class="metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''}
      </div></article>`).join('')}
  </div></section>

  <section class="band" id="education"><div class="wrap">
    <div class="head"><h2>Education</h2><p>Engineering foundations in modeling and optimization, specialized in data and business analytics.</p></div>
    <div class="edu">${d.education.map(e => `<div class="card">${e.logo ? `<div class="logo"><img src="${esc(e.logo)}" alt="${esc(e.school)} logo"></div>` : ''}<div><div class="when">${esc(e.dates)} · ${esc(e.place)}</div><h3>${esc(e.school)}</h3><div class="deg">${esc(e.degree)}</div><p>${fmt(e.note)}</p></div></div>`).join('')}</div>
  </div></section>

  <section class="band" id="projects" style="padding-top:0"><div class="wrap">
    <div class="head"><h2>Projects</h2><p>End-to-end case studies: the business question, what I built and what the business should do.</p></div>
    ${d.projects.map(p => `<a class="proj" href="${esc(p.id)}.html">
      <div class="pic"><img src="${esc(p.image)}" alt="${esc(p.title)} dashboard"></div>
      <div class="txt">${tags(p.tags)}<h3>${esc(p.title)}</h3><p>${fmt(p.summary)}</p>
        ${p.result ? `<div class="res"><b>${esc(String(p.result).split(' ')[0])}</b><span>${esc(String(p.result).split(' ').slice(1).join(' '))}</span></div>` : ''}
        <span class="btn go">Read the case study ${arrow}</span></div>
    </a>`).join('')}
  </div></section>

  <section class="band dark ember contact" id="contact"><div class="wrap">
    <h2>${accentAfterSpace(c.title)}</h2>
    <p class="lead">${fmt(c.text)}</p>
    ${c.email ? `<div class="mail"><a class="big" href="mailto:${esc(c.email)}">${esc(c.email)}</a><button type="button" id="copy" data-email="${esc(c.email)}">Copy email</button></div>` : ''}
    <div class="socials">${c.linkedin ? out(c.linkedin, 'LinkedIn') : ''}${c.github ? out(c.github, 'GitHub') : ''}${d.cv ? out(d.cv, 'CV') : ''}</div>
  </div></section>`;
  return { title: `${d.name} · ${d.role}`, brand: brandHtml(d), main,
           foot: footHtml(d, d.interests ? 'Outside work: ' + esc(d.interests) : '') };
}
// "Let's work together" -> last word in accent
function accentAfterSpace(t) { const w = String(t || '').split(' '); const l = w.pop(); return `${esc(w.join(' '))} <em>${esc(l)}</em>`; }

/* ───────── project page ───────── */
function bars(b) {
  const max = Math.max(...b.items.map(i => +i.value), 1);
  return `<div class="bars"><h4>${esc(b.title)}</h4>${b.items.map(i => `<div class="bar${i.best ? ' best' : ''}"><span>${esc(i.label)}</span><span class="t"><i data-w="${(+i.value / max * 100).toFixed(1)}" style="width:0"></i></span><span class="n">${esc(i.value)}${esc(b.unit || '')}</span></div>`).join('')}</div>`;
}
const figure = (src, cap) => `<figure><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy"><figcaption>${fmt(cap)}</figcaption></figure>`;
function visual(s) {
  const v = s.visual;
  if (!v) return s.bars ? bars(s.bars) : '';
  if (v.type === 'gallery') return `<div class="gallery">${v.images.map(i => `<button class="shot" type="button" data-src="${esc(i.src)}"><img src="${esc(i.src)}" alt="${esc(i.caption)}" loading="lazy"><span>${esc(i.caption)}</span></button>`).join('')}</div>
    ${v.url ? `<div class="tabcta dark ember"><div><strong>Explore it live</strong><p>Filter by date, category and state in the interactive version.</p></div>${out(v.url, 'Open in Tableau Public', 'btn')}</div>` : ''}`;
  return `<div class="${s.bars ? 'vis-grid' : ''}">${figure(v.src, v.caption)}${s.bars ? bars(s.bars) : ''}</div>`;
}

function projectHtml(p, site) {
  const main = `
  <header class="p-hero dark ember"><div class="wrap">
    <a class="back" href="index.html#projects">← All projects</a>
    <h1 class="rise">${accentAfterColon(p.title)}</h1>
    <div class="p-top rise d1">
      <div><p class="lead">${fmt(p.subtitle)}</p>
        <div class="btns">${(p.links || []).map((l, i) => out(l.url, l.label, i ? 'btn ghost' : 'btn acc')).join('')}</div></div>
      <div class="facts">${p.facts.map(f => `<div><small>${esc(f.label)}</small>${esc(f.value)}</div>`).join('')}</div>
    </div>
    ${p.cover ? `<div class="cover rise d2"><img src="${esc(p.cover)}" alt="Dashboard preview"></div>` : ''}
  </div></header>

  <div class="wrap"><div class="hl">${p.highlights.map(h => `<div><b>${esc(h.value)}</b><span>${fmt(h.label)}</span></div>`).join('')}</div></div>

  ${p.deliverables ? `<section class="band" id="deliverables" style="padding-bottom:0"><div class="wrap">
    <div class="head"><h2>Deliverables</h2><p>Everything this project produced, ready to open.</p></div>
    <div class="deliv">${p.deliverables.map(x => `<a class="dv" href="${esc(x.url)}" target="_blank" rel="noopener">
      <div class="dv-pic${x.image ? '' : ' code'}">${x.image ? `<img src="${esc(x.image)}" alt="${esc(x.name)} preview" loading="lazy">` : `<span>&lt;/&gt;</span>`}</div>
      <div class="dv-body"><small>${esc(x.kind)}</small><h3>${esc(x.name)}</h3><p>${fmt(x.text)}</p><span class="btn ghost">${esc(x.action)} ${ext}</span></div></a>`).join('')}</div>
  </div></section>` : ''}

  <section class="band"><div class="wrap"><div class="head" style="border:0;padding:0;margin:0;align-items:start">
    <h2>The question</h2>
    <div><p class="quote">${esc(p.question.quote)}</p><p class="muted">${fmt(p.question.text)}</p></div>
  </div></div></section>

  <nav class="steps" aria-label="Project parts"><div class="wrap">${p.parts.map(s => `<a href="#${esc(s.id)}" data-id="${esc(s.id)}">${esc(s.name)}</a>`).join('')}<a href="#takeaways" data-id="takeaways">Recommendations</a>${p.deliverables ? '<a href="#deliverables">Deliverables</a>' : ''}</div></nav>

  ${p.parts.map(s => `<section class="part" id="${esc(s.id)}"><div class="wrap">
    <p class="part-word">${esc(s.name)}<span>.</span></p>
    <h2>${esc(s.question)}</h2>
    <p class="goal">${fmt(s.goal)}</p>
    <div class="cols">
      <div class="blk"><h3>What I did</h3><ul>${list(s.did)}</ul>${tags(s.tools)}</div>
      <div class="blk"><h3>What I found</h3><ul>${list(s.findings)}</ul></div>
    </div>
    <div class="vis">${visual(s)}</div>
    ${s.notebooks ? `<div class="nb">${s.notebooks.map(n => `<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.label)} ${ext}</a>`).join('')}</div>` : ''}
  </div></section>`).join('')}

  <section class="band dark ember" id="takeaways"><div class="wrap">
    <div class="head"><h2>${esc(p.takeaways.title)}</h2><p>Four decisions the analysis supports.</p></div>
    <div class="todo">${p.takeaways.items.map(t => { const m = String(t).match(/^\*\*(.+?)\*\*\s*(.*)$/); return `<div>${m ? `<strong>${esc(m[1])}</strong>${fmt(m[2])}` : fmt(t)}</div>`; }).join('')}</div>
    ${p.assumptions ? `<p class="note"><strong>Assumptions.</strong> ${fmt(p.assumptions)}</p>` : ''}
    <div class="btns" style="margin-top:32px"><a class="btn acc" href="index.html#contact">Get in touch ${arrow}</a><a class="btn ghost" href="index.html#projects">Back to projects</a></div>
  </div></section>
  <div class="lightbox" id="lb" role="dialog" aria-modal="true" aria-label="Dashboard image"><button type="button">Close</button><img alt=""></div>`;
  return { title: `${p.title} · ${site.name}`, brand: brandHtml(site), main,
           foot: footHtml(site, '<a href="index.html">Home</a>') };
}

const render = { hashText, home: homeHtml, project: projectHtml, plain: s => String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') };
if (typeof module !== 'undefined' && module.exports) { module.exports = render; return; }

/* ───────── browser: interactions ───────── */
function enhanceCommon() {
  const n = document.querySelector('.nav');
  const on = () => n.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', on, { passive: true }); on();
}
function enhanceHome() {
  const b = document.getElementById('copy');
  if (b) b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.email); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select it to copy'; }
    setTimeout(() => b.textContent = 'Copy email', 2200);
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
  const paths = id ? [`content/projects/${id}.yml`, 'content/site.yml'] : ['content/site.yml'];
  try {
    const texts = await Promise.all(paths.map(async path => {
      const r = await fetch(path, { cache: 'no-cache' });
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.text();
    }));
    // The HTML was built from these same files: keep it as it is.
    if (app.dataset.hash !== hashText(texts.join('\n'))) {
      const data = texts.map(t => jsyaml.load(t));
      const page = id ? projectHtml(data[0], data[1]) : homeHtml(data[0]);
      document.title = page.title;
      document.querySelector('.brand').innerHTML = page.brand;
      app.innerHTML = page.main;
      document.getElementById('foot').innerHTML = page.foot;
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
