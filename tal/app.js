'use strict';
const dialog = document.querySelector('#image-dialog');
const viewer = document.querySelector('#viewer-image');
const stage = document.querySelector('.image-stage');
const sizeToggle = document.querySelector('#size-toggle');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let trigger = null;
let previousOverflow = '';
function resetSize() {
  stage.classList.remove('actual', 'dragging');
  sizeToggle.textContent = '原始尺寸';
  sizeToggle.setAttribute('aria-pressed', 'false');
  stage.scrollTo(0, 0);
}
if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.zoom-trigger').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      viewer.src = link.href;
      viewer.alt = link.closest('figure').querySelector('img').alt;
      document.querySelector('#image-title').textContent = link.dataset.label;
      resetSize();
      previousOverflow = document.body.style.overflow;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    });
  });
  document.querySelector('#close-viewer').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button, [tabindex="0"]')];
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    resetSize();
    trigger?.focus({ preventScroll: true });
  });
  sizeToggle.addEventListener('click', () => {
    const actual = stage.classList.toggle('actual');
    sizeToggle.textContent = actual ? '适应窗口' : '原始尺寸';
    sizeToggle.setAttribute('aria-pressed', String(actual));
    stage.scrollTo(0, 0);
  });
  let drag = null;
  stage.addEventListener('pointerdown', event => {
    if (!stage.classList.contains('actual') || event.pointerType !== 'mouse' || event.button !== 0) return;
    event.preventDefault();
    drag = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (!drag) return;
    stage.scrollLeft = drag.left - event.clientX + drag.x;
    stage.scrollTop = drag.top - event.clientY + drag.y;
  });
  const endDrag = () => { drag = null; stage.classList.remove('dragging'); };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  viewer.addEventListener('dragstart', event => event.preventDefault());
}
// 内容默认可见；动画只增强首次进入视口的阅读节奏。
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    if (!motion.matches) entry.target.classList.add('reveal-once');
    observer.unobserve(entry.target);
  }), { threshold: 0.08 });
  document.querySelectorAll('.chapter>h2,.cover-layout,.overview,.detail,.feedback-section,.startup-grid,.compare-figure,.scene,.submission-grid,.p7-logic,.review-feedback').forEach(element => observer.observe(element));
}
motion.addEventListener('change', () => {
  if (motion.matches) document.querySelectorAll('.reveal-once').forEach(element => {
    element.getAnimations().forEach(animation => animation.cancel());
    element.classList.remove('reveal-once');
  });
});

// 迁移V0.3文字章节导航，目标改为整合后的八章。
 const nav=[...document.querySelectorAll('[data-section]')],sections=nav.map(a=>document.getElementById(a.dataset.section));
 let pending=false;
 function update(){let current=sections[0];sections.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.35)current=s});if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)current=sections[sections.length-1];nav.forEach(a=>a.dataset.section===current.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));pending=false}
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',update);update();
