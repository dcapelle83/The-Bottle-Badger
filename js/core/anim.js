// Shared sprite-animation engine for The Bottle Badger (window.BBAnim).
// Supports sprite sheets (cols x rows, row-major) and frame lists, WebP with PNG fallback,
// loop / once-hold / pingpong modes, flipX, onComplete, and canvas or DOM rendering.
// Designed to tick inside each scene's existing requestAnimationFrame loop (no competing loop).
window.BBAnim = (function () {
  const registry = Object.create(null);
  const sheetCache = Object.create(null);
  const domInstances = new Set();
  let domRafId = 0;
  let domLastTs = 0;

  function resolveUrl(src) {
    if (!src) return '';
    if (src.startsWith('blob:') || src.startsWith('data:')) return src;
    return typeof BBAssets !== 'undefined' && BBAssets.resolve ? BBAssets.resolve(src) : src;
  }

  function loadImageWithFallback(primarySrc, fallbackSrc) {
    const key = primarySrc + '|' + (fallbackSrc || '');
    if (sheetCache[key]) return sheetCache[key];
    const im = new Image();
    const isLocal = primarySrc.startsWith('blob:') || primarySrc.startsWith('data:');
    const fallback = isLocal ? '' : (fallbackSrc || (primarySrc.endsWith('.webp') ? primarySrc.slice(0, -5) + '.png' : ''));
    let triedFallback = false;
    im.onerror = () => {
      if (!triedFallback && fallback && fallback !== primarySrc) {
        triedFallback = true;
        im.src = resolveUrl(fallback);
      }
    };
    im.src = resolveUrl(primarySrc);
    sheetCache[key] = im;
    return im;
  }

  function register(name, spec) {
    if (!name || !spec) throw new Error('BBAnim.register requires name and spec');
    const isSheet = typeof spec.src === 'string' && spec.cols > 0 && spec.rows > 0;
    const isFrameList = Array.isArray(spec.frames) && spec.frames.length > 0 && typeof spec.frames[0] === 'string';
    if (!isSheet && !isFrameList) {
      throw new Error('BBAnim.register("' + name + '") needs either { src, cols, rows } or { frames: [url...] }');
    }
    const entry = {
      name,
      type: isSheet ? 'sheet' : 'frames',
      src: spec.src || '',
      fallbackSrc: spec.fallbackSrc || '',
      cols: spec.cols || 1,
      rows: spec.rows || 1,
      frameCount: isSheet ? (spec.frames || spec.cols * spec.rows) : spec.frames.length,
      frameUrls: isFrameList ? spec.frames.slice() : null,
      fallbackUrls: Array.isArray(spec.fallbackFrames) ? spec.fallbackFrames.slice() : null,
      fps: Number(spec.fps) > 0 ? Number(spec.fps) : 8,
      mode: spec.mode || 'loop', // 'loop' | 'once-hold' | 'pingpong'
      images: null
    };
    registry[name] = entry;
    return entry;
  }

  function ensureLoaded(entry) {
    if (!entry) return null;
    if (entry.type === 'sheet') {
      if (!entry.images) entry.images = [loadImageWithFallback(entry.src, entry.fallbackSrc)];
      return entry.images[0];
    }
    if (!entry.images) {
      entry.images = entry.frameUrls.map((u, idx) =>
        loadImageWithFallback(u, entry.fallbackUrls ? entry.fallbackUrls[idx] : '')
      );
    }
    return entry.images;
  }

  function preload(name) {
    const entry = registry[name];
    if (entry) ensureLoaded(entry);
  }

  // Compute exact source rectangle for a frame on a sprite sheet, handling non-divisible dimensions cleanly.
  function getSheetRect(entry, img, frameIndex) {
    const idx = Math.max(0, Math.min(entry.frameCount - 1, frameIndex | 0));
    const col = idx % entry.cols;
    const row = Math.floor(idx / entry.cols);
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    const sx = Math.round((col * sw) / entry.cols);
    const sy = Math.round((row * sh) / entry.rows);
    const sx2 = Math.round(((col + 1) * sw) / entry.cols);
    const sy2 = Math.round(((row + 1) * sh) / entry.rows);
    return { sx, sy, sw: Math.max(1, sx2 - sx), sh: Math.max(1, sy2 - sy) };
  }

  function computeFrameIndex(entry, elapsedSec, mode, fps) {
    const n = entry.frameCount;
    if (n <= 1) return { index: 0, done: mode === 'once-hold' };
    const step = Math.floor(Math.max(0, elapsedSec) * fps);
    if (mode === 'once-hold') {
      if (step >= n - 1) return { index: n - 1, done: true };
      return { index: step, done: false };
    }
    if (mode === 'pingpong') {
      const cycle = Math.max(1, (n - 1) * 2);
      const pos = step % cycle;
      const index = pos < n ? pos : cycle - pos;
      return { index, done: false };
    }
    return { index: step % n, done: false };
  }

  function drawFrame(ctx, name, frameIndex, x, y, w, h, opts) {
    const entry = registry[name];
    if (!entry || !ctx) return false;
    const o = opts || {};
    const flipX = Boolean(o.flipX);
    const anchor = o.anchor || 'topleft'; // 'topleft' | 'center' | 'bottom-center'

    if (entry.type === 'sheet') {
      const img = ensureLoaded(entry);
      if (!img || !img.complete || !img.naturalWidth) return false;
      const rect = getSheetRect(entry, img, frameIndex);
      const drawW = w || rect.sw;
      const drawH = h || (drawW * rect.sh) / rect.sw;
      const ox = anchor === 'center' || anchor === 'bottom-center' ? -drawW / 2 : 0;
      const oy = anchor === 'center' ? -drawH / 2 : anchor === 'bottom-center' ? -drawH : 0;
      ctx.save();
      ctx.translate(x + (anchor === 'topleft' ? drawW / 2 : 0), y + (anchor === 'topleft' ? drawH / 2 : 0));
      if (flipX) ctx.scale(-1, 1);
      if (anchor === 'topleft') {
        ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, ox, oy, drawW, drawH);
      }
      ctx.restore();
      return true;
    }

    const imgs = ensureLoaded(entry);
    const idx = Math.max(0, Math.min(imgs.length - 1, frameIndex | 0));
    const img = imgs[idx];
    if (!img || !img.complete || !img.naturalWidth) return false;
    const drawW = w || img.naturalWidth;
    const drawH = h || (drawW * img.naturalHeight) / img.naturalWidth;
    const ox = anchor === 'center' || anchor === 'bottom-center' ? -drawW / 2 : 0;
    const oy = anchor === 'center' ? -drawH / 2 : anchor === 'bottom-center' ? -drawH : 0;
    ctx.save();
    ctx.translate(x + (anchor === 'topleft' ? drawW / 2 : 0), y + (anchor === 'topleft' ? drawH / 2 : 0));
    if (flipX) ctx.scale(-1, 1);
    if (anchor === 'topleft') {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      ctx.drawImage(img, ox, oy, drawW, drawH);
    }
    ctx.restore();
    return true;
  }

  function create(name, opts) {
    const o = opts || {};
    let currentName = name;
    let entry = registry[name];
    if (!entry) throw new Error('Unknown BBAnim animation: ' + name);
    ensureLoaded(entry);

    let mode = o.mode || entry.mode;
    let fps = o.fps || entry.fps;
    let flipX = Boolean(o.flipX);
    let onComplete = typeof o.onComplete === 'function' ? o.onComplete : null;
    let elapsed = Number(o.startTime) || 0;
    let done = false;
    let frameIndex = 0;

    function syncFrame() {
      const res = computeFrameIndex(entry, elapsed, mode, fps);
      frameIndex = res.index;
      if (res.done && !done) {
        done = true;
        if (onComplete) onComplete(instance);
      }
    }

    const instance = {
      get name() { return currentName; },
      get frameIndex() { return frameIndex; },
      get flipX() { return flipX; },
      set flipX(v) { flipX = Boolean(v); },
      isDone() { return done; },
      play(nextName, nextOpts) {
        const no = nextOpts || {};
        if (nextName && nextName !== currentName) {
          const nextEntry = registry[nextName];
          if (!nextEntry) throw new Error('Unknown BBAnim animation: ' + nextName);
          currentName = nextName;
          entry = nextEntry;
          ensureLoaded(entry);
        }
        mode = no.mode || entry.mode;
        fps = no.fps || entry.fps;
        if (no.flipX !== undefined) flipX = Boolean(no.flipX);
        onComplete = typeof no.onComplete === 'function' ? no.onComplete : null;
        elapsed = 0;
        done = false;
        syncFrame();
        return instance;
      },
      update(dt) {
        if (dt > 0) elapsed += dt;
        syncFrame();
        return frameIndex;
      },
      draw(ctx, x, y, w, h, drawOpts) {
        const d = drawOpts || {};
        return drawFrame(ctx, currentName, frameIndex, x, y, w, h, {
          flipX: d.flipX !== undefined ? d.flipX : flipX,
          anchor: d.anchor || 'topleft'
        });
      },
      renderToDom(el, width, height) {
        if (!el) return;
        const w = width || el.clientWidth || 64;
        const h = height || el.clientHeight || 64;
        if (entry.type === 'sheet') {
          const img = ensureLoaded(entry);
          const col = frameIndex % entry.cols;
          const row = Math.floor(frameIndex / entry.cols);
          el.style.backgroundImage = 'url(' + img.src + ')';
          el.style.backgroundRepeat = 'no-repeat';
          el.style.backgroundSize = (entry.cols * w) + 'px ' + (entry.rows * h) + 'px';
          el.style.backgroundPosition = (-col * w) + 'px ' + (-row * h) + 'px';
        } else {
          const imgs = ensureLoaded(entry);
          const img = imgs[Math.max(0, Math.min(imgs.length - 1, frameIndex))];
          el.style.backgroundImage = 'url(' + img.src + ')';
          el.style.backgroundRepeat = 'no-repeat';
          el.style.backgroundSize = 'contain';
          el.style.backgroundPosition = 'center';
        }
        el.style.transform = flipX ? 'scaleX(-1)' : '';
      }
    };

    syncFrame();
    return instance;
  }

  // Optional single shared RAF driver for standalone DOM animations (never runs unless attachDom is called).
  function domTick(ts) {
    if (!domInstances.size) { domRafId = 0; return; }
    const dt = domLastTs ? Math.min(0.05, (ts - domLastTs) / 1000) : 0;
    domLastTs = ts;
    for (const item of domInstances) {
      if (!item.el.isConnected) { domInstances.delete(item); continue; }
      item.anim.update(dt);
      item.anim.renderToDom(item.el, item.w, item.h);
    }
    if (domInstances.size) domRafId = requestAnimationFrame(domTick);
    else domRafId = 0;
  }

  function attachDom(el, name, opts) {
    const o = opts || {};
    const anim = create(name, o);
    const item = { el, anim, w: o.width, h: o.height };
    domInstances.add(item);
    anim.renderToDom(el, o.width, o.height);
    if (!domRafId) { domLastTs = 0; domRafId = requestAnimationFrame(domTick); }
    return { anim, detach() { domInstances.delete(item); } };
  }

  // Built-in ambient duck animation pack (3 cols x 2 rows, 6 frames each, WebP with PNG fallback)
  register('duck-fly', {
    src: 'assets/anim/ducks/duck-flying-sheet.webp',
    fallbackSrc: 'assets/anim/ducks/duck-flying-sheet.png',
    cols: 3,
    rows: 2,
    frames: 6,
    fps: 9,
    mode: 'loop'
  });
  register('duck-land-ground', {
    src: 'assets/anim/ducks/duck-land-ground-sheet.webp',
    fallbackSrc: 'assets/anim/ducks/duck-land-ground-sheet.png',
    cols: 3,
    rows: 2,
    frames: 6,
    fps: 8,
    mode: 'once-hold'
  });
  register('duck-land-water', {
    src: 'assets/anim/ducks/duck-land-water-sheet.webp',
    fallbackSrc: 'assets/anim/ducks/duck-land-water-sheet.png',
    cols: 3,
    rows: 2,
    frames: 6,
    fps: 8,
    mode: 'once-hold'
  });


  // Bushwhacking / brush clearing animation (8 transparent WebP frames from player pack)
  register('bushwhack', {
    frames: [
      'assets/player/rail-prune-1.webp',
      'assets/player/rail-prune-2.webp',
      'assets/player/rail-prune-3.webp',
      'assets/player/rail-prune-4.webp',
      'assets/player/rail-prune-5.webp',
      'assets/player/rail-prune-6.webp',
      'assets/player/rail-prune-7.webp',
      'assets/player/rail-prune-8.webp'
    ],
    fps: 10,
    mode: 'once-hold'
  });

  // Subtle ambient duck flock helper for river/water scenes (ticks inside the scene's existing RAF loop)
  function createAmbientDucks(opts) {
    const o = opts || {};
    const width = o.width || 480;
    const height = o.height || 650;
    const waterMaxX = o.waterMaxX || 150;
    const count = o.count || 3;
    preload('duck-fly');
    preload('duck-land-water');
    preload('duck-land-ground');

    const ducks = [];
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const startX = dir > 0 ? 40 + i * 110 : width - 40 - i * 95;
      const startY = 80 + i * 130;
      ducks.push({
        state: 'fly', // 'fly' | 'land' | 'rest'
        x: startX,
        y: startY,
        vx: dir * (48 + i * 10),
        vy: (i % 2 === 0 ? 6 : -5),
        timer: 2.2 + i * 2.4,
        size: 46 + (i % 2) * 6,
        anim: create('duck-fly', { flipX: dir < 0, startTime: i * 0.25 })
      });
    }

    function updateAndDraw(ctx, dt, viewTop, viewHeight) {
      const minY = (viewTop || 0) + 40;
      const maxY = (viewTop || 0) + (viewHeight || height) - 60;
      for (const d of ducks) {
        if (d.state === 'fly') {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.timer -= dt;
          if (d.x < -60) { d.x = -55; d.vx = Math.abs(d.vx); d.anim.flipX = false; }
          if (d.x > width + 60) { d.x = width + 55; d.vx = -Math.abs(d.vx); d.anim.flipX = true; }
          if (d.y < minY) { d.y = minY; d.vy = Math.abs(d.vy) || 6; }
          if (d.y > maxY) { d.y = maxY; d.vy = -(Math.abs(d.vy) || 6); }
          if (d.timer <= 0 && d.x > 45 && d.x < width - 45) {
            const onWater = d.x < waterMaxX;
            d.state = 'land';
            d.vx *= 0.22;
            d.vy = 10;
            d.anim.play(onWater ? 'duck-land-water' : 'duck-land-ground', {
              flipX: d.anim.flipX,
              onComplete: () => {
                d.state = 'rest';
                d.vx = 0;
                d.vy = 0;
                d.timer = 2.8 + Math.random() * 2.5;
              }
            });
          }
        } else if (d.state === 'land') {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
        } else if (d.state === 'rest') {
          d.timer -= dt;
          if (d.timer <= 0) {
            const dir = Math.random() < 0.5 ? 1 : -1;
            d.state = 'fly';
            d.vx = dir * (50 + Math.random() * 18);
            d.vy = (Math.random() - 0.5) * 14;
            d.timer = 4.5 + Math.random() * 3.5;
            d.anim.play('duck-fly', { flipX: dir < 0 });
          }
        }
        d.anim.update(dt);
        d.anim.draw(ctx, d.x, d.y, d.size, d.size, { anchor: 'center' });
      }
    }

    return { ducks, updateAndDraw };
  }

  return {
    register,
    preload,
    create,
    drawFrame,
    attachDom,
    createAmbientDucks,
    get(name) { return registry[name] || null; },
    list() { return Object.keys(registry); }
  };
})();
