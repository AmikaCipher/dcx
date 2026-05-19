/**
 * Smooth FAQ accordion — animates real height (native details still handles a11y).
 */
const EASE_HEIGHT = '0.55s cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_FADE = '0.4s cubic-bezier(0.22, 1, 0.36, 1)';

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getPanel(details: HTMLDetailsElement): HTMLElement | null {
  const panel = details.querySelector('.faq-panel');
  return panel instanceof HTMLElement ? panel : null;
}

function setPanelTransition(panel: HTMLElement) {
  panel.style.overflow = 'hidden';
  panel.style.transition = `height ${EASE_HEIGHT}, opacity ${EASE_FADE}`;
}

function openPanel(details: HTMLDetailsElement, panel: HTMLElement): void {
  const inner = panel.querySelector('.faq-panel-inner');
  if (!(inner instanceof HTMLElement)) return;

  if (prefersReducedMotion()) {
    details.open = true;
    panel.style.height = 'auto';
    panel.style.opacity = '1';
    return;
  }

  details.open = true;
  panel.style.height = '0px';
  panel.style.opacity = '0';

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const target = inner.offsetHeight;
      panel.style.height = `${target}px`;
      panel.style.opacity = '1';
    });
  });

  const onEnd = (event: TransitionEvent) => {
    if (event.propertyName !== 'height' || !details.open) return;
    panel.style.height = 'auto';
    panel.removeEventListener('transitionend', onEnd);
  };
  panel.addEventListener('transitionend', onEnd);
}

function closePanel(details: HTMLDetailsElement, panel: HTMLElement): void {
  const inner = panel.querySelector('.faq-panel-inner');
  if (!(inner instanceof HTMLElement)) return;

  if (prefersReducedMotion()) {
    details.open = false;
    panel.style.height = '0px';
    panel.style.opacity = '0';
    return;
  }

  const current = inner.offsetHeight;
  panel.style.height = `${current}px`;
  panel.style.opacity = '1';

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      panel.style.height = '0px';
      panel.style.opacity = '0';
    });
  });

  const onEnd = (event: TransitionEvent) => {
    if (event.propertyName !== 'height') return;
    details.open = false;
    panel.removeEventListener('transitionend', onEnd);
  };
  panel.addEventListener('transitionend', onEnd);
}

function closeOtherItems(current: HTMLDetailsElement): void {
  for (const el of document.querySelectorAll('.faq-item[open]')) {
    if (el === current || !(el instanceof HTMLDetailsElement)) continue;
    const panel = getPanel(el);
    if (panel) closePanel(el, panel);
  }
}

function bindItem(details: HTMLDetailsElement): void {
  if (details.dataset.faqBound === 'true') return;
  details.dataset.faqBound = 'true';

  const summary = details.querySelector('summary');
  const panel = getPanel(details);
  if (!(summary instanceof HTMLElement) || !panel) return;

  setPanelTransition(panel);

  if (!details.open) {
    panel.style.height = '0px';
    panel.style.opacity = '0';
  } else {
    panel.style.height = 'auto';
    panel.style.opacity = '1';
  }

  summary.addEventListener('click', (event) => {
    event.preventDefault();

    if (details.open) {
      closePanel(details, panel);
      return;
    }

    closeOtherItems(details);
    openPanel(details, panel);
  });
}

export function initFaqAccordion(root: ParentNode = document): void {
  root.querySelectorAll('.faq-item').forEach((el) => {
    if (el instanceof HTMLDetailsElement) bindItem(el);
  });
}
