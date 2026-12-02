'use strict';

const links = [...document.querySelectorAll('.case-layout > .chapters a[href^="#"]')];
const sections = links.map(link => document.getElementById(link.hash.slice(1)));

function updateCurrentChapter() {
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top < innerHeight * .35) current = index;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let frame;
addEventListener('scroll', () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(updateCurrentChapter);
}, { passive: true });
addEventListener('resize', updateCurrentChapter);
updateCurrentChapter();
