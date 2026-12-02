/**
 * Aditya Borate: site behaviour
 * - light/dark toggle (the initial theme is set inline in <head> to avoid a flash)
 * - nav border once the page scrolls
 * - lightbox for the photo and design galleries
 * - "Thoseghar" scrollbar: a thin cascading fill in place of the native scrollbar
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNav();
  initLightbox();
  initFalls();
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
});

function initTheme() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  });
}

function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const update = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initLightbox() {
  const items = Array.from(document.querySelectorAll('.gallery button'));
  if (!items.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.innerHTML = `
    <button class="lb-close" aria-label="Close">&times;</button>
    <button class="lb-prev" aria-label="Previous image">&#8249;</button>
    <img alt="">
    <button class="lb-next" aria-label="Next image">&#8250;</button>`;
  document.body.appendChild(box);

  const img = box.querySelector('img');
  let index = 0;
  let opener = null;

  const show = (i) => {
    index = (i + items.length) % items.length;
    const src = items[index].querySelector('img');
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
  };

  const open = (i) => {
    opener = items[i];
    show(i);
    box.classList.add('open');
    document.body.style.overflow = 'hidden';
    box.querySelector('.lb-close').focus();
  };

  const close = () => {
    box.classList.remove('open');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  };

  items.forEach((el, i) => el.addEventListener('click', () => open(i)));
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
  box.addEventListener('click', (e) => { if (e.target === box) close(); });

  document.addEventListener('keydown', (e) => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
}

/* Thoseghar cascading scrollbar.
   The native scrollbar is hidden in CSS; this thin track shows how far down the page you
   are, with water streaks falling inside the fill. It still works as a scrollbar:
   click to jump, or drag. */
function initFalls() {
  const track = document.createElement('div');
  track.className = 'falls';
  track.setAttribute('aria-hidden', 'true');
  track.innerHTML = '<div class="falls-fill"></div><div class="falls-foam"></div>';
  document.body.appendChild(track);

  const root = document.documentElement;
  let ticking = false;

  const update = () => {
    ticking = false;
    const max = root.scrollHeight - window.innerHeight;
    track.classList.toggle('hidden', max <= 4);
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    track.style.setProperty('--p', p.toFixed(4));
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  new ResizeObserver(request).observe(document.body);
  update();

  // click / drag on the track scrolls the page
  const scrollToPointer = (e) => {
    const max = root.scrollHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, e.clientY / window.innerHeight));
    window.scrollTo({ top: p * max, behavior: 'instant' });
  };
  track.addEventListener('pointerdown', (e) => {
    track.setPointerCapture(e.pointerId);
    track.classList.add('dragging');
    scrollToPointer(e);
  });
  track.addEventListener('pointermove', (e) => {
    if (track.hasPointerCapture(e.pointerId)) scrollToPointer(e);
  });
  const end = (e) => {
    if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    track.classList.remove('dragging');
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
}
