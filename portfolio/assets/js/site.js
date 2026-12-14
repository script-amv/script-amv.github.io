/* site.js — progressive enhancement; pages read fully without it. */
(() => {
  const d = document;
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  d.documentElement.classList.add('js');

  /* 1 Trace: .parts button[data-part] shows [data-part] marks/notes in its .family.
     Hover/focus previews, click pins. */
  $$('.parts').forEach(t => {
    const scope = t.closest('.family,[data-trace-scope]') || d;
    const btns = $$('button[data-part]', t);
    if (!btns.length) return;
    let pinned = (btns.find(b => b.getAttribute('aria-pressed') == 'true') || btns[0]).dataset.part;
    const show = p => $$('[data-part]:not(button)', scope).forEach(m => m.classList.toggle('is-on', m.dataset.part == p));
    btns.forEach(b => {
      const p = b.dataset.part, row = b.closest('tr') || b;
      b.addEventListener('click', () => {
        pinned = p;
        btns.forEach(x => x.setAttribute('aria-pressed', x == b));
        show(p);
      });
      if (row != b) row.addEventListener('click', e => { if (!b.contains(e.target)) b.click(); });
      row.addEventListener('mouseenter', () => show(p));
      row.addEventListener('mouseleave', () => show(pinned));
      b.addEventListener('focus', () => show(p));
      b.addEventListener('blur', () => show(pinned));
    });
    show(pinned);
  });

  /* 2 Mobile menu */
  const h = d.querySelector('.hdr'), mb = h && h.querySelector('.hdr__menu'), nav = h && h.querySelector('.hdr__nav');
  if (mb && nav) {
    const isOpen = () => h.classList.contains('hdr--open');
    const set = (o, f) => {
      mb.setAttribute('aria-expanded', o);
      h.classList.toggle('hdr--open', o);
      if (o) { const a = nav.querySelector('a'); a && a.focus(); } else if (f) mb.focus();
    };
    mb.addEventListener('click', () => set(!isOpen()));
    d.addEventListener('keydown', e => { if (e.key == 'Escape' && isOpen()) set(false, 1); });
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    h.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !h.contains(e.relatedTarget)) set(false); });
    matchMedia('(min-width:960px)').addEventListener('change', () => set(false));
  }

  /* 3 Copy: <button data-copy="x@y.z" hidden> (revealed here) */
  const live = d.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  d.body.append(live);
  $$('[data-copy][hidden]').forEach(b => { b.hidden = false; });
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const v = b.dataset.copy, l = b.querySelector('[data-copy-label]') || b;
    b.dataset.label = b.dataset.label || l.textContent;
    l.textContent = 'Copied';
    try { await navigator.clipboard.writeText(v); } catch (_) {
      const t = d.createElement('textarea');
      t.value = v;
      t.style.cssText = 'position:fixed;opacity:0';
      d.body.append(t); t.select(); d.execCommand('copy'); t.remove();
    }
    live.textContent = '';
    setTimeout(() => { live.textContent = 'Copied ' + v; }, 60);
    clearTimeout(b._t);
    b._t = setTimeout(() => { l.textContent = b.dataset.label; }, 2000);
  });

  /* 4 Optional marks from JSON (static markup preferred):
     .marks[data-marks-src][data-image][data-keys="a,b"][data-start="1"] */
  $$('[data-marks-src]').forEach(el => {
    fetch(el.dataset.marksSrc).then(r => r.json()).then(j => {
      const m = (j.marks || {})[el.dataset.image] || {}, n = +el.dataset.start || 1;
      (el.dataset.keys || Object.keys(m).join()).split(',').forEach((k, i) => {
        const v = m[k = k.trim()];
        if (!v) return;
        const s = d.createElement('span'), b = d.createElement('span');
        s.className = 'mark';
        s.dataset.key = k;
        s.style.cssText = `--x:${v.x};--y:${v.y};--w:${v.w};--h:${v.h}`;
        b.className = 'mark__n';
        b.textContent = n + i;
        s.append(b);
        el.append(s);
      });
    }).catch(() => {});
  });
})();
