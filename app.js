import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Asterisk, Braces, Check, ChevronDown, Code2, Layers3, Menu, MonitorSmartphone, Network, Palette, Send, ShieldCheck, Workflow, X, Zap } from 'lucide-react';

const serviceIcons = [MonitorSmartphone, Layers3, Braces, MonitorSmartphone, Palette, Network];

function Header() {
  const [open, setOpen] = useState(false);
  const links = [['Services', '#services'], ['Projects', '#projects'], ['Process', '#process'], ['About', '#about']];
  return <header className="header"><a className="brand brand-image" href="#home" aria-label="SympolLab home"><img src="./sympolab_logo.jpg" alt="SympolLab — Products. Services. Growth."/></a>
    <nav id="primary-navigation" className={open ? 'nav nav-open' : 'nav'} aria-label="Main navigation">{links.map(([label, href]) => <a key={label} href={href} onClick={() => setOpen(false)}>{label}</a>)}<a className="nav-contact" href="#contact" onClick={() => setOpen(false)}>Let's talk <ArrowUpRight size={15}/></a></nav>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="primary-navigation">{open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
  </header>;
}

function ProjectVisual({ type }) {
  return <div className={`project-visual ${type}`}>
    <div className="mock-top"><span/><span/><span/><i>workspace / overview</i></div>
    <div className="mock-body"><div className="mock-side"><b/><b/><b/><b/></div><div className="mock-content"><div className="mock-heading"/><div className="mock-stats"><b/><b/><b/></div><div className="mock-chart"><span/><span/><span/><span/><span/><span/><span/><span/></div><div className="mock-lines"><i/><i/><i/></div></div></div>
    <div className="visual-glow"/>
  </div>;
}

function safeWebUrl(value) {
  try {
    const parsed = new URL(value, window.location.href);
    return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : '';
  } catch { return ''; }
}

function App({ content }) {
  const COMPANY = content.company;
  const githubUrl = safeWebUrl(COMPANY.github);
  const linkedinUrl = safeWebUrl(COMPANY.linkedin);
  const [form, setForm] = useState({ name: '', email: '', service: content.services[0]?.title || 'Something else', message: '' });
  const emailHref = `mailto:${COMPANY.email}?subject=${encodeURIComponent('Project inquiry from ' + form.name)}&body=${encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nService: ${form.service}\n\nProject details:\n${form.message}`)}`;
  const submit = (e) => { e.preventDefault(); window.location.href = emailHref; };

  return <><Header/>
    <main>
      <section className="hero section-wrap" id="home">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> {content.hero.eyebrow}</div>
          <h1>{content.hero.title} <span className="gradient-text">{content.hero.highlight}</span></h1>
          <p className="hero-desc">{content.hero.description}</p>
          <div className="hero-actions"><a className="button button-primary" href="#contact">Start a conversation <ArrowUpRight size={17}/></a><a className="button button-quiet" href="#services">Explore services <ArrowDown size={16}/></a></div>
          <div className="hero-note"><span className="note-line"/> Based in Bangladesh. Building for the world.</div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-core"><div className="core-icon"><Code2 size={48}/></div><span>IDEAS → IMPACT</span></div><div className="float-card card-a"><span className="mini-icon"><Workflow size={17}/></span><div><b>Thoughtful systems</b><small>Built around your workflow</small></div><Check size={16} className="check"/></div><div className="float-card card-b"><span className="mini-icon purple"><Zap size={17}/></span><div><b>Made to scale</b><small>Ready for what's next</small></div></div><div className="art-cross cross-one">✳</div><div className="art-cross cross-two">+</div></div>
        <div className="hero-bottom"><span>SCROLL TO EXPLORE</span><span className="hero-bottom-line"/><span>01 — 06</span></div>
      </section>

      <section className="intro-strip"><div className="section-wrap intro-inner"><span className="section-kicker">WHAT WE DO</span><h2>{content.intro.title} <em>{content.intro.highlight}</em></h2><p>{content.intro.description}</p></div></section>

      <section className="section-wrap section-block" id="services"><div className="section-heading"><div><span className="section-kicker">01 / OUR SERVICES</span><h2>What we can <span className="gradient-text">build for you.</span></h2></div><p>Whether you're starting with an idea or improving an existing system, we help you find the right solution.</p></div>
        <div className="service-grid">{content.services.map(({title, description, tags}, index) => { const Icon = serviceIcons[index % serviceIcons.length]; return <article className="service-card" key={`${title}-${index}`}><div className="service-top"><span className="service-icon"><Icon size={21}/></span><span className="service-no">{String(index + 1).padStart(2, '0')}</span></div><h3>{title}</h3><p>{description}</p><div className="tag-list">{tags.split(',').map(t => <span key={t.trim()}>{t.trim()}</span>)}</div><a href="#contact" className="text-link">Let's discuss <ArrowUpRight size={15}/></a></article>; })}</div>
        <div className="build-cta"><div><span className="section-kicker">HAVE SOMETHING IN MIND?</span><h3>Let's build your next<br/><span className="gradient-text">great idea.</span></h3></div><a className="button button-primary" href="#contact">Tell us about it <ArrowUpRight size={17}/></a></div>
      </section>

      <section className="projects-section" id="projects"><div className="section-wrap section-block"><div className="section-heading"><div><span className="section-kicker">02 / SELECTED WORK</span><h2>Ideas made <span className="gradient-text">tangible.</span></h2></div><p>We’re preparing project stories to share. In the meantime, tell us what you’re hoping to build.</p></div>
        <div className="project-grid">{content.projects?.length ? content.projects.map(p => <article className="project-card" key={p.number}>{typeof p.image === 'string' && p.image.startsWith('data:image/') ? <img className="project-image" src={p.image} alt={`${p.name} project preview`} loading="lazy"/> : <ProjectVisual type={p.visual}/>}<div className="project-info"><div className="project-meta"><span>{p.category}</span><span>/{p.number}</span></div><h3>{p.name}</h3><p>{p.description}</p><div className="feature-list">{(p.features || []).map(f => <span key={f}><Check size={13}/>{f}</span>)}</div><div className="project-foot"><div className="stack-list">{(p.stack || []).map(s => <span key={s}>{s}</span>)}</div><a href={safeWebUrl(p.demo) || '#contact'} className="text-link">Discuss a similar project <ArrowUpRight size={15}/></a></div></div></article>) : <div className="portfolio-empty"><p>{content.portfolioMessage}</p><a className="text-link" href="#contact">Ask us about a project <ArrowUpRight size={15}/></a></div>}</div>
      </div></section>

      <section className="section-wrap section-block process-section" id="process"><div className="section-heading"><div><span className="section-kicker">03 / HOW WE WORK</span><h2>From first thought<br/>to <span className="gradient-text">what's next.</span></h2></div><p>Good products come from a clear process and open collaboration. Here's how we take an idea forward.</p></div>
        <div className="process-list">{content.process.map((p, i) => <article className="process-item" key={`${p.title}-${i}`}><div className="process-number">{String(i + 1).padStart(2, '0')}</div><div className="process-title"><h3>{p.title}</h3><span>{p.subtitle}</span></div><p>{p.description}</p><div className="process-arrow">{i === content.process.length - 1 ? <Check size={18}/> : <ArrowDown size={18}/>}</div></article>)}</div>
      </section>

      <section className="about-section" id="about"><div className="section-wrap section-block about-grid"><div className="about-left"><span className="section-kicker">04 / A LITTLE ABOUT US</span><h2>{content.about.headline} <span className="gradient-text">{content.about.highlight}</span></h2><div className="about-stamp"><Asterisk size={30}/><span>CURIOUS<br/>BY DESIGN</span></div></div><div className="about-right">{content.about.items.map((item, index) => <div className="about-item" key={`${item.label}-${index}`}><span>{String(index + 1).padStart(2, '0')} / {item.label}</span><h3>{item.title}</h3><p>{item.description}</p></div>)}</div></div></section>

      <section className="contact-section" id="contact"><div className="section-wrap section-block contact-grid"><div className="contact-copy"><span className="section-kicker">05 / START A CONVERSATION</span><h2>Have a challenge?<br/><span className="gradient-text">Let's talk.</span></h2><p>{content.contactIntro}</p><div className="contact-links"><a href={`mailto:${COMPANY.email}`}><span><Send size={17}/></span><div><small>EMAIL US</small><b>{COMPANY.email}</b></div><ArrowUpRight size={16}/></a>{githubUrl && <a href={githubUrl} target="_blank" rel="noreferrer"><span><Code2 size={17}/></span><div><small>GITHUB</small><b>Explore our code</b></div><ArrowUpRight size={16}/></a>}{linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noreferrer"><span><Network size={17}/></span><div><small>LINKEDIN</small><b>Connect with us</b></div><ArrowUpRight size={16}/></a>}</div></div>
        <form className="contact-form" onSubmit={submit}><div className="form-heading"><span>PROJECT INQUIRY</span><ShieldCheck size={19}/></div><label>Your name<input required autoComplete="name" value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="How should we call you?"/></label><label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="you@company.com"/></label><label>What do you need?<select value={content.services.some(service => service.title === form.service) ? form.service : (content.services[0]?.title || 'Something else')} onChange={e => setForm({...form, service:e.target.value})}>{content.services.map(service => <option key={service.title}>{service.title}</option>)}<option>Something else</option></select><ChevronDown className="select-chevron" size={15}/></label><label>Tell us a little about your project<textarea required rows="4" value={form.message} onChange={e => setForm({...form, message:e.target.value})} placeholder="A few details about the challenge, idea or goal..."/></label><button className="button button-primary form-submit" type="submit">Open email to send inquiry <ArrowUpRight size={17}/></button><small className="form-note">Your email app will open with the inquiry filled in. You’ll need to send it there.</small></form>
      </div></section>
    </main>
    <footer className="footer"><div className="section-wrap footer-main"><a className="brand brand-image footer-brand-image" href="#home" aria-label="SympolLab home"><img src={'./sympolab_logo.jpg'} alt="SympolLab — Products. Services. Growth."/></a><p>Thoughtful software.<br/>Built for what's next.</p><a className="back-top" href="#home">BACK TO TOP <ArrowUpRight size={15}/></a></div><div className="section-wrap footer-bottom"><span>© {new Date().getFullYear()} {COMPANY.name} {COMPANY.descriptor}. All rights reserved.</span><span>{COMPANY.location}</span><span>DESIGNED WITH INTENTION <Asterisk size={13}/></span></div></footer>
  </>;
}

fetch('./content.json', { cache: 'no-store' })
  .then(response => { if (!response.ok) throw new Error('Content file unavailable'); return response.json(); })
  .then(content => {
    try {
      const draft = localStorage.getItem('sympolab-cms-draft-v1');
      if (draft) content = JSON.parse(draft);
    } catch { /* Use the published content if local draft data is invalid. */ }
    content.projects ||= [];
    content.process ||= [];
    content.about ||= { headline: '', highlight: '', items: [] };
    content.about.items ||= [];
    createRoot(document.getElementById('root')).render(<React.StrictMode><App content={content}/></React.StrictMode>);
  })
  .catch(error => {
    const panel = document.createElement('div');
    panel.style.cssText = 'max-width:680px;margin:40px auto;padding:24px;color:#17243b;font:16px/1.6 Arial;background:#fff;border:1px solid #e3eaf3;border-radius:12px';
    const title = document.createElement('h1');
    title.textContent = 'Site content could not load';
    const message = document.createElement('p');
    message.textContent = `${error.message}. Check that content.json is deployed beside index.html.`;
    panel.append(title, message);
    document.getElementById('root').replaceChildren(panel);
  });
