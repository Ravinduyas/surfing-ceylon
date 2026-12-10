'use client';
import { useEffect, useRef } from 'react';

/* Travelling board (home page only).
   Stateless: every frame derives the board's place from the scroll position.
   1. Hero: tilted over the headline.
   2. Straightens and holds the centre lane while sections pass.
   3. Docks into its slot in the quiver line-up (#slot), then scrolls away with it.
   Phones follow the same path, with the board a little smaller once it straightens.
   It also drifts the coconut (#coconut) in the spots section. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

export default function Rider() {
  const ref = useRef(null);

  useEffect(() => {
    const board = ref.current;
    const slot = document.getElementById('slot');
    const main = document.querySelector('main');
    if (!board || !slot || !main) return;
    const coconut = document.getElementById('coconut');
    const desktop = window.matchMedia('(min-width: 901px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let queued = false, frame = 0;

    function update() {
      queued = false;
      const vh = window.innerHeight;
      const m = main.getBoundingClientRect();
      const bh = board.offsetHeight, bw = board.offsetWidth;
      let x, y, rot, size;

      // the same path on every screen: tilted over the headline, then straight down the
      // middle of the page. Phones have one column, so there the board settles a little smaller.
      const t = ease(clamp(window.scrollY / (vh * 0.72)));
      x = m.left + m.width / 2;
      y = lerp(vh * 0.47, vh * 0.53, t);
      rot = still.matches ? 0 : lerp(17, 0, t);
      size = desktop.matches ? 1 : lerp(1, 0.7, t);

      const s = slot.getBoundingClientRect();
      const sy = s.top + s.height / 2;
      const p = ease(clamp((vh * 1.1 - sy) / (vh * 0.6)));
      x = lerp(x, s.left + s.width / 2, p);
      y = lerp(y, sy, p);
      rot = lerp(rot, 0, p);
      const scale = lerp(size, s.height / bh, p);

      board.style.transform = 'translate3d(' + (x - bw / 2) + 'px,' + (y - bh / 2) + 'px,0) rotate(' + rot + 'deg) scale(' + scale + ')';
      board.classList.add('ready');

      if (coconut && !still.matches) {
        const c = coconut.parentNode.getBoundingClientRect();
        const k = clamp((vh - c.top) / (vh + c.height));
        coconut.style.transform = 'translateY(' + lerp(90, -60, k) + 'px) rotate(' + lerp(-26, -8, k) + 'deg)';
      }
    }
    const request = () => { if (!queued) { queued = true; frame = requestAnimationFrame(update); } };

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    desktop.addEventListener('change', request);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(request);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      window.removeEventListener('load', request);
      desktop.removeEventListener('change', request);
    };
  }, []);

  return (
    <div ref={ref} className="board" id="rider" aria-hidden="true">
      <svg viewBox="0 0 220 640"><use href="#board" /></svg>
    </div>
  );
}
