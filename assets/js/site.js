(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollBehavior = () => motion.matches ? 'auto' : 'smooth';

  for (const image of $$('img[src]')) {
    const markUnavailable = () => {
      const photo = image.closest('.photo');
      if (photo) photo.classList.add('unavailable');
      else image.hidden = true;
    };
    image.addEventListener('error', markUnavailable);
    if (image.complete && !image.naturalWidth) markUnavailable();
  }

  for (const gallery of $$('.gallery')) {
    const wrap = gallery.closest('.gallery-wrap');
    const cards = $$('.photo', gallery);
    const previous = $('[data-scroll="-1"]', wrap);
    const next = $('[data-scroll="1"]', wrap);
    const counter = $('.gallery-count', wrap);
    let selected = 0;
    let destination = null;
    let settle;

    function snapPositions() {
      const first = cards[0].offsetLeft;
      const max = Math.max(0, gallery.scrollWidth - gallery.clientWidth);
      return cards.map(card => Math.min(max, Math.max(0, card.offsetLeft - first)));
    }

    function showPosition() {
      const position = (selected + 1) + ' / ' + cards.length;
      if (counter.textContent !== position) counter.textContent = position;
      previous.disabled = selected === 0;
      next.disabled = selected === cards.length - 1;
    }

    function trackScroll() {
      const left = gallery.scrollLeft;
      const stops = snapPositions();
      if (destination !== null && Math.abs(stops[destination] - left) > 2) return;
      destination = null;
      selected = stops.reduce((closest, stop, index) =>
        Math.abs(stop - left) < Math.abs(stops[closest] - left) ? index : closest, 0);
      showPosition();
    }

    function step(direction) {
      const target = Math.min(cards.length - 1, Math.max(0, (destination ?? selected) + direction));
      destination = target;
      selected = target;
      showPosition();
      gallery.scrollTo({ left: snapPositions()[target], behavior: scrollBehavior() });
      clearTimeout(settle);
      settle = setTimeout(() => {
        destination = null;
        trackScroll();
      }, 550);
    }

    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    gallery.addEventListener('scroll', trackScroll, { passive: true });
    gallery.addEventListener('pointerdown', () => { destination = null; });
    gallery.addEventListener('keydown', event => {
      if (event.target !== gallery || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    });
    if ('ResizeObserver' in window) new ResizeObserver(trackScroll).observe(gallery);
    showPosition();
  }

  const modal = $('#modal');
  const stage = $('.modal-stage', modal);
  const image = $('#modalImage');
  const caption = $('#modalCaption');
  const source = $('#modalSource');
  const counter = $('#photoCount');
  const closeModal = $('#closeModal');
  const previousPhoto = $('#prevPhoto');
  const nextPhoto = $('#nextPhoto');
  const enlargePhoto = $('#enlargePhoto');
  let photos = [];
  let photoIndex = 0;
  let opener;
  let swipeStart;

  function resetEnlargement() {
    stage.classList.remove('enlarged');
    stage.style.removeProperty('--enlarged-width');
    enlargePhoto.setAttribute('aria-pressed', 'false');
    enlargePhoto.textContent = 'تكبير ＋';
    stage.scrollTo(0, 0);
  }

  function showPhoto() {
    const photo = photos[photoIndex];
    resetEnlargement();
    caption.textContent = photo.dataset.caption;
    source.href = photo.dataset.source;
    source.textContent = photo.dataset.credit + ' ↗';
    counter.textContent = (photoIndex + 1) + ' / ' + photos.length;
    previousPhoto.disabled = photoIndex === 0;
    nextPhoto.disabled = photoIndex === photos.length - 1;
    enlargePhoto.disabled = true;
    image.alt = photo.dataset.caption;
    image.src = photo.dataset.image;
    if (image.complete && image.naturalWidth) enlargePhoto.disabled = false;
  }

  function movePhoto(direction) {
    const target = photoIndex + direction;
    if (target < 0 || target >= photos.length) return;
    photoIndex = target;
    showPhoto();
  }

  for (const button of $$('.zoom')) {
    button.addEventListener('click', () => {
      photos = $$('.zoom', button.closest('.gallery'));
      photoIndex = photos.indexOf(button);
      opener = button;
      showPhoto();
      modal.showModal();
      document.documentElement.classList.add('viewing-photo');
      closeModal.focus();
    });
  }

  image.addEventListener('load', () => { enlargePhoto.disabled = false; });
  closeModal.addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('viewing-photo');
    image.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });
  previousPhoto.addEventListener('click', () => movePhoto(-1));
  nextPhoto.addEventListener('click', () => movePhoto(1));
  enlargePhoto.addEventListener('click', () => {
    if (stage.classList.contains('enlarged')) {
      resetEnlargement();
      return;
    }
    const width = image.getBoundingClientRect().width;
    stage.style.setProperty('--enlarged-width', (2 * width) + 'px');
    stage.classList.add('enlarged');
    enlargePhoto.setAttribute('aria-pressed', 'true');
    enlargePhoto.textContent = 'تصغير −';
    stage.scrollTo((stage.scrollWidth - stage.clientWidth) / 2, (stage.scrollHeight - stage.clientHeight) / 2);
  });
  document.addEventListener('keydown', event => {
    if (!modal.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      modal.close();
      return;
    }
    if (stage.classList.contains('enlarged') && event.target === stage) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
  });
  stage.addEventListener('touchstart', event => {
    swipeStart = event.touches.length === 1 && !stage.classList.contains('enlarged')
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!swipeStart || event.touches.length) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - swipeStart.x;
    const y = touch.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(x) > 48 && Math.abs(x) > 1.3 * Math.abs(y)) movePhoto(x < 0 ? 1 : -1);
  }, { passive: true });
  stage.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });

  const inputs = $$('.calc-num');
  const initial = inputs.map(input => input.value);
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'ILS', maximumFractionDigits: 0
  });
  const format = value => currency.format(value);

  function recalculate() {
    const values = inputs.map(input => Math.max(0, Number(input.value) || 0));
    const sum = values.reduce((a, b) => a + b, 0);
    const base = values[0] + values[1];
    $('#calcTotal').textContent = format(sum);
    $('#perperson').textContent = format(sum / 2) + ' للشخص';
    $('#baseStatus').textContent = 'الطيران والفندق: ' + format(base) + ' — ' +
      (base <= 13000 ? 'ضمن سقف ₪13,000، متبقٍ ' + format(13000 - base) : 'يتجاوز السقف بـ ' + format(base - 13000));
  }

  inputs.forEach(input => input.addEventListener('input', recalculate));
  $('#resetCalc').addEventListener('click', () => {
    inputs.forEach((input, i) => { input.value = initial[i]; });
    recalculate();
  });
  recalculate();

  const checks = $$('.check-row input');
  const checklistKey = 'vienna2027-checklist';
  try {
    const saved = JSON.parse(localStorage.getItem(checklistKey) || '[]');
    if (Array.isArray(saved)) checks.forEach((input, i) => { input.checked = !!saved[i]; });
  } catch {}

  function updateChecklist() {
    const count = checks.filter(input => input.checked).length;
    $('#checkCount').textContent = count + ' / ' + checks.length;
    $('#checkProgress').style.width = (100 * count / checks.length) + '%';
    try {
      localStorage.setItem(checklistKey, JSON.stringify(checks.map(input => input.checked)));
    } catch {}
  }

  checks.forEach(input => input.addEventListener('change', updateChecklist));
  updateChecklist();

  const copy = $('#copyRequest');
  copy.addEventListener('click', async () => {
    const text = $('.note [lang="en"]', $('#hotel')).textContent;
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = 'تم النسخ';
    } catch {
      const fallback = document.createElement('textarea');
      fallback.value = text;
      fallback.className = 'clipboard-fallback';
      document.body.append(fallback);
      fallback.select();
      try {
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
        copy.textContent = 'تم النسخ';
      } catch {
        window.prompt('انسخ النص', text);
      } finally {
        fallback.remove();
        copy.focus();
      }
    }
  });

  const sections = $$('.slide');
  const navigation = $$('.nav a');
  const presentation = $('.present-controls');
  const start = $('#startPresent');
  const stop = $('#stopPresent');
  const previousSlide = $('#prevSlide');
  const nextSlide = $('#nextSlide');
  const slideName = $('#slideName');
  const header = $('.top');
  let pendingSlide = null;
  let pendingTimeout;
  let frame;

  function visibleSlide() {
    const edge = header.getBoundingClientRect().height + 42;
    let index = 0;
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      return sections.length - 1;
    }
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= edge) index = i;
    });
    return index;
  }

  function updateNavigation() {
    const index = visibleSlide();
    navigation.forEach(link => {
      const active = link.hash === '#' + sections[index].id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (pendingSlide === index) pendingSlide = null;
    const presentationIndex = pendingSlide ?? index;
    const position = (presentationIndex + 1) + ' / ' + sections.length;
    if (slideName.textContent !== position) slideName.textContent = position;
    previousSlide.disabled = presentationIndex === 0;
    nextSlide.disabled = presentationIndex === sections.length - 1;
  }

  function goToSlide(index) {
    pendingSlide = Math.max(0, Math.min(sections.length - 1, index));
    sections[pendingSlide].scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    updateNavigation();
    clearTimeout(pendingTimeout);
    pendingTimeout = setTimeout(() => {
      pendingSlide = null;
      updateNavigation();
    }, 750);
  }

  function stepSlide(direction) {
    goToSlide((pendingSlide ?? visibleSlide()) + direction);
  }

  function stopPresentation() {
    const index = pendingSlide ?? visibleSlide();
    document.body.classList.remove('present');
    start.setAttribute('aria-expanded', 'false');
    goToSlide(index);
    start.focus({ preventScroll: true });
  }

  start.addEventListener('click', () => {
    const index = visibleSlide();
    document.body.classList.add('present');
    start.setAttribute('aria-expanded', 'true');
    goToSlide(index);
    stop.focus({ preventScroll: true });
  });
  stop.addEventListener('click', stopPresentation);
  nextSlide.addEventListener('click', () => stepSlide(1));
  previousSlide.addEventListener('click', () => stepSlide(-1));
  document.addEventListener('keydown', event => {
    if (modal.open || !document.body.classList.contains('present') || event.defaultPrevented) return;
    if (event.key === 'Escape') {
      stopPresentation();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (event.target.closest('input, textarea, select, .gallery-wrap') && !presentation.contains(event.target)) return;
    event.preventDefault();
    stepSlide(event.key === 'ArrowLeft' ? -1 : 1);
  });
  window.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      updateNavigation();
    });
  }, { passive: true });
  window.addEventListener('resize', updateNavigation);
  updateNavigation();
})();
