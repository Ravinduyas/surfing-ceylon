'use client';
import { useEffect, useRef } from 'react';

/* Path board (every page except Home).
   A board rides a curved line down the page as you scroll. It starts in the hero,
   weaves through the page's sections (passing behind any section marked
   "over-board"), comes down the right-hand side, then sweeps left, rolls onto
   its side, grows, and settles level over the closing headline.
   Each page's line is listed in ROUTES; points are tied to that page's own
   sections, so the same route works on phones and big screens alike. */

// diagonal, left to right, behind a row of cards
function acrossCards(on, g) {
  return [on(g, .205, 0, -60), on(g, .27, .15), on(g, .37, .37), on(g, .50, .63),
          on(g, .63, .77), on(g, .72, .83), on(g, .81, 1), on(g, .855, 1, 50)];
}
// down the right-hand side of a section
function downRight(on, b) { return [on(b, .882, .22), on(b, .90, .8)]; }
// the finish: down the right of the last section, bend, sweep left, end centred
function finish(on, b) {
  return [on(b, .905, .16), on(b, .903, .52), on(b, .891, .68), on(b, .864, .84),
          on(b, .81, .91), on(b, .70, .98), on(b, .59, 1), on(b, .50, 1)];
}

const ROUTES = {
  // hero left > behind the package cards > past the extras > questions
  packages: { start: .153, line: (box, on) => acrossCards(on, box(1, '.pack-grid')).concat(downRight(on, box(2)), finish(on, box(3))) },
  // hero left > behind the picture > behind the room cards > behind the stats box > food
  camp: { start: .153, line: (box, on) => {
    const a = box(1);
    return [on(a, .14, .3), on(a, .17, .85)].concat(acrossCards(on, box(2, '.pack-grid')), downRight(on, box(3)), finish(on, box(4)));
  } },
  // hero right > an S through the list of breaks > the season
  spots: { start: .86, line: (box, on) => {
    const l = box(1);
    return [on(l, .80, .05), on(l, .55, .2), on(l, .2, .38), on(l, .12, .5),
            on(l, .2, .62), on(l, .55, .8), on(l, .84, .97)].concat(finish(on, box(2)));
  } },
  // hero right > swings left into the gap beside the message form > back right underneath it >
  // down behind the "by bus" card > sweeps left under the travel cards
  contact: { start: .84, line: (box, on) => {
    const h = box(0), a = box(1), g = box(2), c = box(2, '.pack-grid');
    return [on(h, .75, .89),
            on(a, .628, .15), on(a, .582, .40), on(a, .576, .63), on(a, .621, .85), on(a, .681, .98), on(a, .76, 1, 20),
            on(c, .846, 0, -135), on(c, .905, 0, -30),
            on(c, .892, .32), on(c, .846, 1), on(c, .793, 1, 45),          // the last bend
            on(g, .694, 1, -8), on(g, .59, 1), on(g, .50, 1)];
  } }
};

const unit = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v) => { v = unit(v); return v * v * (3 - 2 * v); };

function ride(pb, plan) {
  const mainEl = pb.closest('main');
  const secs = mainEl.querySelectorAll(':scope > section');
  const topView = pb.querySelector('.view-top'), sideView = pb.querySelector('.view-side');
  const wide = window.matchMedia('(min-width: 901px)');
  let busy = false, frame = 0;
  let m;                                                    // <main>'s box, refreshed every frame

  // box(i): section i of the page; box(i, sel): something inside it
  const box = (i, sel) => {
    const el = sel ? secs[i].querySelector(sel) : secs[i];
    const r = el.getBoundingClientRect();
    return { t: r.top - m.top, h: r.height };
  };
  const on = (b, x, k, px) => [x, b.t + b.h * k + (px || 0)];   // x across the page, k down the box

  function route() {
    m = mainEl.getBoundingClientRect();
    const W = m.width;
    const raw = [[plan.start, window.innerHeight * .07 + pb.offsetHeight / 2]].concat(plan.line(box, on));
    const pts = [];
    let len = 0;
    raw.forEach((p, i) => {
      const pt = { x: p[0] * W, y: p[1], u: 0 };
      if (i) {
        const q = pts[i - 1], dx = (pt.x - q.x) * .5, dy = pt.y - q.y;   // sideways counts half, so the board keeps pace with the scroll
        len += Math.sqrt(dx * dx + dy * dy);
        pt.u = len;
      }
      pts.push(pt);
    });
    return { pts, len };
  }

  function at(r, u) {
    const p = r.pts;
    if (u <= 0) return p[0];
    if (u >= r.len) return p[p.length - 1];
    for (let i = 1; i < p.length; i++) {
      if (u <= p[i].u) {
        const k = (u - p[i - 1].u) / (p[i].u - p[i - 1].u || 1);
        return { x: p[i - 1].x + (p[i].x - p[i - 1].x) * k, y: p[i - 1].y + (p[i].y - p[i - 1].y) * k };
      }
    }
    return p[p.length - 1];
  }

  function place() {
    busy = false;
    const r = route(), p = r.pts, n = p.length;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const u = (max > 0 ? unit(window.scrollY / max) : 0) * r.len;
    const c = at(r, u), a = at(r, u - 90), b = at(r, u + 90);
    let turn = -Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI;   // tail-first, following the line

    // from the last bend to the end of the line the board grows steadily,
    // finishing 65% of the page width long (END_LENGTH), level and centred
    const END_LENGTH = .65;
    const bend = p[n - 6].u;
    const grow = unit((u - bend) / (r.len - bend));
    const biggest = Math.max(1, mainEl.offsetWidth * END_LENGTH / pb.offsetHeight);
    const size = 1 + (biggest - 1) * smooth(grow);
    turn += (90 - turn) * smooth((grow - .5) / .5);

    pb.style.transform = 'translate3d(' + (c.x - pb.offsetWidth / 2) + 'px,' + (c.y - pb.offsetHeight / 2) + 'px,0) rotate(' + turn + 'deg) scale(' + size + ')';

    // after the last bend the board rolls onto its rail: the top view narrows away
    // while the side view (thin profile, fins down) comes in
    const roll = smooth((u - bend) / (p[n - 2].u - bend));
    topView.style.transform = 'scaleX(' + (1 - .86 * roll) + ')';
    topView.style.opacity = 1 - unit((roll - .55) / .4);
    sideView.style.transform = 'scaleX(' + (2.4 - 1.4 * roll) + ')';
    sideView.style.opacity = unit((roll - .3) / .55);
  }
  const ask = () => { if (!busy) { busy = true; frame = requestAnimationFrame(place); } };

  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);
  document.addEventListener('toggle', ask, true);               // opening a question changes the page height
  wide.addEventListener('change', ask);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ask);
  place();
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', ask);
    window.removeEventListener('resize', ask);
    window.removeEventListener('load', ask);
    document.removeEventListener('toggle', ask, true);
    wide.removeEventListener('change', ask);
  };
}

// flip: the board starts tilted the other way (on the left)
export default function PathBoard({ route, flip = false }) {
  const ref = useRef(null);
  useEffect(() => (ROUTES[route] ? ride(ref.current, ROUTES[route]) : undefined), [route]);
  return (
    <div ref={ref} className={'hero-obj obj-board path-board' + (flip ? ' flip' : '')} id="pathBoard" aria-hidden="true">
      <svg className="view-top" viewBox="0 0 220 640"><use href="#board" /></svg>
      <svg className="view-side" viewBox="0 0 220 640"><use href="#board-side" /></svg>
    </div>
  );
}
