const iconPaths = {
  arrow: '<path d="M7 17 17 7M7 7h10v10"/>', down: '<path d="M12 5v14m-7-7 7 7 7-7"/>',
  check: '<path d="m5 12 4 4L19 6"/>', code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6m6-16-4 20"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 22a10 10 0 1 1 10-10c0 1.7-1.3 3-3 3h-1.8c-.9 0-1.5.9-1.1 1.7.8 1.7-.5 3.3-2.1 3.3H12Z"/>',
  network: '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="m10.5 7.7-4 8.6m7-8.6 4 8.6M8 19h8"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', close: '<path d="m18 6-12 12M6 6l12 12"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>', shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  spark: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3ZM5 3v4m-2-2h4m12 12v4m-2-2h4"/>',
  workflow: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M10 6h4a2 2 0 0 1 2 2v6m-5 3H9a2 2 0 0 1-2-2v-5"/>'
};
const icon = (name, cls = '') => `<svg class="${cls}" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.spark}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const safeWebUrl = value => {
  if (typeof value !== 'string' || !value.trim()) return '';
  try { const url = new URL(value, location.href); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
};
const safeImageUrl = value => typeof value === 'string' && /^data:image\/(?:jpeg|png|webp);base64,/i.test(value) ? value : safeWebUrl(value);

function projectVisual(type = '') {
  return `<div class="project-visual ${esc(type)}" aria-hidden="true"><div class="mock-top"><span></span><span></span><span></span><i>workspace / overview</i></div><div class="mock-body"><div class="mock-side"><b></b><b></b><b></b><b></b></div><div class="mock-content"><div class="mock-heading"></div><div class="mock-stats"><b></b><b></b><b></b></div><div class="mock-chart">${'<span></span>'.repeat(8)}</div><div class="mock-lines"><i></i><i></i><i></i></div></div></div><div class="visual-glow"></div></div>`;
}

function render(content) {
  const draftPreview = new URLSearchParams(location.search).get('preview') === 'draft';
  const company = content.company || {};
  const services = content.services || [];
  const process = content.process || [];
  const about = content.about || { items: [] };
  const projects = content.projects || [];
  const serviceIcons = ['code', 'layers', 'workflow', 'network', 'palette', 'spark'];
  const socialLink = (label, url, glyph) => url ? `<a href="${esc(safeWebUrl(url))}" target="_blank" rel="noopener noreferrer"><span>${icon(glyph)}</span><div><small>${label}</small><b>${label === 'GITHUB' ? 'Explore our code' : 'Connect with us'}</b></div>${icon('arrow')}</a>` : '';

  const root = document.querySelector('#root');
  if (draftPreview) root.classList.add('draft-preview');
  root.innerHTML = `${draftPreview ? '<aside class="preview-banner" role="status">Previewing your saved draft on this device. <a href="./admin.html">Return to editor ↗</a></aside>' : ''}
    <header class="header"><a class="brand brand-image" href="#home" aria-label="Sympolab home"><img src="./sympolab_logo.jpg" alt="Sympolab — Products. Services. Growth."></a>
      <nav id="primary-navigation" class="nav" aria-label="Main navigation"><a href="#services">Services</a><a href="#projects">Projects</a><a href="#process">Process</a><a href="#about">About</a><a class="nav-contact" href="#contact">Let's talk ${icon('arrow')}</a></nav>
      <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="primary-navigation">${icon('menu')}</button>
    </header>
    <main>
      <section class="hero section-wrap" id="home"><div class="hero-copy"><div class="eyebrow"><span class="eyebrow-dot"></span>${esc(content.hero?.eyebrow)}</div>
        <h1>${esc(content.hero?.title)} <span class="gradient-text">${esc(content.hero?.highlight)}</span></h1><p class="hero-desc">${esc(content.hero?.description)}</p>
        <div class="hero-actions"><a class="button button-primary" href="#contact">Start a conversation ${icon('arrow')}</a><a class="button button-quiet" href="#services">Explore services ${icon('down')}</a></div><div class="hero-note"><span class="note-line"></span>Based in Bangladesh. Building for the world.</div>
      </div><div class="hero-art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="hero-core"><div class="core-icon">${icon('code')}</div><span>IDEAS → IMPACT</span></div><div class="float-card card-a"><span class="mini-icon">${icon('workflow')}</span><div><b>Thoughtful systems</b><small>Built around your workflow</small></div>${icon('check', 'check')}</div><div class="float-card card-b"><span class="mini-icon purple">${icon('spark')}</span><div><b>Made to scale</b><small>Ready for what's next</small></div></div><div class="art-cross cross-one">✳</div><div class="art-cross cross-two">+</div></div><div class="hero-bottom"><span>SCROLL TO EXPLORE</span><span class="hero-bottom-line"></span><span>01 — 06</span></div></section>
      <section class="intro-strip"><div class="section-wrap intro-inner"><span class="section-kicker">WHAT WE DO</span><h2>${esc(content.intro?.title)} <em>${esc(content.intro?.highlight)}</em></h2><p>${esc(content.intro?.description)}</p></div></section>
      <section class="section-wrap section-block" id="services"><div class="section-heading"><div><span class="section-kicker">01 / OUR SERVICES</span><h2>What we can <span class="gradient-text">build for you.</span></h2></div><p>Whether you're starting with an idea or improving an existing system, we help you find the right solution.</p></div>
        <div class="service-grid">${services.map(({ title, description, tags }, i) => `<article class="service-card"><div class="service-top"><span class="service-icon">${icon(serviceIcons[i % serviceIcons.length])}</span><span class="service-no">${String(i + 1).padStart(2, '0')}</span></div><h3>${esc(title)}</h3><p>${esc(description)}</p><div class="tag-list">${String(tags || '').split(',').map(t => `<span>${esc(t.trim())}</span>`).join('')}</div><a href="#contact" class="text-link">Let's discuss ${icon('arrow')}</a></article>`).join('')}</div>
        <div class="build-cta"><div><span class="section-kicker">HAVE SOMETHING IN MIND?</span><h3>Let's build your next<br><span class="gradient-text">great idea.</span></h3></div><a class="button button-primary" href="#contact">Tell us about it ${icon('arrow')}</a></div></section>
      <section class="projects-section" id="projects"><div class="section-wrap section-block"><div class="section-heading"><div><span class="section-kicker">02 / SELECTED WORK</span><h2>Ideas made <span class="gradient-text">tangible.</span></h2></div><p>We’re preparing project stories to share. In the meantime, tell us what you’re hoping to build.</p></div><div class="project-grid">${projects.length ? projects.map(p => `<article class="project-card">${safeImageUrl(p.image) ? `<img class="project-image" src="${esc(safeImageUrl(p.image))}" alt="${esc(p.name)} project preview" loading="lazy">` : projectVisual(p.visual)}<div class="project-info"><div class="project-meta"><span>${esc(p.category)}</span><span>/${esc(p.number)}</span></div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><div class="feature-list">${(p.features || []).map(f => `<span>${icon('check')}${esc(f)}</span>`).join('')}</div><div class="project-foot"><div class="stack-list">${(p.stack || []).map(s => `<span>${esc(s)}</span>`).join('')}</div><a href="${esc(safeWebUrl(p.demo) || '#contact')}" class="text-link"${safeWebUrl(p.demo) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${safeWebUrl(p.demo) ? 'View project' : 'Discuss a similar project'} ${icon('arrow')}</a></div></div></article>`).join('') : `<div class="portfolio-empty"><p>${esc(content.portfolioMessage)}</p><a class="text-link" href="#contact">Ask us about a project ${icon('arrow')}</a></div>`}</div></div></section>
      <section class="section-wrap section-block process-section" id="process"><div class="section-heading"><div><span class="section-kicker">03 / HOW WE WORK</span><h2>From first thought<br>to <span class="gradient-text">what's next.</span></h2></div><p>Good products come from a clear process and open collaboration. Here's how we take an idea forward.</p></div><div class="process-list">${process.map((p, i) => `<article class="process-item"><div class="process-number">${String(i + 1).padStart(2, '0')}</div><div class="process-title"><h3>${esc(p.title)}</h3><span>${esc(p.subtitle)}</span></div><p>${esc(p.description)}</p><div class="process-arrow">${icon(i === process.length - 1 ? 'check' : 'down')}</div></article>`).join('')}</div></section>
      <section class="about-section" id="about"><div class="section-wrap section-block about-grid"><div class="about-left"><span class="section-kicker">04 / A LITTLE ABOUT US</span><h2>${esc(about.headline)} <span class="gradient-text">${esc(about.highlight)}</span></h2><div class="about-stamp">${icon('spark')}<span>CURIOUS<br>BY DESIGN</span></div></div><div class="about-right">${(about.items || []).map((item, i) => `<article class="about-item"><span>${String(i + 1).padStart(2, '0')} / ${esc(item.label)}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></article>`).join('')}</div></div></section>
      <section class="contact-section" id="contact"><div class="section-wrap section-block contact-grid"><div class="contact-copy"><span class="section-kicker">05 / START A CONVERSATION</span><h2>Have a challenge?<br><span class="gradient-text">Let's talk.</span></h2><p>${esc(content.contactIntro)}</p><div class="contact-links"><a href="mailto:${esc(company.email)}"><span>${icon('send')}</span><div><small>EMAIL US</small><b>${esc(company.email)}</b></div>${icon('arrow')}</a>${socialLink('GITHUB', company.github, 'code')}${socialLink('LINKEDIN', company.linkedin, 'network')}</div></div>
        <form class="contact-form"><div class="form-heading"><span>PROJECT INQUIRY</span>${icon('shield')}</div><label>Your name<input name="name" required autocomplete="name" placeholder="How should we call you?"></label><label>Email address<input name="email" required type="email" autocomplete="email" placeholder="you@company.com"></label><label>What do you need?<select name="service">${services.map(s => `<option>${esc(s.title)}</option>`).join('')}<option>Something else</option></select>${icon('down', 'select-chevron')}</label><label>Tell us a little about your project<textarea name="message" required rows="4" placeholder="A few details about the challenge, idea or goal..."></textarea></label><button class="button button-primary form-submit" type="submit">Open email to send inquiry ${icon('arrow')}</button><small class="form-note">Your email app will open with the inquiry filled in. You’ll need to send it there.</small></form>
      </div></section>
    </main><footer class="footer"><div class="section-wrap footer-main"><a class="brand brand-image footer-brand-image" href="#home" aria-label="Sympolab home"><img src="./sympolab_logo.jpg" alt="Sympolab — Products. Services. Growth."></a><p>Thoughtful software.<br>Built for what's next.</p><a class="back-top" href="#home">BACK TO TOP ${icon('arrow')}</a></div><div class="section-wrap footer-bottom"><span>© ${new Date().getFullYear()} ${esc(company.name)} ${esc(company.descriptor)}. All rights reserved.</span><span>${esc(company.location)}</span><span>DESIGNED WITH INTENTION ${icon('spark')}</span></div></footer>`;

  const nav = document.querySelector('.nav');
  const menuButton = document.querySelector('.menu-toggle');
  menuButton.addEventListener('click', () => {
    const opened = nav.classList.toggle('nav-open');
    menuButton.setAttribute('aria-expanded', String(opened));
    menuButton.setAttribute('aria-label', opened ? 'Close navigation' : 'Open navigation');
    menuButton.innerHTML = icon(opened ? 'close' : 'menu');
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) {
      nav.classList.remove('nav-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      menuButton.innerHTML = icon('menu');
    }
  });
  document.querySelector('.contact-form').addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Project inquiry from ${data.get('name')}`);
    const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\nService: ${data.get('service')}\n\nProject details:\n${data.get('message')}`);
    location.href = `mailto:${encodeURIComponent(company.email)}?subject=${subject}&body=${body}`;
  });
}

const previewDraft = new URLSearchParams(location.search).get('preview') === 'draft';
fetch('./content.json', { cache: 'no-store' })
  .then(response => { if (!response.ok) throw new Error('Content file unavailable'); return response.json(); })
  .then(published => {
    if (!previewDraft) return render(published);
    const draft = localStorage.getItem('sympolab-cms-draft-v1');
    if (!draft) throw new Error('No saved draft exists in this browser. Save a draft in the editor first.');
    render(JSON.parse(draft));
  })
  .catch(error => {
    const root = document.querySelector('#root');
    root.innerHTML = `<main class="load-error"><h1>Site content could not load</h1><p>${esc(error.message)}. Check that content.json is deployed beside index.html.</p></main>`;
  });
