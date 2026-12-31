// Shared controls on the homepage and the web CV.
(() => {
  'use strict';
  // Both counters check the same local preference. Never infer identity from a network.
  window.siteCountingAllowed = function () {
    if (location.origin !== 'https://zyh55555.github.io' ||
        navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return false;
    try {
      const legacy = localStorage.getItem('readership-v2') || localStorage.getItem('readership-v1');
      return legacy !== 'off' && localStorage.getItem('yz-exclude-visits') !== '1';
    } catch {
      return false;
    }
  };

  const themeButton = document.querySelector('button.theme');
  if (themeButton && window.siteTheme) {
    const {apply, sync} = window.siteTheme;
    const root = document.documentElement;
    const next = {auto:'light', light:'dark', dark:'auto'};
    const label = {auto:'Auto (local time)', light:'Light', dark:'Dark'};
    function updateLabel() {
      const mode = root.dataset.preference;
      const hint = label[mode] + ' · Click for ' + label[next[mode]];
      themeButton.dataset.hint = hint;
      themeButton.setAttribute('aria-label', 'Theme: ' + hint);
    }
    function refresh() {
      sync();
      updateLabel();
    }
    refresh();
    themeButton.hidden = false;
    themeButton.addEventListener('click', () => {
      const mode = next[root.dataset.preference];
      apply(mode);
      try { localStorage.setItem('yz-theme',mode); } catch {}
      updateLabel();
    });
    window.addEventListener('storage', e => {
      if (e.key === 'yz-theme' || e.key === null) refresh();
    });
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    function tick() {
      if (!document.hidden && root.dataset.preference === 'auto') apply('auto');
      setTimeout(tick, 60000 - Date.now() % 60000);
    }
    tick();
  }

  const notice = document.getElementById('notice');
  const manual = document.getElementById('manual-copy');
  let timer;
  async function copy(text,what) {
    try {
      await navigator.clipboard.writeText(text);
      clearTimeout(timer);
      notice.textContent = what + ' copied';
      timer = setTimeout(()=>{notice.textContent='';},2100);
    } catch {
      const box = manual.querySelector('textarea');
      manual.querySelector('h3').textContent = 'Copy ' + what;
      box.value = text;
      box.rows = Math.min(14, text.split('\n').length+1);
      manual.showModal();
      box.select();
    }
  }
  for(const button of document.querySelectorAll('button.copy-mail,button.cite')){
    const email = button.classList.contains('copy-mail');
    const value = email ? button.previousElementSibling.getAttribute('href').slice(7) :
      button.closest('.paper').querySelector('.bib-entry').content.textContent.trim();
    button.addEventListener('click',()=>copy(value,email?'Email address':'BibTeX'));
    button.hidden=false;
  }

  // Load the public counter once. Theme changes must not count as new views.
  const visitors = document.getElementById('visitors');
  const map = document.getElementById('reader-map');
  if (visitors && map && window.siteCountingAllowed()) {
    const params = new URLSearchParams({
      cl: 'decdb5', w: 'a', t: 'tt', d: map.dataset.mapId, co: 'fbf7ef',
      cmo: '854127', cmn: 'e99a21', ct: '75391f'
    });
    const script = document.createElement('script');
    script.id = 'mapmyvisitors';
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = 'https://mapmyvisitors.com/map.js?' + params;

    // The map needs a measurable parent before it draws its responsive SVG.
    visitors.hidden = false;
    visitors.style.visibility = 'hidden';
    const observer = new MutationObserver(() => {
      if (map.querySelector('svg, canvas, img')) finish(true);
    });
    const deadline = setTimeout(() => finish(false), 15000);
    function finish(ready) {
      observer.disconnect();
      clearTimeout(deadline);
      visitors.hidden = !ready;
      visitors.style.removeProperty('visibility');
      if (!ready) return;

      // MapMyVisitors measures its graphic only once. Resize the whole drawing
      // (including its markers) without reloading the counter on rotation.
      const graphic = map.querySelector('.mapmyvisitors-map');
      if (graphic && typeof ResizeObserver !== 'undefined') {
        const fit = () => {
          if (map.clientWidth && graphic.offsetWidth) {
            graphic.style.zoom = Math.min(1, map.clientWidth / graphic.offsetWidth);
          }
        };
        fit();
        new ResizeObserver(fit).observe(map);
      }
      const stats = map.querySelector('a[href^="http://mapmyvisitors.com/"]');
      if (stats) stats.protocol = 'https:';
      if (graphic && typeof ResizeObserver !== "undefined" && document.head) {
        const load = (tag, url) => new Promise((resolve,reject)=>{
          const item=document.createElement(tag);
          if(tag==='link'){item.rel='stylesheet';item.href=url}
          else item.src=url;
          item.onload=resolve;
          item.onerror=reject;
          document.head.append(item);
        });
        const cdn='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/';
        Promise.all([load('link',cdn+'leaflet.css'),load('link','visitor-atlas.css?v=3'),
          load('script',cdn+'leaflet.js'),load('script','https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js')]).then(()=>load('script','visitor-atlas.js?v=5'))
          .catch(()=>{/* Keep the original widget when the map cannot load. */});
      }
      if (location.hash === '#visitors') {
        visitors.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    observer.observe(map, {childList:true, subtree:true});
    script.onerror = () => finish(false);
    map.append(script);
  }
})();

(() => {
  'use strict';
  const find = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const menu = find('#menu');
  if (!menu) return;
  const nav = find('nav');
  window.addEventListener('pageshow',()=>toggleMenu(false));
  matchMedia('(max-width:740px)').addEventListener?.('change',()=>toggleMenu(false));
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open',open);
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    toggleMenu(open);
    if (open) find('nav a').focus({preventScroll:true});
  
  });
  document.addEventListener('click', ev => {
    if (!menu.contains(ev.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', ev => {
    if (!ev.target.closest('header')) toggleMenu(false);
  });
  // Details work on both the home page and the complete publication list.
  for (const button of all('.info')) {
    const details = document.getElementById(button.getAttribute('aria-controls'));
    button.hidden = false;
    function expand(open) {
      details.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    }
    expand(location.hash === '#' + details.id);
    button.addEventListener('click', () => expand(details.hidden));
  }

  const papers = find('#papers');
  if (papers) {
    const filters = all('[data-filter]');
    const articles = all('#papers .paper');
    const labels = {selected:'selected papers', all:'papers', published:'published and accepted papers', review:'manuscripts'};
    const matches = (article,mode) => mode==='all' || (mode==='selected' ?
      article.dataset.selected==='1' : article.classList.contains(mode));
    const targetPaper = () => document.getElementById(location.hash.slice(1))?.closest('.paper');
    function setFilter(mode) {
      if (!filters.some(button=>button.dataset.filter===mode)) mode='all';
      filters.forEach(button=>button.setAttribute('aria-pressed', String(button.dataset.filter===mode)));
      papers.dataset.mode = mode;
      let count = 0;
      for (const article of articles) {
        article.hidden = !matches(article,mode);
        if (!article.hidden) count++;
      }
      find('#published').hidden = mode!=='all';
      find('#manuscripts').hidden = mode!=='all';
      find('#result-count').textContent = count+' '+labels[mode];
    }
    function readURL() {
      const paper = targetPaper();
      let mode = new URL(location.href).searchParams.get('filter') || 'all';
      if ((paper && !matches(paper, mode)) || ['#published','#manuscripts'].includes(location.hash)) mode='all';
      setFilter(mode);
      if (paper && location.hash.endsWith('-details')) {
        const button = paper.querySelector('.info');
        if (button?.getAttribute('aria-expanded')==='false') button.click();
      }
      if (paper) paper.scrollIntoView({block:'start',behavior:'instant'});
    }
    for (const b of filters) {
      const mode = b.dataset.filter;
      const number = b.querySelector('span');
      if (number) number.textContent=articles.filter(el=>matches(el, mode)).length;
      b.addEventListener('click', () => {
        const url = new URL(location.href);
        url.hash='';
        if (mode==='all') url.searchParams.delete('filter');
        else url.searchParams.set('filter',mode);
        setFilter(mode);
        if (location.protocol!=='file:' && url.href!==location.href) history.pushState(null,'',url);
      });
    }
    find('.filters').hidden=false;
    readURL();
    window.addEventListener('hashchange',readURL);
    window.addEventListener('popstate',readURL);
  }

  const viewer = find('#figure-viewer');
  if (!viewer) return;
  const canvas = find('#figure-canvas');
  const zoom = find('#figure-zoom');
  function setZoom(on, point) {
    const photo = canvas.querySelector('img');
    const isAlbum = viewer.classList.contains('cb-view');
    const before = on && isAlbum && photo ? photo.getBoundingClientRect() : null;
    canvas.classList.toggle('zoomed', on);
    zoom.textContent = on ? 'Fit' : 'Zoom in';
    zoom.setAttribute('aria-pressed', String(on));
    if (!before || !before.width || !before.height) {
      canvas.style.removeProperty('--detail-width');
      canvas.scrollLeft = canvas.scrollTop = 0;
      return;
    }
    // Keep the point under the cursor in view. The toolbar zooms around the centre.
    const x = point ? (point.clientX - before.left) / before.width : .5;
    const y = point ? (point.clientY - before.top) / before.height : .5;
    canvas.style.setProperty('--detail-width', Math.round(before.width * 2.25) + 'px');
    const area = canvas.getBoundingClientRect();
    canvas.scrollLeft = photo.offsetWidth * x - (point ? point.clientX - area.left : area.width / 2);
    canvas.scrollTop = photo.offsetHeight * y - (point ? point.clientY - area.top : area.height / 2);
  }
  const album = find('#cb-album');
  const slides = all('#cb-album .cb-strip button');
  let current = 0;
  function displayPhoto(button) {
    const image = button.querySelector('img').cloneNode();
    image.loading = 'eager';
    const inAlbum = album && !album.hidden;
    viewer.classList.toggle('cb-view', !!inAlbum);
    if (album) {
      const count = find('#cb-count');
      count.hidden = !inAlbum;
      count.textContent = inAlbum ? (current + 1) + ' / ' + slides.length : '';
    }
    find('#figure-title').textContent = button.dataset.caption;
    canvas.replaceChildren(image);
    setZoom(false);
    if (!viewer.open) viewer.showModal();
  }
  function showSlide(index) {
    slides[current].removeAttribute('aria-current');
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    slide.setAttribute('aria-current', 'true');
    album.hidden = false;
    displayPhoto(slide);
    const strip = slide.parentElement;
    strip.scrollLeft = slide.offsetLeft - (strip.clientWidth - slide.offsetWidth) / 2;
  }
  if (album && slides.length) {
    const open = find('#cb-open');
    open.hidden = false;
    open.addEventListener('click', () => showSlide(0));
    slides.forEach((slide, i) => slide.addEventListener('click', () => showSlide(i)));
    find('#cb-prev').addEventListener('click', () => showSlide(current - 1));
    find('#cb-next').addEventListener('click', () => showSlide(current + 1));
    viewer.addEventListener('keydown', ev => {
      if (album.hidden || canvas.classList.contains('zoomed') || ev.altKey || ev.metaKey) return;
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
      ev.preventDefault();
      showSlide(current + (ev.key === 'ArrowRight' ? 1 : -1));
      if (ev.target.closest('.cb-strip')) slides[current].focus({preventScroll:true});
    });
    let start;
    canvas.addEventListener('touchstart', ev => {
      start = !album.hidden && !canvas.classList.contains('zoomed') && ev.touches.length === 1
        ? ev.touches[0] : null;
    }, {passive:true});
    canvas.addEventListener('touchend', ev => {
      if (!start || ev.touches.length) return;
      const end = ev.changedTouches[0];
      const dx = end.clientX - start.clientX;
      if (Math.abs(dx) > Math.max(48, Math.abs(end.clientY - start.clientY) * 1.5)) {
        showSlide(current + (dx < 0 ? 1 : -1));
      }
      start = null;
    }, {passive:true});
    viewer.addEventListener('close', () => {
      album.hidden = true;
      find('#cb-count').hidden = true;
      viewer.classList.remove('cb-view');
    });
  }
  for (const cover of all('.cover')) {
    cover.addEventListener('click', () => {
      if (cover.closest('#cb-basement')) {
        const index = slides.findIndex(s => s.firstElementChild.src === cover.querySelector('img').src);
        if (index !== -1) return showSlide(index);
      }
      if (album) album.hidden = true;
      displayPhoto(cover);
    });
  }
  zoom.addEventListener('click', () => setZoom(!canvas.classList.contains('zoomed')));
  canvas.addEventListener('click', ev => {
    if (ev.target.tagName !== 'IMG') return;
    if (viewer.classList.contains('cb-view')) {
      setZoom(!canvas.classList.contains('zoomed'), ev);
    } else zoom.click();
  });
  find('#figure-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', ev => {
    if (ev.target === viewer) viewer.close();
  });
})();

(() => {
  const movie = document.querySelector('.campus video');
  if (!movie) return;
  const button = document.querySelector('.campus-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = !reduce.matches && !navigator.connection?.saveData;
  let visible = !('IntersectionObserver' in window);
  function paint() {
    const playing = !movie.paused;
    button.dataset.playing = String(playing);
    const label = (playing ? 'Pause' : 'Play') + ' campus video';
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  function refresh() {
    if (!wanted || !visible || document.hidden || location.hash === '#cv') {
      movie.pause();
    } else {
      movie.muted = true;
      movie.play().catch(paint);
    }
  }
  button.addEventListener('click', () => {
    wanted = movie.paused;
    visible = true;
    refresh();
  });
  movie.addEventListener('play', paint);
  movie.addEventListener('pause', paint);
  movie.addEventListener('error', () => { button.hidden = true; });
  button.hidden = false;
  paint();
  if (reduce.addEventListener) reduce.addEventListener('change', () => {
    wanted = !reduce.matches && !navigator.connection?.saveData;
    refresh();
  });
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('hashchange', refresh);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(movie);
  } else refresh();
})();
