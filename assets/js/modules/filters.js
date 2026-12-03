import { formatResults, qs, qsa } from './utils.js';

function bindFilterGroup({
  filterAttr,
  itemSelector,
  statusSelector,
  emptyLabel,
  noun,
  template
}) {
  const buttons = qsa(`[${filterAttr}]`);
  const items = qsa(itemSelector);
  const status = qs(statusSelector);

  const apply = (filter) => {
    let visible = 0;
    items.forEach((item) => {
      const categories = (item.dataset.categories || '').split(',').filter(Boolean);
      const show = filter === 'all' || categories.includes(filter);
      item.hidden = !show;
      if (show) visible += 1;
    });

    buttons.forEach((button) => {
      const value = button.getAttribute(filterAttr);
      button.setAttribute('aria-pressed', String(value === filter));
    });

    if (status) {
      status.textContent = visible
        ? formatResults(template, visible, noun)
        : emptyLabel;
    }
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      apply(button.getAttribute(filterAttr) || 'all');
    });
  });

  apply('all');
}

export function initFilters(content, settings) {
  if (settings.features?.portfolioFilters !== false) {
    bindFilterGroup({
      filterAttr: 'data-portfolio-filter',
      itemSelector: '[data-portfolio-item]',
      statusSelector: '[data-portfolio-status]',
      emptyLabel: content.ui?.emptyResults || 'Nothing in this category yet.',
      noun: content.ui?.portfolioResultNoun || 'representative scopes',
      template: content.ui?.resultsTemplate
    });
  }

  if (settings.features?.toolFilters !== false) {
    bindFilterGroup({
      filterAttr: 'data-tools-filter',
      itemSelector: '[data-tools-item]',
      statusSelector: '[data-tools-status]',
      emptyLabel: content.ui?.emptyResults || 'Nothing in this category yet.',
      noun: content.ui?.toolsResultNoun || 'tools',
      template: content.ui?.resultsTemplate
    });
  }
}
