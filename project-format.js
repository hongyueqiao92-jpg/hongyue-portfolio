'use strict';

(() => {
  const formatSwitch = document.querySelector('.project-format-switch');
  const buttons = formatSwitch.querySelectorAll('button');
  const htmlSections = document.querySelectorAll('[data-project-html]');
  const pdf = document.getElementById('project-pdf');
  const pages = pdf.querySelector('.project-pdf-pages');
  const template = pdf.querySelector('template');
  let htmlScroll = 0;

  function updatePdfPosition() {
    if (pdf.hidden) return;
    const top = pages.getBoundingClientRect().top + window.scrollY;
    pages.style.setProperty('--pdf-pages-top', `${top}px`);
  }

  function setFormat(showPdf) {
    htmlSections.forEach(section => { section.hidden = showPdf; });
    pdf.hidden = !showPdf;
    buttons.forEach(item => item.setAttribute('aria-pressed', String((item.dataset.format === 'pdf') === showPdf)));

    if (showPdf && !pages.hasChildNodes()) pages.append(template.content.cloneNode(true));
    updatePdfPosition();
  }

  const initialTarget = document.getElementById(location.hash.slice(1));
  formatSwitch.hidden = false;
  setFormat(!initialTarget?.closest('[data-project-html]'));
  window.addEventListener('resize', updatePdfPosition);
  formatSwitch.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-format]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;

    const showPdf = button.dataset.format === 'pdf';
    if (showPdf) htmlScroll = window.scrollY;
    setFormat(showPdf);
    window.scrollTo({ top: showPdf ? 0 : htmlScroll, behavior: 'instant' });
  });
})();
