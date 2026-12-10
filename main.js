(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Base HTML is visible. Only offscreen elements are opted into scroll animation.
  const reveals = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-waiting');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.05 });
    reveals.forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) el.classList.add('is-waiting');
      observer.observe(el);
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        reveals.forEach(el => el.classList.remove('is-waiting'));
        observer.disconnect();
      }
    });
  }
  const work = document.querySelector('#work');
  const about = document.querySelector('#about');
  const links = [...document.querySelectorAll('[data-nav]')];
  let ticking = false;
  function updateNav() {
    const marker = innerHeight * 0.4;
    const current = work.getBoundingClientRect().top <= marker ? 'work' : about.getBoundingClientRect().top <= marker ? 'about' : '';
    links.forEach(link => current === link.dataset.nav ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateNav); } }, { passive: true });
  addEventListener('resize', updateNav);
  updateNav();
  document.querySelectorAll('details').forEach(details => {
    const summary = details.querySelector('summary');
    const body = details.querySelector('.summary-body');
    let animation;
    let target = details.open;
    summary.addEventListener('click', event => {
      if (!body.animate || reduced.matches) return;
      event.preventDefault();
      const height = details.open ? body.getBoundingClientRect().height : 0;
      if (animation) animation.cancel();
      target = !target;
      details.open = true;
      animation = body.animate([
        { height: `${height}px`, opacity: height ? 1 : 0 },
        { height: `${target ? body.scrollHeight : 0}px`, opacity: target ? 1 : 0 }
      ], { duration: target ? 280 : 200, easing: 'ease-out' });
      animation.onfinish = () => { details.open = target; animation = null; };
    });
    details.addEventListener('toggle', () => { if (!animation) target = details.open; });
    reduced.addEventListener('change', () => { if (animation && reduced.matches) { animation.cancel(); animation = null; details.open = target; } });
  });
})();

(() => {
  const section = document.querySelector('[data-expertise]');
  if (!section) return;
  const descriptions = {
    ai: ['AI', '围绕 AI 能力边界设计过程反馈、结果检查与人工控制。', 'UP Agent', 'up-agent/index.html'],
    education: ['Education', '从儿童的学习任务与师生的不同需求出发，梳理教育产品场景。', 'Education Design', 'education/index.html'],
    product: ['Product Experience', '把电商、教育与企业数据产品中的复杂任务组织成可操作的流程。', 'Persona 国际版', 'persona/index.html'],
    'ai education': ['AI × Education', '探索 AI 如何支持教育研究与学习场景中的具体任务。', 'Next I Do', 'nextedu/index.html'],
    'ai product': ['AI × Product Experience', '设计人机协作，让用户能理解生成过程、检查规则并决定是否提交。', 'UP Agent', 'up-agent/index.html'],
    'education product': ['Education × Product Experience', '将课堂上的个别沟通需求转化为可操作的私聊与提醒体验。', '好未来 TAL', 'tal/index.html'],
    'ai education product': ['AI × Education × Product Experience', '将教育需求、AI 能力与产品体验设计结合，让学习任务更容易理解和完成。', 'Education Design', 'education/index.html'],
  };
  const map = section.querySelector('.expertise-map');
  if ('IntersectionObserver' in window) {
    const entryObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      map.classList.add('is-entering');
      entryObserver.disconnect();
    }, { threshold: 0.2 });
    entryObserver.observe(map);
  } else {
    map.classList.add('is-entering');
  }

  const svg = map.querySelector('svg');
  const domains = [...svg.querySelectorAll('[data-domain]')];
  const controls = [...map.querySelectorAll('[data-region]')];
  const card = section.querySelector('#expertise-card');
  const heading = card.querySelector('h2');
  const description = card.querySelector('p');
  const link = card.querySelector('a');
  let displayed;
  let closeTimer;

  function highlight(key) {
    const activeDomains = key.split(' ');
    domains.forEach(circle => circle.classList.toggle('is-active', activeDomains.includes(circle.dataset.domain)));
    controls.forEach(button => {
      const active = button.dataset.region === key;
      button.classList.toggle('is-preview', active);
      button.setAttribute('aria-expanded', String(active));
    });
  }

  function show(key, x, y) {
    clearTimeout(closeTimer);
    if (key === displayed) return;
    displayed = key;
    const [title, sentence, label, href] = descriptions[key];
    heading.textContent = title;
    description.textContent = sentence;
    link.textContent = label;
    link.setAttribute('href', href);
    card.hidden = false;
    card.style.left = `${Math.max(12, Math.min(x, window.innerWidth - card.offsetWidth - 12))}px`;
    const below = y + 10;
    const top = below + card.offsetHeight <= window.innerHeight - 12 ? below : y - card.offsetHeight - 10;
    card.style.top = `${Math.max(12, top)}px`;
    highlight(key);
  }

  function hide() {
    clearTimeout(closeTimer);
    if (card.hidden) return;
    card.hidden = true;
    displayed = undefined;
    highlight('');
  }

  function scheduleHide() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (!card.contains(document.activeElement)) hide();
    }, 250);
  }

  function regionAt(event) {
    const pointer = svg.createSVGPoint();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    return domains.filter(circle => {
      const matrix = circle.getScreenCTM();
      if (!matrix) return false;
      const point = pointer.matrixTransform(matrix.inverse());
      const dx = point.x - Number(circle.getAttribute('cx'));
      const dy = point.y - Number(circle.getAttribute('cy'));
      return dx * dx + dy * dy <= Number(circle.getAttribute('r')) ** 2;
    }).map(circle => circle.dataset.domain).join(' ');
  }

  map.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const control = event.target.closest('[data-region]');
    const key = control ? control.dataset.region : regionAt(event);
    if (key) show(key, event.clientX, event.clientY);
    else scheduleHide();
  });

  map.addEventListener('click', event => {
    const control = event.target.closest('[data-region]');
    const key = control ? control.dataset.region : regionAt(event);
    if (!key) return;
    if (control && event.detail === 0) {
      const bounds = control.getBoundingClientRect();
      show(key, bounds.left, bounds.bottom);
      link.focus({ preventScroll: true });
    } else {
      show(key, event.clientX, event.clientY);
    }
  });

  map.addEventListener('pointerleave', scheduleHide);
  card.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  card.addEventListener('pointerleave', scheduleHide);
  card.addEventListener('focusout', scheduleHide);
  document.addEventListener('pointerdown', event => {
    if (!section.contains(event.target)) hide();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || card.hidden) return;
    if (card.contains(document.activeElement)) {
      controls.find(button => button.dataset.region === displayed)?.focus({ preventScroll: true });
    }
    hide();
  });
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();

(() => {
  const hero = document.querySelector('#about.hero');
  const scene = hero.querySelector('.hero-scene');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)');
  let frame = 0;
  let x = 0;
  let y = 0;

  function move() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      scene.style.setProperty('--hero-x', `${x}px`);
      scene.style.setProperty('--hero-y', `${y}px`);
      frame = 0;
    });
  }

  function reset() {
    x = y = 0;
    move();
  }

  reduced.addEventListener('change', reset);
  pointer.addEventListener('change', reset);
  hero.addEventListener('pointermove', (event) => {
    if (reduced.matches || !pointer.matches || event.pointerType !== 'mouse') return;
    x = (event.clientX / innerWidth - 0.5) * 32;
    y = (event.clientY / innerHeight - 0.5) * 24;
    move();
  }, { passive: true });
  hero.addEventListener('pointerleave', reset);
})();
