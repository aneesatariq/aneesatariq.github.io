import { assetUrl, escapeHtml, pictureMarkup, qs, setHtml, setText } from './utils.js';

function accentTitle(title, accentText) {
  const safeTitle = escapeHtml(title || '');
  if (!accentText || !title?.includes(accentText)) return safeTitle;
  return safeTitle.replace(
    escapeHtml(accentText),
    `<span class="accent-text">${escapeHtml(accentText)}</span>`
  );
}

function listMarkup(items = []) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

export function renderShell(content, settings) {
  const profile = content.profile;
  setText(qs('[data-brand-initials]'), profile.initials);
  setText(qs('[data-brand-name]'), profile.name);
  setText(qs('[data-brand-role]'), 'Business Development');

  const navList = qs('[data-nav-list]');
  if (navList) {
    navList.innerHTML = (content.nav || [])
      .map((item) => `
        <li>
          <a class="site-nav__link" href="#${escapeHtml(item.id)}" data-nav-link="${escapeHtml(item.id)}">${escapeHtml(item.label)}</a>
        </li>
      `)
      .join('');
  }

  const toggleLabel = qs('[data-nav-toggle-label]');
  setText(toggleLabel, content.ui?.openMenu || 'Open navigation');
  qs('[data-site-nav]')?.setAttribute('aria-label', content.ui?.navigationLabel || 'Main navigation');
  qs('.skip-link') && setText(qs('.skip-link'), content.ui?.skipToContent || 'Skip to main content');
}

export function renderHome(content, settings) {
  const home = content.home;
  const profile = content.profile;
  setText(qs('[data-home-eyebrow]'), home.eyebrow);
  setText(qs('[data-home-brand]'), profile.name);
  setHtml(qs('[data-home-title]'), accentTitle(home.title, home.accentText));
  setText(qs('[data-home-description]'), home.description);

  setHtml(
    qs('[data-home-meta]'),
    [
      profile.location?.label,
      profile.collaboration,
      profile.workingHours
    ]
      .filter(Boolean)
      .map((label) => `
        <span class="meta-chip">
          <span class="meta-chip__dot" aria-hidden="true"></span>
          ${escapeHtml(label)}
        </span>
      `)
      .join('')
  );

  setHtml(
    qs('[data-home-actions]'),
    `
      <a class="btn btn--primary" href="${escapeHtml(home.primaryAction.href)}">${escapeHtml(home.primaryAction.label)}</a>
      <a class="btn btn--ghost" href="${escapeHtml(home.secondaryAction.href)}">${escapeHtml(home.secondaryAction.label)}</a>
    `
  );

  const portrait = settings.assets?.images?.hero;
  setHtml(qs('[data-home-portrait]'), pictureMarkup(portrait, { eager: true }));
}

export function renderAbout(content, settings) {
  const about = content.about;
  setText(qs('[data-about-eyebrow]'), about.eyebrow);
  setText(qs('[data-about-title]'), about.title);
  setHtml(
    qs('[data-about-paragraphs]'),
    (about.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')
  );

  setHtml(
    qs('[data-about-languages]'),
    `
      <h3 class="sr-only">${escapeHtml(about.languagesTitle || 'Languages')}</h3>
      <div class="lang-list" aria-label="${escapeHtml(about.languagesTitle || 'Languages')}">
        ${(about.languages || []).map((lang) => `<span class="lang-pill">${escapeHtml(lang.name)}</span>`).join('')}
      </div>
    `
  );

  const collab = about.internationalCollaboration;
  setHtml(
    qs('[data-about-collab]'),
    `
      <h3>${escapeHtml(collab.title)}</h3>
      <p>${escapeHtml(collab.description)}</p>
      <p>${escapeHtml(collab.schedulingNote)}</p>
    `
  );

  const image = settings.assets?.images?.about;
  setHtml(
    qs('[data-about-media]'),
    `
      <div class="about__frame">${pictureMarkup(image)}</div>
      <p class="form-note" style="margin-top:0.85rem">${escapeHtml(about.portraitCaption || '')}</p>
    `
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
      .map((item) => `
        <article class="stat-card reveal">
          <p class="stat-card__value" data-counter data-counter-value="${escapeHtml(item.value)}" data-counter-decimals="${escapeHtml(item.decimalPlaces ?? 0)}" data-counter-display="${escapeHtml(item.displayValue)}">${escapeHtml(item.displayValue)}</p>
          <p class="stat-card__label">${escapeHtml(item.label)}</p>
        </article>
      `)
      .join('')
  );

  setHtml(
    qs('[data-achievements-qual]'),
    (block.qualitative || [])
      .map((item) => `
        <article class="panel reveal">
          <h3 style="font-size:1.05rem;margin-bottom:0.5rem">${escapeHtml(item.title)}</h3>
          <p style="color:var(--color-text-muted);font-size:var(--fs-sm)">${escapeHtml(item.description)}</p>
        </article>
      `)
      .join('')
  );
}

export function renderExpertise(content) {
  const expertise = content.expertise;
  const core = content.about?.coreExpertise || [];
  setText(qs('[data-expertise-eyebrow]'), expertise.eyebrow);
  setText(qs('[data-expertise-title]'), expertise.title);
  setText(qs('[data-expertise-description]'), expertise.description);
  setText(qs('[data-skills-title]'), expertise.skillsTitle || 'Capability focus');

  setHtml(
    qs('[data-expertise-grid]'),
    core
      .map((item, index) => `
        <article class="expertise-item reveal" style="--reveal-delay:${index * 40}ms">
          <span class="expertise-item__index">${String(index + 1).padStart(2, '0')}</span>
          <h3>${escapeHtml(item.title)}</h3>
        </article>
      `)
      .join('')
  );

  setHtml(
    qs('[data-skills-cloud]'),
    (expertise.skills || [])
      .map((skill) => `<span class="skill-chip reveal">${escapeHtml(skill)}</span>`)
      .join('')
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
      .map((item, index) => `
        <button
          class="interactive-card reveal"
          type="button"
          data-open-detail="service"
          data-detail-id="${escapeHtml(item.id)}"
          style="--reveal-delay:${index * 40}ms"
        >
          <span class="card-badge">Service</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <span class="btn btn--ghost btn--small" aria-hidden="true">${escapeHtml(content.ui?.viewDetails || 'Explore the scope')}</span>
        </button>
      `)
      .join('')
  );

  const process = services.process;
  if (process) {
    setHtml(
      qs('[data-services-process]'),
      `
        <p class="eyebrow">${escapeHtml(process.eyebrow)}</p>
        <h3 style="font-size:1.35rem;margin-bottom:1rem">${escapeHtml(process.title)}</h3>
        <div class="qual-grid">
          ${(process.items || [])
            .map((item) => `
              <div>
                <h4 style="font-size:1rem;margin-bottom:0.4rem">${escapeHtml(item.title)}</h4>
                <p style="color:var(--color-text-muted);font-size:var(--fs-sm)">${escapeHtml(item.description)}</p>
              </div>
            `)
            .join('')}
        </div>
      `
    );
  }
}

export function renderExperience(content) {
  const experience = content.experience;
  setText(qs('[data-experience-eyebrow]'), experience.eyebrow);
  setText(qs('[data-experience-title]'), experience.title);
  setText(qs('[data-experience-description]'), experience.description);

  setHtml(
    qs('[data-experience-timeline]'),
    (experience.items || [])
      .map((item) => `
        <article class="timeline__item reveal">
          <span class="timeline__marker" aria-hidden="true"></span>
          <div class="timeline__body">
            <h3 class="timeline__org">${escapeHtml(item.organization)}</h3>
            <p class="timeline__role">${escapeHtml(item.role)}</p>
            <p class="timeline__period">${escapeHtml(item.period)}</p>
            <ul class="timeline__highlights">
              ${(item.highlights || []).map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
            </ul>
          </div>
        </article>
      `)
      .join('')
  );
}

export function renderPortfolio(content) {
  const portfolio = content.portfolio;
  setText(qs('[data-portfolio-eyebrow]'), portfolio.eyebrow);
  setText(qs('[data-portfolio-title]'), portfolio.title);
  setText(qs('[data-portfolio-description]'), portfolio.description);
  setText(qs('[data-portfolio-disclaimer]'), portfolio.disclaimer);

  setHtml(
    qs('[data-portfolio-filters]'),
    `
      <button class="filter-btn" type="button" data-portfolio-filter="all" aria-pressed="true">${escapeHtml(content.ui?.allFilter || 'All')}</button>
      ${(portfolio.categories || [])
        .map((cat) => `<button class="filter-btn" type="button" data-portfolio-filter="${escapeHtml(cat.id)}" aria-pressed="false">${escapeHtml(cat.label)}</button>`)
        .join('')}
    `
  );

  setHtml(
    qs('[data-portfolio-grid]'),
    (portfolio.items || [])
      .map((item) => `
        <button
          class="interactive-card reveal"
          type="button"
          data-open-detail="portfolio"
          data-detail-id="${escapeHtml(item.id)}"
          data-portfolio-item
          data-categories="${escapeHtml((item.categories || []).join(','))}"
        >
          <span class="card-badge">${escapeHtml(content.ui?.representativeBadge || 'Representative scope')}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <span class="btn btn--ghost btn--small" aria-hidden="true">${escapeHtml(content.ui?.viewDetails || 'Explore the scope')}</span>
        </button>
      `)
      .join('')
  );
}

export function renderTools(content) {
  const tools = content.tools;
  setText(qs('[data-tools-eyebrow]'), tools.eyebrow);
  setText(qs('[data-tools-title]'), tools.title);
  setText(qs('[data-tools-description]'), tools.description);
  setText(qs('[data-tools-disclaimer]'), tools.disclaimer);

  setHtml(
    qs('[data-tools-filters]'),
    `
      <button class="filter-btn" type="button" data-tools-filter="all" aria-pressed="true">${escapeHtml(content.ui?.allFilter || 'All')}</button>
      ${(tools.categories || [])
        .map((cat) => `<button class="filter-btn" type="button" data-tools-filter="${escapeHtml(cat.id)}" aria-pressed="false">${escapeHtml(cat.label)}</button>`)
        .join('')}
    `
  );

  setHtml(
    qs('[data-tools-grid]'),
    (tools.items || [])
      .map((item) => `
        <div class="tool-chip reveal" data-tools-item data-categories="${escapeHtml((item.categories || []).join(','))}">
          ${escapeHtml(item.name)}
        </div>
      `)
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
      .map((item) => {
        const milestone = milestones.get(item.milestoneId);
        return `
          <article class="edu-card reveal">
            <h3 style="font-size:1.2rem;margin-bottom:0.4rem">${escapeHtml(item.qualification)}</h3>
            <p>${escapeHtml(item.institution)}</p>
            <p class="timeline__period">${escapeHtml(item.period)}</p>
            ${milestone ? `<p class="stat-card__value" style="font-size:1.6rem;margin-top:0.75rem">${escapeHtml(milestone.displayValue)}</p>` : ''}
          </article>
        `;
      })
      .join('')
  );
}

export function renderContact(content) {
  const contact = content.contact;
  const profile = content.profile;
  setText(qs('[data-contact-eyebrow]'), contact.eyebrow);
  setText(qs('[data-contact-title]'), contact.title);
  setText(qs('[data-contact-description]'), contact.description);

  setHtml(
    qs('[data-contact-details]'),
    `
      <div class="contact-item">
        <span class="contact-item__label">Email</span>
        <a class="contact-item__value" href="mailto:${escapeHtml(profile.email)}" data-email-link>${escapeHtml(profile.email)}</a>
      </div>
      <div class="contact-item">
        <span class="contact-item__label">${escapeHtml(contact.locationLabel)}</span>
        <span class="contact-item__value">${escapeHtml(profile.location?.label || '')}</span>
      </div>
      <div class="contact-item">
        <span class="contact-item__label">${escapeHtml(contact.collaborationLabel)}</span>
        <span class="contact-item__value">${escapeHtml(profile.collaboration || '')}</span>
      </div>
      <div class="contact-item">
        <span class="contact-item__label">${escapeHtml(contact.workingHoursLabel)}</span>
        <span class="contact-item__value">${escapeHtml(profile.workingHours || '')}</span>
      </div>
    `
  );

  setHtml(
    qs('[data-contact-actions]'),
    `
      <a class="btn btn--primary" href="mailto:${escapeHtml(profile.email)}">${escapeHtml(contact.emailLabel)}</a>
      <button class="btn btn--ghost" type="button" data-copy-email>${escapeHtml(contact.copyEmailLabel)}</button>
    `
  );

  const composer = contact.composer;
  setHtml(
    qs('[data-contact-composer]'),
    `
      <h3>${escapeHtml(composer.title)}</h3>
      <p>${escapeHtml(composer.description)}</p>
      <form data-contact-form novalidate>
        <div class="form-field">
          <label for="contact-subject">${escapeHtml(composer.subjectLabel)}</label>
          <input id="contact-subject" name="subject" maxlength="160" placeholder="${escapeHtml(composer.subjectPlaceholder)}" required>
          <p class="form-error" data-subject-error hidden></p>
        </div>
        <div class="form-field">
          <label for="contact-message">${escapeHtml(composer.messageLabel)}</label>
          <textarea id="contact-message" name="message" maxlength="2000" placeholder="${escapeHtml(composer.messagePlaceholder)}" required></textarea>
          <p class="form-error" data-message-error hidden></p>
        </div>
        <button class="btn btn--primary" type="submit">${escapeHtml(composer.submitLabel)}</button>
        <p class="form-note">${escapeHtml(composer.privacyNote)}</p>
        <p class="form-success" data-form-success hidden></p>
      </form>
    `
  );
}

export function renderFooter(content) {
  setText(qs('[data-footer-signature]'), content.footer?.signature || '');
  const inixio = content.inixioProfile;
  setHtml(
    qs('[data-footer-meta]'),
    `
      <span>${escapeHtml(content.footer?.copyright || '')}</span><br>
      <span>${escapeHtml(content.footer?.disclaimer || '')}</span>
      ${inixio ? ` · <button class="btn btn--ghost btn--small" type="button" data-open-inixio style="margin-top:0.75rem">${escapeHtml(inixio.name)}</button>` : ''}
    `
  );
  setText(qs('[data-back-to-top-inline]'), content.footer?.backToTopLabel || 'Back to the beginning');
  qs('[data-back-to-top]')?.setAttribute('aria-label', content.ui?.backToTop || 'Back to top');
}

export function detailMarkup(type, item, ui = {}) {
  if (!item) return '';
  return `
    <div class="dialog__header">
      <div>
        <p class="eyebrow">${escapeHtml(type === 'service' ? 'Service detail' : ui.representativeBadge || 'Representative scope')}</p>
        <h2 id="detail-dialog-title" style="font-size:1.45rem">${escapeHtml(item.title)}</h2>
      </div>
      <button class="dialog__close" type="button" data-close-dialog aria-label="${escapeHtml(ui.closeDialog || 'Close details')}">×</button>
    </div>
    <p style="color:var(--color-text-muted)">${escapeHtml(item.summary || '')}</p>
    <div class="dialog__section">
      <h4>${escapeHtml(ui.directResponsibilities || 'My direct responsibilities')}</h4>
      ${listMarkup(item.directResponsibilities)}
    </div>
    <div class="dialog__section">
      <h4>${escapeHtml(ui.coordinatedSupport || 'Specialist support I can coordinate')}</h4>
      ${listMarkup(item.coordinatedSupport)}
    </div>
    <div class="dialog__section">
      <h4>${escapeHtml(ui.proposedDeliverables || 'Proposed deliverables')}</h4>
      ${listMarkup(item.proposedDeliverables)}
    </div>
  `;
}

export function inixioMarkup(profile, ui = {}) {
  if (!profile) return '';
  return `
    <div class="dialog__header">
      <div>
        <p class="eyebrow">${escapeHtml(profile.name)}</p>
        <h2 id="inixio-dialog-title" style="font-size:1.35rem">${escapeHtml(profile.founder)}</h2>
      </div>
      <button class="dialog__close" type="button" data-close-dialog aria-label="${escapeHtml(ui.closeDialog || 'Close details')}">×</button>
    </div>
    <p style="color:var(--color-text-muted)">${escapeHtml(profile.description)}</p>
    <div style="display:grid;grid-template-columns:auto 1fr;gap:1rem;align-items:center;margin:0.5rem 0 1rem">
      <img src="${escapeHtml(assetUrl(profile.ceoImage))}" alt="${escapeHtml(profile.ceoImageAlt || '')}" width="72" height="72" style="border-radius:999px;object-fit:cover;border:1px solid var(--color-border)">
      <div>
        <p style="font-weight:700">${escapeHtml(profile.title)}</p>
        <p style="color:var(--color-text-muted);font-size:var(--fs-sm)">${escapeHtml(profile.designation)}</p>
      </div>
    </div>
    <div class="dialog__section">
      <h4>${escapeHtml(profile.contactTitle)}</h4>
      <ul>
        <li><a href="${escapeHtml(profile.website)}" rel="noopener noreferrer" target="_blank">${escapeHtml(profile.websiteLabel)}: ${escapeHtml(profile.website)}</a></li>
        <li><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.emailLabel)}: ${escapeHtml(profile.email)}</a></li>
        <li>${escapeHtml(profile.phoneLabel)}: ${escapeHtml(profile.phone)}</li>
      </ul>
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
