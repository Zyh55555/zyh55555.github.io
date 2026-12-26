(() => {
  'use strict';
  const find = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const menu = find('#menu');
  const nav = find('nav');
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
  const navLinks = all('nav a');
  const sections = navLinks.map(a=>find(a.hash));
  let active = -1;
  function updateNavigation() {
    const threshold = find('header').offsetHeight + 65;
    let current = 0;
    sections.forEach((el,i) => { if(el.getBoundingClientRect().top < threshold) current = i; });
    if (Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 3) current = sections.length - 1;
    if (current === active) return;
    active = current;
    navLinks.forEach((a,i) => i===active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
  }
  let scrolled=false;
  function queueNavigation() {
    if (!scrolled) {
      scrolled=true;
      requestAnimationFrame(()=>{updateNavigation();scrolled=false;});
    }
  }
  window.addEventListener('scroll',queueNavigation,{passive:true});
  window.addEventListener('resize',queueNavigation);
  const filters = all('[data-filter]');
  const articles = all('.paper');
  const showAll = find('.show-all');
  const counts = {selected:'selected papers',all:'papers',review:'manuscripts under review'};
  const setFilter = mode => {
    if (!counts[mode]) mode='selected';
    filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===mode)));
    find('#papers').dataset.mode = mode;
    let count = 0;
    for (const el of articles) {
      el.hidden = !(mode === 'all' || (mode === 'selected' ? el.dataset.selected==='1' : el.classList.contains('review')));
      if (!el.hidden) count++;
    }
    showAll.hidden=mode!=='selected';
    find('#result-count').textContent = count+' '+counts[mode];
    queueNavigation();
  };
  for (const button of all('.info')) {
    const details = document.getElementById(button.getAttribute('aria-controls'));
    details.hidden=true;
    button.hidden=false;
    button.addEventListener('click',()=>{
      details.hidden=!details.hidden;
      button.setAttribute('aria-expanded',String(!details.hidden));
    });
  }
  find('.filters').hidden=false;
  for (const b of filters) b.addEventListener('click',()=>setFilter(b.dataset.filter));
  find('#show-all').addEventListener('click',()=>{
    setFilter('all');
    find('[data-filter="all"]').focus({preventScroll:true});
    find('#publications').scrollIntoView({block:'start'});
  });
  function revealHash() {
    const paper = articles.find(el => el.id===location.hash.slice(1));
    if(!paper) return false;
    setFilter(paper.classList.contains('review') ? 'review' : 'all');
    paper.scrollIntoView({block:'start'});
    return true;
  }
  if (!revealHash()) setFilter('selected');
  window.addEventListener('hashchange',revealHash);
  const viewer = find('#figure-viewer');
  const canvas = find('#figure-canvas');
  const zoom = find('#figure-zoom');
  function setZoom(on) {
    canvas.classList.toggle('zoomed', on);
    zoom.textContent = on ? 'Fit' : 'Zoom in';
    zoom.setAttribute('aria-pressed', String(on));
    canvas.scrollLeft = 0;
    canvas.scrollTop = 0;
  }
  for (const cover of all('.cover')) {
    cover.addEventListener('click', () => {
      const image = cover.querySelector('img').cloneNode();
      image.loading = 'eager';
      find('#figure-title').textContent = cover.dataset.caption;
      canvas.replaceChildren(image);
      setZoom(false);
      viewer.showModal();
    });
  }
  zoom.addEventListener('click', () => setZoom(!canvas.classList.contains('zoomed')));
  canvas.addEventListener('click', ev => {
    if (ev.target.tagName === 'IMG') zoom.click();
  });
  find('#figure-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', ev => {
    if (ev.target === viewer) viewer.close();
  });
  updateNavigation();
})();

(() => {
  const movie = document.querySelector('.campus video');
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
