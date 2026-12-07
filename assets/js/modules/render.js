import { assetUrl, escapeHtml as esc, icon, pictureMarkup, qs, setHtml, setText } from './utils.js';

const EXPERTISE_ICONS = {
  'bidding-proposals': 'file',
  'project-hunting': 'target',
  'client-communication': 'send',
  'international-acquisition': 'globe',
  'client-relationships': 'users',
  'scoping-onboarding': 'layers',
  'virtual-delivery': 'handshake',
  'virtual-operations': 'briefcase'
};

const QUAL_ICONS = ['handshake', 'globe', 'layers'];

function getPath(source, path) {
  return path.split('.').reduce((value, key) => (value == null ? value : value[key]), source);
}

function listMarkup(items = []) {
  return `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
}

function heroTitle(title = '', accent = '') {
  const idx = accent ? title.indexOf(accent) : -1;
  if (idx < 0) return esc(title);
  const words = accent.trim().split(/\s+/);
  const first = words.shift();
  const rest = words.join(' ');
  return `${esc(title.slice(0, idx))}<span class="hl-cyan">${esc(first)}</span>${
    rest ? ` <span class="hl-gold">${esc(rest)}</span>` : ''
  }${esc(title.slice(idx + accent.length))}`;
}

function toolMonogram(name = '') {
  const words = name.split(/[\s.]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '').slice(0, 2);
  return letters.toUpperCase();
}

function categoryLabelMap(categories = []) {
  return new Map(categories.map((cat) => [cat.id, cat.label]));
}

export function renderShell(content) {
  const profile = content.profile;
  setText(qs('[data-brand-initials]'), profile.initials);
  setText(qs('[data-brand-name]'), profile.name);
  setText(qs('[data-brand-role]'), profile.brandRole || 'Business Development Executive');

  setHtml(
    qs('[data-nav-list]'),
    (content.nav || [])
      .map(
        (item) =>
          `<li><a class="nav-link" href="#${esc(item.id)}" data-nav-link="${esc(item.id)}">${esc(item.label)}</a></li>`
      )
      .join('')
  );

  setText(qs('[data-nav-toggle-label]'), content.ui?.openMenu || 'Open navigation');
  qs('[data-site-nav]')?.setAttribute('aria-label', content.ui?.navigationLabel || 'Main navigation');
  setText(qs('[data-skip-link]'), content.ui?.skipToContent || 'Skip to main content');

  const navCta = qs('[data-nav-cta]');
  if (navCta) {
    const cvHref = profile.cv ? assetUrl(profile.cv) : './assets/resume/Aneesa-Tariq-Cv.pdf';
    navCta.setAttribute('href', cvHref);
    navCta.setAttribute('download', '');
    setText(navCta, profile.cvLabel || 'Download CV');
  }
}

export function renderHome(content, settings) {
  const home = content.home;
  const profile = content.profile;

  const stats = (home.stats || [])
    .map((stat) => {
      const value = getPath(content, stat.source)?.length ?? 0;
      return `
        <li>
          <span class="stat-num" data-count="${value}">${value}</span>
          <span class="stat-label">${esc(stat.label)}</span>
        </li>`;
    })
    .join('');

  setHtml(
    qs('[data-hero-copy]'),
    `
      <p class="hero-label"><span class="hero-label-dot" aria-hidden="true"></span>${esc(profile.name)} | ${esc(profile.location?.label || '')}</p>
      <h1 id="hero-title"><span class="sr-only">${esc(profile.name)}: </span>${heroTitle(home.title, home.accentText)}</h1>
      <p class="hero-lead">${esc(home.description)}</p>
      <div class="hero-cta">
        <a class="btn btn--gold" href="${esc(home.primaryAction.href)}">${esc(home.primaryAction.label)}${icon('arrow', 'icon-arrow')}</a>
        <a class="btn btn--cyan" href="${esc(home.secondaryAction.href)}">${esc(home.secondaryAction.label)}${icon('arrow', 'icon-arrow')}</a>
        <button class="btn btn--ghost" type="button" data-copy-email>${icon('copy')}${esc(home.copyEmailLabel || 'Copy email')}</button>
      </div>
      <div class="hero-links">
        ${(home.links || [])
          .map((link) => {
            const isDownload = link.download || /\.pdf$/i.test(link.href || '');
            const href = isDownload ? assetUrl(link.href) : link.href;
            const downloadAttr = isDownload ? ' download' : '';
            return `<a class="hero-link" href="${esc(href)}"${downloadAttr}>${esc(link.label)}${icon('arrow')}</a>`;
          })
          .join('')}
      </div>
      <ul class="hero-stats" aria-label="Portfolio at a glance">${stats}</ul>
    `
  );

  const chips = home.chips || [];
  setHtml(
    qs('[data-hero-visual]'),
    `
      <div class="portrait">
        <svg class="orbit" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <circle class="orbit-ring" cx="50" cy="50" r="48"/>
          <circle class="orbit-electron--cyan" r="1.7">
            <animateMotion dur="18s" repeatCount="indefinite" path="M50,2 a48,48 0 1,1 0,96 a48,48 0 1,1 0,-96"/>
          </circle>
          <circle class="orbit-electron--gold" r="1.3">
            <animateMotion dur="26s" repeatCount="indefinite" path="M50,98 a48,48 0 1,0 0,-96 a48,48 0 1,0 0,96"/>
          </circle>
        </svg>
        <div class="portrait-frame" data-tilt>${pictureMarkup(settings.assets?.images?.hero, { eager: true })}</div>
        ${chips.map((text, i) => `<span class="chip-float chip-float--${i + 1}" aria-hidden="true">${esc(text)}</span>`).join('')}
        ${home.tile ? `<span class="tile-float" aria-hidden="true"><small>${esc(home.tile.small)}</small><strong>${esc(home.tile.text)}</strong></span>` : ''}
        ${
          home.badge
            ? `<div class="portrait-badge">${icon('globe')}<div><strong>${esc(home.badge.title)}</strong><span>${esc(home.badge.text)}</span></div></div>`
            : ''
        }
      </div>
    `
  );

  qs('[data-scroll-cue]')?.setAttribute('aria-label', home.scrollLabel || 'Scroll to the About section');
}

export function renderAbout(content, settings) {
  const about = content.about;
  setText(qs('[data-about-eyebrow]'), about.eyebrow);
  setText(qs('[data-about-title]'), about.title);
  setHtml(qs('[data-about-paragraphs]'), (about.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join(''));

  setHtml(
    qs('[data-about-languages]'),
    `
      <h3 class="sr-only">${esc(about.languagesTitle || 'Languages')}</h3>
      <div class="lang-list" aria-label="${esc(about.languagesTitle || 'Languages')}">
        ${(about.languages || []).map((lang) => `<span class="lang-pill">${esc(lang.name)}</span>`).join('')}
      </div>`
  );

  const collab = about.internationalCollaboration;
  setHtml(
    qs('[data-about-collab]'),
    `
      <span class="icon-tile icon-tile--cyan">${icon('globe')}</span>
      <div>
        <h3>${esc(collab.title)}</h3>
        <p>${esc(collab.description)}</p>
        <p>${esc(collab.schedulingNote)}</p>
      </div>`
  );

  setHtml(
    qs('[data-about-media]'),
    `
      <div class="about-frame" data-parallax="0.04">${pictureMarkup(settings.assets?.images?.about)}</div>
      <p class="about-caption">${esc(about.portraitCaption || '')}</p>`
  );
}

export function renderAchievements(content) {
  const block = content.achievements;
  const milestones = content.education?.academicMilestones || [];
  setText(qs('[data-achievements-eyebrow]'), block.eyebrow);
  setText(qs('[data-achievements-title]'), block.title);
  setText(qs('[data-achievements-description]'), block.description);

  setHtml(
    qs('[data-achievements-stats]'),
    milestones
      .map(
        (item, i) => `
        <article class="stat-card card" data-reveal="zoom" data-delay="${i + 1}">
          <p class="stat-card__value" data-counter data-counter-value="${esc(item.value)}" data-counter-decimals="${esc(item.decimalPlaces ?? 0)}" data-counter-display="${esc(item.displayValue)}">${esc(item.displayValue)}</p>
          <p class="stat-card__label">${esc(item.label)}</p>
        </article>`
      )
      .join('')
  );

  setHtml(
    qs('[data-achievements-qual]'),
    (block.qualitative || [])
      .map(
        (item, i) => `
        <article class="qual-card card card--lift" data-reveal data-delay="${i + 1}">
          <span class="icon-tile">${icon(QUAL_ICONS[i % QUAL_ICONS.length])}</span>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.description)}</p>
        </article>`
      )
      .join('')
  );
}

export function renderExpertise(content) {
  const expertise = content.expertise;
  const core = content.about?.coreExpertise || [];
  setText(qs('[data-expertise-eyebrow]'), expertise.eyebrow);
  setText(qs('[data-expertise-title]'), expertise.title);
  setText(qs('[data-expertise-description]'), expertise.description);
  setText(qs('[data-projects-title]'), expertise.projectCategoriesTitle || 'Projects I hunt and bring');
  setText(qs('[data-projects-lead]'), expertise.projectCategoriesLead || '');
  setText(qs('[data-skills-title]'), expertise.skillsTitle || 'Capability focus');

  setHtml(
    qs('[data-expertise-grid]'),
    core
      .map(
        (item, i) => `
        <article class="expertise-item card card--lift" data-reveal data-delay="${(i % 5) + 1}">
          <div class="expertise-item__top">
            <span class="icon-tile icon-tile--cyan">${icon(EXPERTISE_ICONS[item.id] || 'spark')}</span>
            <span class="expertise-item__index">${String(i + 1).padStart(2, '0')}</span>
          </div>
          <h3>${esc(item.title)}</h3>
        </article>`
      )
      .join('')
  );

  setHtml(
    qs('[data-projects-grid]'),
    (expertise.projectCategories || [])
      .map((item, i) => `<span class="project-chip" data-reveal="zoom" data-delay="${(i % 5) + 1}">${esc(item)}</span>`)
      .join('')
  );

  setHtml(
    qs('[data-skills-cloud]'),
    (expertise.skills || []).map((skill) => `<span class="skill-chip" data-reveal="zoom">${esc(skill)}</span>`).join('')
  );
}

export function renderServices(content) {
  const services = content.services;
  setText(qs('[data-services-eyebrow]'), services.eyebrow);
  setText(qs('[data-services-title]'), services.title);
  setText(qs('[data-services-description]'), services.description);
  setText(qs('[data-services-note]'), services.implementationNote);

  setHtml(
    qs('[data-services-grid]'),
    (services.items || [])
      .map(
        (item, i) => `
        <article class="service-card card card--lift" data-reveal data-delay="${(i % 3) + 1}">
          <span class="icon-tile">${icon(item.icon || 'spark')}</span>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.summary)}</p>
          <button class="card-link" type="button" data-open-detail="service" data-detail-id="${esc(item.id)}">
            ${esc(content.ui?.viewDetails || 'Explore the scope')}${icon('arrow')}
          </button>
        </article>`
      )
      .join('')
  );

  const process = services.process;
  if (process) {
    setHtml(
      qs('[data-services-process]'),
      `
        <p class="eyebrow">${esc(process.eyebrow)}</p>
        <h3>${esc(process.title)}</h3>
        <div class="process-steps">
          ${(process.items || [])
            .map((item) => `<div class="process-step"><h4>${esc(item.title)}</h4><p>${esc(item.description)}</p></div>`)
            .join('')}
        </div>`
    );
  }
}

export function renderExperience(content) {
  const experience = content.experience;
  setText(qs('[data-experience-eyebrow]'), experience.eyebrow);
  setText(qs('[data-experience-title]'), experience.title);

  setHtml(
    qs('[data-experience-layout]'),
    `
      <aside class="exp-summary" data-reveal="left">
        <div class="exp-summary-card card">
          <span class="exp-count-num" data-count="${experience.items.length}">${experience.items.length}</span>
          <span class="exp-count-label">Professional roles</span>
          <p class="exp-summary-text">${esc(experience.description)}</p>
        </div>
      </aside>
      <ol class="exp-list">
        ${(experience.items || [])
          .map(
            (item, i) => `
          <li class="exp-item" data-reveal data-delay="${i + 1}">
            <article class="exp-card card card--lift">
              <div class="exp-card__head">
                <div>
                  <h3>${esc(item.organization)}</h3>
                  <p class="exp-role">${esc(item.role)}</p>
                </div>
                <span class="period-pill">${esc(item.period)}</span>
              </div>
              <ul class="check-list">${(item.highlights || []).map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
            </article>
          </li>`
          )
          .join('')}
      </ol>`
  );
}

export function renderPortfolio(content) {
  const portfolio = content.portfolio;
  const labels = categoryLabelMap(portfolio.categories);
  const counts = (id) => (portfolio.items || []).filter((item) => (item.categories || []).includes(id)).length;
  setText(qs('[data-portfolio-eyebrow]'), portfolio.eyebrow);
  setText(qs('[data-portfolio-title]'), portfolio.title);
  setText(qs('[data-portfolio-description]'), portfolio.description);
  setText(qs('[data-portfolio-disclaimer]'), portfolio.disclaimer);

  setHtml(
    qs('[data-portfolio-filters]'),
    `
      <button class="filter-btn" type="button" data-portfolio-filter="all" aria-pressed="true">${esc(content.ui?.allFilter || 'All')}<span class="filter-btn__count">${portfolio.items.length}</span></button>
      ${(portfolio.categories || [])
        .map(
          (cat) =>
            `<button class="filter-btn" type="button" data-portfolio-filter="${esc(cat.id)}" aria-pressed="false">${esc(cat.label)}<span class="filter-btn__count">${counts(cat.id)}</span></button>`
        )
        .join('')}`
  );

  setHtml(
    qs('[data-portfolio-grid]'),
    (portfolio.items || [])
      .map(
        (item, i) => `
        <article class="portfolio-card card card--lift" data-reveal data-delay="${(i % 3) + 1}" data-portfolio-item data-categories="${esc((item.categories || []).join(','))}">
          <span class="card-index">${String(i + 1).padStart(2, '0')}</span>
          <span class="card-badge">${esc(content.ui?.representativeBadge || 'Representative scope')}</span>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.summary)}</p>
          <div class="card-meta">${(item.categories || []).map((id) => `<span class="tag tag--gold">${esc(labels.get(id) || id)}</span>`).join('')}</div>
          <button class="card-link" type="button" data-open-detail="portfolio" data-detail-id="${esc(item.id)}">
            ${esc(content.ui?.viewDetails || 'Explore the scope')}${icon('arrow')}
          </button>
        </article>`
      )
      .join('')
  );
}

export function renderTools(content) {
  const tools = content.tools;
  const labels = categoryLabelMap(tools.categories);
  const counts = (id) => (tools.items || []).filter((item) => (item.categories || []).includes(id)).length;
  setText(qs('[data-tools-eyebrow]'), tools.eyebrow);
  setText(qs('[data-tools-title]'), tools.title);
  setText(qs('[data-tools-description]'), tools.description);
  setText(qs('[data-tools-disclaimer]'), tools.disclaimer);

  const marqueeItems = (tools.items || []).map((item) => `<span class="marquee-item">${esc(item.name)}</span>`).join('');
  setHtml(qs('[data-tools-marquee]'), `<div class="marquee-track">${marqueeItems}${marqueeItems}</div>`);

  setHtml(
    qs('[data-tools-filters]'),
    `
      <button class="filter-btn" type="button" data-tools-filter="all" aria-pressed="true">${esc(content.ui?.allFilter || 'All')}<span class="filter-btn__count">${tools.items.length}</span></button>
      ${(tools.categories || [])
        .map(
          (cat) =>
            `<button class="filter-btn" type="button" data-tools-filter="${esc(cat.id)}" aria-pressed="false">${esc(cat.label)}<span class="filter-btn__count">${counts(cat.id)}</span></button>`
        )
        .join('')}`
  );

  setHtml(
    qs('[data-tools-grid]'),
    (tools.items || [])
      .map(
        (item, i) => `
        <div class="tool-card card card--lift" data-reveal="zoom" data-delay="${(i % 4) + 1}" data-tools-item data-categories="${esc((item.categories || []).join(','))}">
          <span class="tool-mono" aria-hidden="true">${esc(toolMonogram(item.name))}</span>
          <div>
            <h3>${esc(item.name)}</h3>
            <small>${esc((item.categories || []).map((id) => labels.get(id) || id).join(' · '))}</small>
          </div>
        </div>`
      )
      .join('')
  );
}

export function renderEducation(content) {
  const education = content.education;
  const milestones = new Map((education.academicMilestones || []).map((item) => [item.id, item]));
  setText(qs('[data-education-eyebrow]'), education.eyebrow);
  setText(qs('[data-education-title]'), education.title);
  setText(qs('[data-education-description]'), education.description);

  setHtml(
    qs('[data-education-grid]'),
    (education.items || [])
      .map((item, i) => {
        const milestone = milestones.get(item.milestoneId);
        const pct = milestone ? Math.round((milestone.value / milestone.maximum) * 1000) / 10 : 0;
        const [main, max] = milestone ? milestone.displayValue.split(' / ') : ['', ''];
        return `
          <article class="edu-card card card--lift" data-reveal data-delay="${i + 1}">
            ${
              milestone
                ? `<div class="ring" role="img" aria-label="${esc(milestone.label)}: ${esc(milestone.displayValue)}">
                    <svg viewBox="0 0 100 100" aria-hidden="true">
                      <circle class="ring-track" cx="50" cy="50" r="45" pathLength="100"/>
                      <circle class="ring-bar" cx="50" cy="50" r="45" pathLength="100" style="--pct:${pct}"/>
                    </svg>
                    <span class="ring-value" aria-hidden="true">${esc(main)}<small>/ ${esc(max)}</small></span>
                  </div>`
                : `<span class="icon-tile">${icon('school')}</span>`
            }
            <div>
              <h3>${esc(item.qualification)}</h3>
              <p>${esc(item.institution)}</p>
              <span class="period-pill">${esc(item.period)}</span>
            </div>
          </article>`;
      })
      .join('')
  );
}

export function renderContact(content) {
  const contact = content.contact;
  const profile = content.profile;
  const composer = contact.composer;
  setText(qs('[data-contact-eyebrow]'), contact.eyebrow);
  setText(qs('[data-contact-title]'), contact.title);
  setText(qs('[data-contact-description]'), contact.description);

  const row = (iconId, label, value, href) => `
    <div class="contact-row">
      <span class="icon-tile" aria-hidden="true">${icon(iconId)}</span>
      <div>
        <span class="contact-row__label">${esc(label)}</span>
        ${
          href
            ? `<a class="contact-row__value" href="${esc(href)}">${esc(value)}</a>`
            : `<span class="contact-row__value">${esc(value)}</span>`
        }
      </div>
    </div>`;

  setHtml(
    qs('[data-contact-card]'),
    `
      <h3>${esc(profile.name)}</h3>
      <p class="contact-role">${esc(profile.role)}</p>
      <div class="contact-rows">
        ${row('mail', 'Email', profile.email, `mailto:${profile.email}`)}
        ${row('pin', contact.locationLabel, profile.location?.label || '')}
        ${row('globe', contact.collaborationLabel, profile.collaboration || '')}
        ${row('clock', contact.workingHoursLabel, profile.workingHours || '')}
      </div>
      <div class="contact-actions">
        <a class="btn btn--gold" href="mailto:${esc(profile.email)}">${icon('mail')}${esc(contact.emailLabel)}</a>
        <button class="btn btn--ghost" type="button" data-copy-email>${icon('copy')}${esc(contact.copyEmailLabel)}</button>
      </div>`
  );

  setHtml(
    qs('[data-contact-composer]'),
    `
      <h3>${esc(composer.title)}</h3>
      <p>${esc(composer.description)}</p>
      <form data-contact-form novalidate>
        <div class="form-row">
          <div class="form-field">
            <label for="cf-name">${esc(composer.nameLabel || 'Your name')}</label>
            <input id="cf-name" name="name" autocomplete="name" placeholder="${esc(composer.namePlaceholder || '')}" required aria-describedby="cf-name-err">
            <p class="form-error" id="cf-name-err" data-err="name" hidden></p>
          </div>
          <div class="form-field">
            <label for="cf-email">${esc(composer.emailLabel || 'Your email')}</label>
            <input id="cf-email" name="email" type="email" autocomplete="email" placeholder="${esc(composer.emailPlaceholder || '')}" required aria-describedby="cf-email-err">
            <p class="form-error" id="cf-email-err" data-err="email" hidden></p>
          </div>
        </div>
        <div class="form-field">
          <label for="cf-subject">${esc(composer.subjectLabel)} <small>${esc(composer.subjectOptional || '(optional)')}</small></label>
          <input id="cf-subject" name="subject" maxlength="160" placeholder="${esc(composer.subjectPlaceholder)}">
          <p class="form-error" id="cf-subject-err" data-err="subject" hidden></p>
        </div>
        <div class="form-field">
          <label for="cf-message">${esc(composer.messageLabel)}</label>
          <textarea id="cf-message" name="message" maxlength="2000" placeholder="${esc(composer.messagePlaceholder)}" required aria-describedby="cf-message-err"></textarea>
          <p class="form-error" id="cf-message-err" data-err="message" hidden></p>
        </div>
        <button class="btn btn--primary" type="submit">${icon('send')}${esc(composer.submitLabel)}</button>
        <p class="form-note">${esc(composer.privacyNote)}</p>
        <p class="form-status" data-form-status role="status" hidden></p>
      </form>`
  );
}

export function renderFooter(content) {
  const footer = content.footer || {};
  const profile = content.profile;
  const inixio = content.inixioProfile;
  setHtml(
    qs('[data-footer]'),
    `
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="#home" aria-label="${esc(profile.name)}, back to the top">
            <span class="brand__mark">${esc(profile.initials)}</span>
            <span class="brand__text"><span class="brand__name">${esc(profile.name)}</span><span class="brand__role">${esc(profile.brandRole || 'Business Development Executive')}</span></span>
          </a>
          <p class="footer-signature" style="margin-top:1.25rem">${esc(footer.signature || '')}</p>
          <p>${esc(footer.about || '')}</p>
        </div>
        <nav class="footer-col" aria-label="Footer">
          <h3>${esc(footer.quickLinksTitle || 'Explore')}</h3>
          <ul>${(footer.links || []).map((link) => `<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`).join('')}</ul>
        </nav>
        <div class="footer-col">
          <h3>${esc(footer.contactTitle || 'Get in touch')}</h3>
          <ul>
            <li><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></li>
            <li><span style="color:var(--color-text-muted);font-size:var(--fs-sm)">${esc(profile.location?.label || '')}</span></li>
            <li><span style="color:var(--color-text-muted);font-size:var(--fs-sm)">${esc(profile.collaboration || 'International Collaboration')}</span></li>
            <li><span style="color:var(--color-text-muted);font-size:var(--fs-sm)">${esc(profile.workingHours || '')}</span></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; ${esc(footer.copyright || '')}</span>
        ${
          inixio
            ? `<span>${esc(footer.developedBy || 'Developed by')} <button class="link-btn" type="button" data-open-inixio>${esc(inixio.name)}</button></span>`
            : ''
        }
      </div>`
  );
  qs('[data-back-to-top]')?.setAttribute('aria-label', content.ui?.backToTop || 'Back to top');
}

function detailSection(title, items, iconId, gold = false) {
  return `
    <section class="dialog__section${gold ? ' dialog__section--gold' : ''}">
      <div class="dialog__section-head">
        <span class="icon-tile${gold ? '' : ' icon-tile--cyan'}">${icon(iconId)}</span>
        <h4>${esc(title)}</h4>
      </div>
      ${listMarkup(items)}
    </section>`;
}

export function detailMarkup(type, item, ui = {}) {
  if (!item) return '';
  const eyebrow = type === 'service' ? 'Service detail' : ui.representativeBadge || 'Representative scope';
  return `
    <div class="dialog__band">
      <div class="dialog__band-copy">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h2 id="detail-dialog-title">${esc(item.title)}</h2>
      </div>
      <button class="dialog__close" type="button" data-close-dialog aria-label="${esc(ui.closeDialog || 'Close details')}">${icon('close')}</button>
    </div>
    <div class="dialog__body">
      <p class="dialog__lead">${esc(item.summary || '')}</p>
      ${detailSection(ui.directResponsibilities || 'My direct responsibilities', item.directResponsibilities, 'check')}
      ${detailSection(ui.coordinatedSupport || 'Specialist support I can coordinate', item.coordinatedSupport, 'handshake', true)}
      ${detailSection(ui.proposedDeliverables || 'Proposed deliverables', item.proposedDeliverables, 'file')}
    </div>
    <div class="dialog__footer">
      <a class="btn btn--gold btn--small" href="#contact" data-close-dialog>${esc('Discuss this scope')}${icon('arrow', 'icon-arrow')}</a>
    </div>
  `;
}

function phoneHref(phone = '') {
  const digits = String(phone).replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '#';
}

function websiteHost(url = '') {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }
}

export function inixioMarkup(profile, ui = {}, version = {}) {
  if (!profile) return '';
  const release = version.version || '1.1.0';
  const year = new Date().getFullYear();
  return `
    <div class="dialog__band">
      <div class="inixio-brand">
        <img src="${esc(assetUrl(profile.logo))}" alt="${esc(profile.name)}" width="160" height="48" decoding="async">
      </div>
      <button class="dialog__close" type="button" data-close-dialog aria-label="${esc(ui.closeDialog || 'Close details')}">${icon('close')}</button>
    </div>
    <div class="dialog__body">
      <h3 class="inixio-title" id="inixio-dialog-title">${esc(profile.name)}</h3>
      <p class="dialog__lead">${esc(profile.description)}</p>
      <div class="inixio-founder">
        <img src="${esc(assetUrl(profile.ceoImage))}" alt="${esc(profile.ceoImageAlt || '')}" width="72" height="72" loading="lazy" decoding="async">
        <div>
          <strong>${esc(profile.founder)}</strong>
          <span class="role">${esc(profile.title)}</span>
          <span class="designation">${esc(profile.designation)}</span>
        </div>
      </div>
      <div class="inixio-contact-head"><h3>${esc(profile.contactTitle || 'Contact Information')}</h3></div>
      <div class="inixio-contacts">
        <a class="inixio-contact" href="${esc(profile.website)}" rel="noopener noreferrer" target="_blank">
          <span class="icon-tile" aria-hidden="true">${icon('globe')}</span>
          <span><span>${esc(profile.websiteLabel || 'Website')}</span><strong>${esc(websiteHost(profile.website))}</strong></span>
        </a>
        <a class="inixio-contact" href="mailto:${esc(profile.email)}">
          <span class="icon-tile" aria-hidden="true">${icon('mail')}</span>
          <span><span>${esc(profile.emailLabel || 'Email')}</span><strong>${esc(profile.email)}</strong></span>
        </a>
        <a class="inixio-contact" href="${esc(phoneHref(profile.phone))}">
          <span class="icon-tile" aria-hidden="true">${icon('phone')}</span>
          <span><span>${esc(profile.phoneLabel || 'Phone')}</span><strong>${esc(profile.phone)}</strong></span>
        </a>
      </div>
    </div>
    <div class="dialog__footer">
      <span>Portfolio Version v${esc(release)} | &copy; ${year} ${esc(profile.name)}. All rights reserved.</span>
    </div>
  `;
}

export function renderAll(content, settings) {
  renderShell(content, settings);
  renderHome(content, settings);
  renderAbout(content, settings);
  renderAchievements(content);
  renderExpertise(content);
  renderServices(content);
  renderExperience(content);
  renderPortfolio(content);
  renderTools(content);
  renderEducation(content);
  renderContact(content);
  renderFooter(content);
}
