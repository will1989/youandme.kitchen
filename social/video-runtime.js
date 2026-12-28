/* Deterministic frame renderer for You & Me Kitchen social films. Runs inside Chromium. */
(function () {
  const TL = window.__WOKWISE_TL__;

  function clamp(v, lo, hi) {
    if (lo === undefined) lo = 0;
    if (hi === undefined) hi = 1;
    return Math.min(hi, Math.max(lo, v));
  }

  const ease = {
    linear: function (p) { return p; },
    outCubic: function (p) { return 1 - Math.pow(1 - p, 3); },
    outQuart: function (p) { return 1 - Math.pow(1 - p, 4); },
    outExpo: function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); },
    outBack: function (p) {
      const c1 = 1.12;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    }
  };

  const sceneEls = Array.prototype.slice.call(document.querySelectorAll('.scene'));
  const decks = sceneEls.map(function (el, sceneIndex) {
    const data = TL.scenes[sceneIndex];
    const anims = Array.prototype.slice.call(el.querySelectorAll('.anim')).map(function (n, idx) {
      const d = n.dataset;
      return {
        n: n,
        delay: Number(d.delay || 0),
        dur: Number(d.dur || 0.7),
        dy: Number(d.dy || 0),
        dx: Number(d.dx || 0),
        scale: d.scale ? Number(d.scale) : 1,
        rot: Number(d.rot || 0),
        bob: Number(d.bob || 0),
        bobSpeed: Number(d.bobSpeed || 1.3),
        phase: d.phase ? Number(d.phase) : idx * 1.7,
        easeName: d.ease || 'outCubic'
      };
    });
    const captionEls = Array.prototype.slice.call(el.querySelectorAll('.caption-chunk')).map(function (cEl, i) {
      const cap = data.captions[i] || { start: 0, end: 1 };
      return { el: cEl, start: cap.start, end: cap.end };
    });
    const drifts = Array.prototype.slice.call(el.querySelectorAll('[data-drift]')).map(function (n, idx) {
      return {
        n: n,
        amp: Number(n.dataset.drift || 30),
        speed: Number(n.dataset.driftSpeed || 0.25),
        phase: Number(n.dataset.phase || idx * 2.1)
      };
    });
    return { el: el, data: data, anims: anims, captionEls: captionEls, drifts: drifts };
  });

  function findScene(t) {
    let found = 0;
    for (let i = decks.length - 1; i >= 0; i--) {
      if (t >= decks[i].data.start) { found = i; break; }
    }
    return found;
  }

  window.renderAt = function (time) {
    const t = clamp(time, 0, TL.total);
    const activeIndex = findScene(t);
    const active = decks[activeIndex];
    const local = t - active.data.start;
    // The opening hook opens on its finished cover composition (not a blank first frame),
    // then keeps only the gentle living micro-motion while the narration begins.
    const preRoll = activeIndex === 0 ? 1.4 : 0;

    for (let si = 0; si < decks.length; si++) {
      const deck = decks[si];
      const isActive = si === activeIndex;
      // Clean editorial cuts: never overlap two text-heavy scenes. The brand bar stays put,
      // the stage and type re-enter with their own short choreography.
      deck.el.classList.toggle('active', isActive);
      if (!isActive) continue;
      deck.el.style.opacity = '1';

      for (let ai = 0; ai < deck.anims.length; ai++) {
        const a = deck.anims[ai];
        const p = clamp((local + preRoll - a.delay) / a.dur);
        const fn = ease[a.easeName] || ease.outCubic;
        const e = fn(p);
        let y = a.dy * (1 - e);
        const x = a.dx * (1 - e);
        let r = a.rot * e;
        const s = a.scale + (1 - a.scale) * e;
        if (a.bob > 0 && p >= 1) {
          const bt = local + preRoll - a.delay;
          y += Math.sin(bt * a.bobSpeed + a.phase) * a.bob;
          r += Math.cos(bt * a.bobSpeed * 0.72 + a.phase) * a.bob * 0.14;
        }
        a.n.style.opacity = String(clamp(e));
        a.n.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + r.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
      }

      for (let ci = 0; ci < deck.captionEls.length; ci++) {
        const c = deck.captionEls[ci];
        const on = local >= c.start && local < c.end;
        c.el.classList.toggle('active', on);
        // Captions snap on with the phrase so the first frame already reads as a finished cover.
        if (on) {
          c.el.style.opacity = '1';
          c.el.style.transform = 'none';
        }
      }

      for (let di = 0; di < deck.drifts.length; di++) {
        const dr = deck.drifts[di];
        const ox = Math.sin(local * dr.speed + dr.phase) * dr.amp;
        const oy = Math.cos(local * dr.speed * 0.8 + dr.phase) * dr.amp * 0.8;
        dr.n.style.transform = 'translate3d(' + ox.toFixed(2) + 'px,' + oy.toFixed(2) + 'px,0)';
      }
    }
  };

  window.renderAt(0);
  window.__WOKWISE_READY__ = true;
})();
