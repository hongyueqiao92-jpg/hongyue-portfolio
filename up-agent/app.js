'use strict';
const nav=[...document.querySelectorAll('[data-section]')],sections=nav.map(a=>document.getElementById(a.dataset.section));
 let pending=false;
 function update(){let current=sections[0];sections.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.35)current=s});if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)current=sections[sections.length-1];nav.forEach(a=>a.dataset.section===current.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));pending=false}
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',update);update();

const formatSwitch = document.querySelector('.format-switch');
const formatButtons = [...formatSwitch.querySelectorAll('button')];
const caseLayout = document.querySelector('.case-layout');
const pdfView = document.getElementById('pdf-view');
const pdfPages = pdfView.querySelector('.pdf-pages');
const pdfTemplate = pdfView.querySelector('template');
let htmlScroll = 0;

function updatePdfPosition() {
  if (pdfView.hidden) return;
  const top = pdfPages.getBoundingClientRect().top + window.scrollY;
  pdfPages.style.setProperty('--pdf-pages-top', `${top}px`);
}

function setFormat(showPdf) {
  caseLayout.classList.toggle('is-pdf-view', showPdf);
  pdfView.hidden = !showPdf;
  formatButtons.forEach(item => item.setAttribute('aria-pressed', String((item.dataset.format === 'pdf') === showPdf)));

  if (showPdf && !pdfPages.hasChildNodes()) pdfPages.append(pdfTemplate.content.cloneNode(true));
  updatePdfPosition();
}

const initialTarget = document.getElementById(location.hash.slice(1));
formatSwitch.hidden = false;
setFormat(!initialTarget?.closest('.chapter'));
window.addEventListener('resize', updatePdfPosition);
formatSwitch.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-format]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;

  const showPdf = button.dataset.format === 'pdf';
  if (showPdf) htmlScroll = window.scrollY;
  setFormat(showPdf);
  window.scrollTo({ top: showPdf ? 0 : htmlScroll, behavior: 'instant' });
  if (!showPdf) update();
});
