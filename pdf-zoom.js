document.addEventListener('DOMContentLoaded', () => {
  const pages = document.querySelector('.pdf-pages, .project-pdf-pages');
  const source = pages.childElementCount ? pages : pages.parentElement.querySelector('template').content;
  source.querySelectorAll('img').forEach(img => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', '放大查看 ' + img.alt);
    img.title = '点击放大';
  });

  const viewer = document.createElement('dialog');
  viewer.className = 'pdf-zoom';
  viewer.setAttribute('aria-label', 'PDF 单页放大查看');
  viewer.innerHTML = `
    <div class="zoom-stage"><img alt="" draggable="false"></div>
    <div class="zoom-tools">
      <button type="button" aria-label="缩小">−</button>
      <button type="button" aria-label="还原至适合窗口" title="还原至适合窗口"></button>
      <button type="button" aria-label="放大">+</button>
      <button type="button" aria-label="关闭" autofocus>×</button>
    </div>`;
  document.body.append(viewer);
  const stage = viewer.firstElementChild;
  const image = stage.firstElementChild;
  const [minus, reset, plus, close] = viewer.querySelectorAll('button');
  let scale = 1;
  let ratio;

  function resize(value, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
    const bounds = image.getBoundingClientRect();
    const u = bounds.width ? (x - bounds.left) / bounds.width : .5;
    const v = bounds.height ? (y - bounds.top) / bounds.height : .5;
    scale = Math.max(1, Math.min(4, value));
    image.style.width = Math.min(stage.clientWidth, stage.clientHeight * ratio) * scale + 'px';
    stage.scrollLeft = image.offsetWidth * u - x;
    stage.scrollTop = image.offsetHeight * v - y;
    reset.textContent = Math.round(scale * 100) + '%';
    minus.disabled = scale === 1;
    plus.disabled = scale === 4;
  }

  pages.addEventListener('click', event => {
    const page = event.target;
    if (page.tagName !== 'IMG') return;
    image.src = page.currentSrc || page.src;
    image.alt = page.alt;
    ratio = page.naturalWidth ? page.naturalWidth / page.naturalHeight : page.width / page.height;
    image.style.aspectRatio = String(ratio);
    viewer.showModal();
    image.style.width = '0px';
    resize(1.5);
  });
  pages.addEventListener('keydown', event => {
    if (event.target.tagName === 'IMG' && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      event.target.click();
    }
  });
  minus.onclick = () => resize(scale - .5);
  plus.onclick = () => resize(scale + .5);
  reset.onclick = () => resize(1);
  close.onclick = () => viewer.close();
  window.addEventListener('resize', () => { if (viewer.open) resize(scale); });
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    const left = stage.scrollLeft + event.clientX;
    const top = stage.scrollTop + event.clientY;
    stage.onpointermove = e => stage.scrollTo(left - e.clientX, top - e.clientY);
  });
  stage.onlostpointercapture = () => { stage.onpointermove = null; };
});
