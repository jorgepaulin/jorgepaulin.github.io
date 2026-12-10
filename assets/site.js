/* Renders the pages from the YAML files in /content. You should not need to edit this file. */
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// **bold** and [text](url) inside content text
const fmt = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[\w./#-]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
const list = a => (a || []).map(x => `<li>${fmt(x)}</li>`).join('');
const tags = a => `<div class="tags">${(a || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
const arrow = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const ICONS = {
  diagnose: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="11" fill="#eaf4f8"/><rect x="11" y="22" width="5" height="11" rx="1.5" fill="#0a2230"/><rect x="19.5" y="15" width="5" height="18" rx="1.5" fill="#0a2230"/><rect x="28" y="11" width="5" height="22" rx="1.5" fill="#e8505b"/></svg>',
  predict: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="11" fill="#eaf4f8"/><path d="M10 29l6-6 5 3 6-8" fill="none" stroke="#0a2230" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 18l7-5" fill="none" stroke="#e8505b" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2.5 3"/><circle cx="34" cy="13" r="2.4" fill="#e8505b"/></svg>',
  optimize: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="11" fill="#eaf4f8"/><path d="M9 32c5-14 9-18 13-18s8 6 13 11" fill="none" stroke="#0a2230" stroke-width="2.4" stroke-linecap="round"/><circle cx="22" cy="14" r="3.4" fill="#e8505b"/><path d="M22 18v14" stroke="#e8505b" stroke-width="1.6" stroke-dasharray="2 2.5"/></svg>'
};
const icon = name => ICONS[String(name).toLowerCase()] || ICONS.diagnose;

async function load(path) {
  const r = await fetch(path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return jsyaml.load(await r.text());
}
function fail(el, e) {
  el.innerHTML = `<div class="wrap loading">Something went wrong loading this page.<br><small>${esc(e.message)}</small></div>`;
  console.error(e);
}
function navShadow() {
  const n = document.querySelector('.nav');
  const on = () => n && n.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', on, { passive: true }); on();
}

/* hero picture: portrait with three analysis panels */
function heroArt(d) {
  const photo = d.photo
    ? `<image href="${esc(d.photo)}" x="150" y="20" width="330" height="412" preserveAspectRatio="xMidYMid slice" clip-path="url(#pc)"/>`
    : `<rect x="150" y="20" width="330" height="412" rx="26" fill="#0a2230"/><text x="315" y="250" text-anchor="middle" font-family="Space Grotesk" font-size="96" fill="#fff">${esc(d.initials || '')}</text>`;
  const card = (x, y, label, body, cls) => `<g transform="translate(${x} ${y})"><g class="rise">
      <rect width="196" height="112" rx="14" fill="#0a2230" opacity=".07" transform="translate(4 8)"/>
      <rect width="196" height="112" rx="14" fill="#fff" stroke="#dbe6eb"/>
      <text x="16" y="26" font-family="Inter" font-size="13" font-weight="600" fill="#0a2230">${label}</text>${body}</g></g>`;
  const bars = [18, 30, 24, 42, 36, 52].map((h, i) => `<rect x="${16 + i * 28}" y="${96 - h}" width="18" height="${h}" rx="3" fill="${i === 5 ? '#e8505b' : '#9fb3bf'}"/>`).join('');
  const pred = `<path d="M16 86 L46 72 L74 78 L102 60 L118 64" fill="none" stroke="#0a2230" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M118 64 L150 44 L180 50 L180 76 L150 70 L118 64Z" fill="#e8505b" opacity=".14"/>
      <path d="M118 64 L150 56 L180 62" fill="none" stroke="#e8505b" stroke-width="2.4" stroke-dasharray="5 4"/>`;
  const opt = `<path d="M16 96 C50 40, 80 40, 100 42 S150 56, 180 80" fill="none" stroke="#0a2230" stroke-width="2.4"/>
      <line x1="96" y1="42" x2="96" y2="98" stroke="#e8505b" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="96" cy="42" r="6" fill="#e8505b"/>`;
  return `<svg class="hero-art" viewBox="0 0 520 470" role="img" aria-label="${esc(d.name)}: diagnose, predict and optimize">
    <defs><clipPath id="pc"><rect x="150" y="20" width="330" height="412" rx="26"/></clipPath></defs>
    <rect x="166" y="40" width="330" height="412" rx="26" fill="#d6eaf2"/>
    ${photo}
    ${card(8, 40, 'Diagnose', bars)}
    ${card(30, 182, 'Predict', pred)}
    ${card(8, 324, 'Optimize', opt)}
  </svg>`;
}

/* ───────── home page ───────── */
async function home() {
  const root = document.getElementById('app');
  let d;
  try { d = await load('content/site.yml'); } catch (e) { return fail(root, e); }
  document.title = `${d.name} · ${d.role}`;
  document.querySelector('.brand').innerHTML = `<i>${esc(d.initials)}</i>${esc(d.name)}`;
  const c = d.contact || {};
  root.innerHTML = `
  <header class="hero" id="top"><div class="wrap">
    <div>
      <div class="role"><span class="avatar">${d.photo ? `<img src="${esc(d.photo)}" alt="">` : esc(d.initials)}</span>${esc(d.role)}</div>
      <h1>${esc(d.name)}</h1>
      <p class="headline">${fmt(d.headline)}</p>
      <p class="summary">${fmt(d.summary)}</p>
      <div class="btns">
        <a class="btn" href="#projects">See my work ${arrow}</a>
        ${d.cv ? `<a class="btn ghost" href="${esc(d.cv)}" target="_blank" rel="noopener">Download CV</a>` : ''}
        ${c.linkedin ? `<a class="btn ghost" href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}
      </div>
      <div class="chips"><span class="chip">${esc(d.location)}</span>${d.availability ? `<span class="chip">${esc(d.availability)}</span>` : ''}</div>
    </div>
    <div>${heroArt(d)}</div>
  </div></header>

  <section class="band" id="about"><div class="wrap">
    <div class="sec-head"><h2>How I work</h2><p>${fmt(d.about.intro)}</p></div>
    <div class="pillars">${d.about.pillars.map(p => `<div class="pillar">${icon(p.name)}<h3>${esc(p.name)}</h3><p>${fmt(p.text)}</p>${tags(p.tools)}</div>`).join('')}</div>
    <div class="skills">${d.skills.map(s => `<div><h3>${esc(s.group)}</h3>${tags(s.items)}</div>`).join('')}</div>
  </div></section>

  <section class="band ice" id="experience"><div class="wrap">
    <div class="sec-head"><h2>Experience</h2><p>Growth, business intelligence and finance: three angles on the same job, helping leaders decide with data.</p></div>
    ${d.experience.map(j => `<article class="job">
      <div><div class="when">${esc(j.dates)}</div><h3>${esc(j.company)}</h3><div class="org">${esc(j.about)}</div></div>
      <div><div class="title">${esc(j.role)}</div><ul>${list(j.points)}</ul>
        ${j.metrics ? `<div class="metrics">${j.metrics.map(m => `<div class="metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''}
      </div></article>`).join('')}
  </div></section>

  <section class="band" id="education"><div class="wrap">
    <div class="sec-head"><h2>Education</h2><p>Engineering foundations in modeling and optimization, specialized in data and business analytics.</p></div>
    <div class="edu">${d.education.map(e => `<div class="card"><div class="when">${esc(e.dates)} · ${esc(e.place)}</div><h3>${esc(e.school)}</h3><div class="deg">${esc(e.degree)}</div><p>${fmt(e.note)}</p></div>`).join('')}</div>
  </div></section>

  <section class="band ice" id="projects"><div class="wrap">
    <div class="sec-head"><h2>Projects</h2><p>End-to-end case studies: the business question, what I built and what the business should do.</p></div>
    <div class="projects">${d.projects.map(p => `<a class="proj" href="${esc(p.id)}.html">
      <div class="pic"><img src="${esc(p.image)}" alt=""></div>
      <div class="txt">${tags(p.tags)}<h3>${esc(p.title)}</h3><p>${fmt(p.summary)}</p>${p.result ? `<div class="res">${esc(p.result)}</div>` : ''}<span class="go">Read the case study ${arrow}</span></div>
    </a>`).join('')}</div>
  </div></section>

  <section class="band contact" id="contact"><div class="wrap">
    <div><h2>${esc(c.title)}</h2><p>${fmt(c.text)}</p></div>
    <div class="clist">
      ${c.email ? `<div class="crow"><div><small>Email</small><a class="v" href="mailto:${esc(c.email)}">${esc(c.email)}</a></div><button type="button" id="copy">Copy</button></div>` : ''}
      ${c.linkedin ? `<a class="crow" href="${esc(c.linkedin)}" target="_blank" rel="noopener"><div><small>LinkedIn</small><span class="v">${esc(d.name)}</span></div></a>` : ''}
      ${c.github ? `<a class="crow" href="${esc(c.github)}" target="_blank" rel="noopener"><div><small>GitHub</small><span class="v">${esc(c.github.replace(/^https?:\/\/(www\.)?/, ''))}</span></div></a>` : ''}
    </div>
  </div></section>`;
  document.getElementById('foot').innerHTML = `<div class="wrap"><span>© ${new Date().getFullYear()} ${esc(d.name)}</span><span>${d.interests ? 'Outside work: ' + esc(d.interests) : ''}</span></div>`;
  const b = document.getElementById('copy');
  if (b) b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(c.email); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select it above'; }
    setTimeout(() => b.textContent = 'Copy', 2200);
  });
  navShadow();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

/* ───────── project page ───────── */
function tableau(v) {
  const style = v.image ? ` style="background-image:url('${esc(v.image)}')"` : '';
  return `<div class="tab${v.image ? ' has-img' : ''}" id="tab"${style}><div>
    ${icon('diagnose')}
    <h3 style="margin-top:14px">Interactive dashboard</h3><p>${esc(v.caption)}</p>
    <div class="btns" style="justify-content:center">
      <button class="btn" type="button" id="loadtab">Load it here</button>
      <a class="btn ghost" href="${esc(v.url)}" target="_blank" rel="noopener">Open in Tableau Public</a>
    </div></div></div>`;
}
function bars(b) {
  const max = Math.max(...b.items.map(i => +i.value), 1);
  return `<div class="bars"><h4>${esc(b.title)}</h4>${b.items.map(i => `<div class="bar${i.best ? ' best' : ''}"><span>${esc(i.label)}</span><span class="t"><i data-w="${(+i.value / max * 100).toFixed(1)}" style="width:0"></i></span><span class="n">${esc(i.value)}${esc(b.unit || '')}</span></div>`).join('')}</div>`;
}
function figure(src, cap) { return `<figure><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy"><figcaption>${fmt(cap)}</figcaption></figure>`; }

async function project() {
  const root = document.getElementById('app');
  const id = document.body.dataset.project;
  let p, site;
  try { [p, site] = await Promise.all([load(`content/projects/${id}.yml`), load('content/site.yml')]); } catch (e) { return fail(root, e); }
  document.title = `${p.title} · ${site.name}`;
  document.querySelector('.brand').innerHTML = `<i>${esc(site.initials)}</i>${esc(site.name)}`;
  root.innerHTML = `
  <header class="p-hero"><div class="wrap">
    <a class="back" href="index.html#projects">← All projects</a>
    <h1>${esc(p.title)}</h1>
    <p class="lead">${fmt(p.subtitle)}</p>
    <div class="btns">${(p.links || []).map((l, i) => `<a class="btn${i ? ' ghost' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${i ? '' : arrow}</a>`).join('')}</div>
    <div class="facts">${p.facts.map(f => `<div><small>${esc(f.label)}</small>${esc(f.value)}</div>`).join('')}</div>
  </div></header>
  <div class="wrap"><div class="hl">${p.highlights.map(h => `<div><b>${esc(h.value)}</b><span>${fmt(h.label)}</span></div>`).join('')}</div></div>

  <section class="band"><div class="wrap"><div class="sec-head" style="margin:0;align-items:start">
    <h2>The question</h2>
    <div><p class="quote">${esc(p.question.quote)}</p><p class="muted">${fmt(p.question.text)}</p></div>
  </div></div></section>

  <nav class="steps" aria-label="Project parts"><div class="wrap">${p.parts.map(s => `<a href="#${esc(s.id)}" data-id="${esc(s.id)}">${icon(s.id)}${esc(s.name)}</a>`).join('')}<a href="#takeaways" data-id="takeaways">Recommendations</a></div></nav>

  ${p.parts.map(s => `<section class="part" id="${esc(s.id)}"><div class="wrap">
    <div class="part-head">${icon(s.id)}<span>${esc(s.name)}</span></div>
    <h2>${esc(s.question)}</h2>
    <p class="goal">${fmt(s.goal)}</p>
    <div class="cols">
      <div class="blk"><h3>What I did</h3><ul>${list(s.did)}</ul>${tags(s.tools)}</div>
      <div class="blk"><h3>What I found</h3><ul>${list(s.findings)}</ul></div>
    </div>
    <div class="vis">${
      s.visual?.type === 'tableau'
        ? tableau(s.visual) + (s.extra_image ? `<div style="margin-top:18px">${figure(s.extra_image.src, s.extra_image.caption)}</div>` : '')
        : `<div class="${s.bars ? 'vis-grid' : ''}">${s.visual ? figure(s.visual.src, s.visual.caption) : ''}${s.bars ? bars(s.bars) : ''}</div>`
    }</div>
    ${s.notebooks ? `<div class="nb">${s.notebooks.map(n => `<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.label)} ${arrow}</a>`).join('')}</div>` : ''}
  </div></section>`).join('')}

  <section class="band ice" id="takeaways"><div class="wrap">
    <h2>${esc(p.takeaways.title)}</h2>
    <div class="todo">${p.takeaways.items.map(t => { const m = String(t).match(/^\*\*(.+?)\*\*\s*(.*)$/); return `<div>${m ? `<strong>${esc(m[1])}</strong>${fmt(m[2])}` : fmt(t)}</div>`; }).join('')}</div>
    ${p.assumptions ? `<p class="note"><strong>Assumptions.</strong> ${fmt(p.assumptions)}</p>` : ''}
    <div class="btns" style="margin-top:30px"><a class="btn" href="index.html#contact">Get in touch ${arrow}</a><a class="btn ghost" href="index.html#projects">Back to projects</a></div>
  </div></section>`;
  document.getElementById('foot').innerHTML = `<div class="wrap"><span>© ${new Date().getFullYear()} ${esc(site.name)}</span><a href="index.html">Home</a></div>`;

  const lt = document.getElementById('loadtab');
  if (lt) lt.addEventListener('click', () => {
    const v = p.parts.find(s => s.visual?.type === 'tableau').visual;
    const t = document.getElementById('tab');
    t.className = 'tab live'; t.removeAttribute('style');
    t.innerHTML = `<iframe src="${esc(v.url)}?:showVizHome=no&:embed=true&:toolbar=yes" title="Tableau dashboard" loading="lazy" allowfullscreen></iframe>`;
  });
  // animate bars when visible, highlight current part in the step nav
  const grow = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('i[data-w]').forEach(i => i.style.width = i.dataset.w + '%'); grow.unobserve(e.target); } }), { threshold: .3 });
  document.querySelectorAll('.bars').forEach(b => grow.observe(b));
  const links = [...document.querySelectorAll('.steps a')];
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.dataset.id === e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.part, #takeaways').forEach(s => spy.observe(s));
  navShadow();
}

window.addEventListener('DOMContentLoaded', () => (document.body.dataset.project ? project : home)());
}
