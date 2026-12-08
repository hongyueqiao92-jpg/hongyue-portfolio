'use strict';

(() => {
  const formatSwitch = document.querySelector('.project-format-switch');
  const buttons = formatSwitch.querySelectorAll('button');
  const htmlSections = document.querySelectorAll('[data-project-html]');
  const pdf = document.getElementById('project-pdf');
  const pages = pdf.querySelector('.project-pdf-pages');
  const template = pdf.querySelector('template');
  let htmlScroll = 0;

  formatSwitch.hidden = false;
  formatSwitch.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-format]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;

    const showPdf = button.dataset.format === 'pdf';
    if (showPdf) htmlScroll = window.scrollY;
    htmlSections.forEach(section => { section.hidden = showPdf; });
    pdf.hidden = !showPdf;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));

    if (showPdf && !pages.hasChildNodes()) pages.append(template.content.cloneNode(true));
    window.scrollTo({ top: showPdf ? 0 : htmlScroll, behavior: 'instant' });
  });
})();
