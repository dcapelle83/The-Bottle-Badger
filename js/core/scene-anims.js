// Per-scene animation runtime & coordinate mapper for The Bottle Badger (window.BBSceneAnims).
// Loads shipped placements from window.BB_SCENE_ANIMS (js/data/scene-anims.js) and merges
// developer-mode edits persisted in localStorage under 'bb-scene-anims-dev-v1'.
window.BBSceneAnims = (function () {
  const DEV_STORAGE_KEY = 'bb-scene-anims-dev-v1';
  let devOverrides = null;
  const runtimeMap = new Map(); // key: sceneId + ':' + itemId -> { inst, sig, pathT }
  let activeScene = null; // { id, label, w, h, canvas, matrix, hasLayers, ts }
  let lastFrameScene = '';
  let lastFrameTs = -1;
  let globalPaused = false;
  let selectedId = null;

  function loadDevOverrides() {
    if (devOverrides !== null) return devOverrides;
    try {
      const raw = localStorage.getItem(DEV_STORAGE_KEY);
      devOverrides = raw ? JSON.parse(raw) : {};
      if (!devOverrides || typeof devOverrides !== 'object') devOverrides = {};
    } catch (e) {
      devOverrides = {};
    }
    return devOverrides;
  }

  function saveDevOverrides() {
    try {
      localStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(loadDevOverrides()));
    } catch (e) { /* ignore quota errors */ }
  }

  function cloneItem(it) {
    return {
      id: String(it.id || ('anim-' + Math.random().toString(36).slice(2, 8))),
      anim: String(it.anim || 'duck-fly'),
      x: clamp01(Number(it.x)),
      y: clamp01(Number(it.y)),
      scale: clamp(Number(it.scale) || 1, 0.15, 6),
      flipX: !!it.flipX,
      layer: it.layer === 'behind' ? 'behind' : 'front',
      fps: it.fps !== null && it.fps !== undefined && it.fps !== '' ? clamp(Number(it.fps) || 8, 1, 60) : null,
      mode: it.mode || null,
      paused: !!it.paused,
      path: it.path && it.path.enabled ? {
        enabled: true,
        endX: clamp01(Number(it.path.endX)),
        endY: clamp01(Number(it.path.endY)),
        duration: clamp(Number(it.path.duration) || 6, 0.5, 120),
        pingpong: it.path.pingpong !== false,
        autoFlip: it.path.autoFlip !== false
      } : null
    };
  }

  function clamp(v, lo, hi) {
    if (!Number.isFinite(v)) return lo;
    return Math.max(lo, Math.min(hi, v));
  }

  function clamp01(v) {
    if (!Number.isFinite(v)) return 0.5;
    return Math.max(0, Math.min(1, v));
  }

  function isDevActive() {
    return typeof developerMode !== 'undefined' && !!developerMode;
  }

  function getShipped(sceneId) {
    const base = (typeof window !== 'undefined' && window.BB_SCENE_ANIMS) || {};
    const list = base[sceneId];
    return Array.isArray(list) ? list : [];
  }

  function getSceneList(sceneId) {
    if (isDevActive()) {
      const ov = loadDevOverrides();
      if (Object.prototype.hasOwnProperty.call(ov, sceneId) && Array.isArray(ov[sceneId])) {
        return ov[sceneId];
      }
    }
    return getShipped(sceneId);
  }

  function ensureEditableList(sceneId) {
    const ov = loadDevOverrides();
    if (!Object.prototype.hasOwnProperty.call(ov, sceneId) || !Array.isArray(ov[sceneId])) {
      ov[sceneId] = getShipped(sceneId).map(cloneItem);
    }
    return ov[sceneId];
  }

  function getAllMerged() {
    const base = (typeof window !== 'undefined' && window.BB_SCENE_ANIMS) || {};
    const ov = isDevActive() ? loadDevOverrides() : {};
    const out = {};
    const keys = new Set([...Object.keys(base), ...Object.keys(ov)]);
    for (const k of keys) {
      const arr = Object.prototype.hasOwnProperty.call(ov, k) ? ov[k] : base[k];
      if (Array.isArray(arr) && arr.length) {
        out[k] = arr.map(cloneItem);
      }
    }
    return out;
  }

  function getRuntime(sceneId, item) {
    const key = sceneId + ':' + item.id;
    const sig = item.anim + '|' + (item.fps || '') + '|' + (item.mode || '');
    let rec = runtimeMap.get(key);
    if (!rec || rec.sig !== sig) {
      if (typeof BBAnim === 'undefined' || !BBAnim.get(item.anim)) return null;
      const opts = { flipX: !!item.flipX };
      if (item.fps) opts.fps = item.fps;
      if (item.mode) opts.mode = item.mode;
      rec = { inst: BBAnim.create(item.anim, opts), sig, pathT: rec ? rec.pathT : 0 };
      runtimeMap.set(key, rec);
    }
    return rec;
  }

  function computePosition(item, rec, w, h) {
    let nx = item.x;
    let ny = item.y;
    let flip = !!item.flipX;
    if (item.path && item.path.enabled) {
      const dur = Math.max(0.5, Number(item.path.duration) || 6);
      let u = (rec.pathT / dur);
      let reverse = false;
      if (item.path.pingpong) {
        const cycle = u % 2;
        if (cycle <= 1) {
          u = cycle;
        } else {
          u = 2 - cycle;
          reverse = true;
        }
      } else {
        u = u % 1;
      }
      nx = item.x + (item.path.endX - item.x) * u;
      ny = item.y + (item.path.endY - item.y) * u;
      if (item.path.autoFlip) {
        const dx = (item.path.endX - item.x) * (reverse ? -1 : 1);
        if (Math.abs(dx) > 0.0001) flip = dx < 0;
      }
    }
    return { x: nx * w, y: ny * h, nx, ny, flip };
  }

  function baseSizeFor(w, h) {
    return Math.min(w, h) * 0.10;
  }

  // Compute rendered image rect of a canvas element (accounts for object-fit: contain)
  function getCanvasContentRect(canvas) {
    const r = canvas.getBoundingClientRect();
    const cw = canvas.width || 1;
    const ch = canvas.height || 1;
    const style = window.getComputedStyle(canvas);
    const fit = style.objectFit || 'fill';
    if (fit === 'contain' || fit === 'scale-down') {
      const scale = Math.min(r.width / cw, r.height / ch);
      const rw = cw * scale;
      const rh = ch * scale;
      return { left: r.left + (r.width - rw) / 2, top: r.top + (r.height - rh) / 2, width: rw, height: rh };
    }
    if (fit === 'cover') {
      const scale = Math.max(r.width / cw, r.height / ch);
      const rw = cw * scale;
      const rh = ch * scale;
      return { left: r.left + (r.width - rw) / 2, top: r.top + (r.height - rh) / 2, width: rw, height: rh };
    }
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }

  function clientToNorm(clientX, clientY) {
    if (!activeScene || !activeScene.canvas) return null;
    const cv = activeScene.canvas;
    const rect = getCanvasContentRect(cv);
    if (!rect.width || !rect.height) return null;
    const bx = ((clientX - rect.left) / rect.width) * cv.width;
    const by = ((clientY - rect.top) / rect.height) * cv.height;
    let sx = bx, sy = by;
    if (activeScene.matrix && typeof activeScene.matrix.inverse === 'function') {
      try {
        const inv = activeScene.matrix.inverse();
        const pt = inv.transformPoint(new DOMPoint(bx, by));
        sx = pt.x;
        sy = pt.y;
      } catch (e) { /* fallback to buffer coords */ }
    }
    return {
      x: clamp01(sx / activeScene.w),
      y: clamp01(sy / activeScene.h),
      sx,
      sy
    };
  }

  function normToClient(nx, ny) {
    if (!activeScene || !activeScene.canvas) return null;
    const cv = activeScene.canvas;
    const rect = getCanvasContentRect(cv);
    let bx = nx * activeScene.w;
    let by = ny * activeScene.h;
    if (activeScene.matrix && typeof activeScene.matrix.transformPoint === 'function') {
      try {
        const pt = activeScene.matrix.transformPoint(new DOMPoint(bx, by));
        bx = pt.x;
        by = pt.y;
      } catch (e) {}
    }
    return {
      x: rect.left + (bx / (cv.width || 1)) * rect.width,
      y: rect.top + (by / (cv.height || 1)) * rect.height
    };
  }

  function hitTest(clientX, clientY) {
    if (!activeScene) return null;
    const list = getSceneList(activeScene.id);
    const base = baseSizeFor(activeScene.w, activeScene.h);
    // First check selected item's path END handle
    if (selectedId) {
      const sel = list.find(i => i.id === selectedId);
      if (sel && sel.path && sel.path.enabled) {
        const ep = normToClient(sel.path.endX, sel.path.endY);
        if (ep && Math.hypot(clientX - ep.x, clientY - ep.y) <= 22) {
          return { type: 'path-end', item: sel };
        }
      }
    }
    // Check instances top-to-bottom (front before behind, last before first)
    const ordered = [...list].sort((a, b) => (a.layer === b.layer ? 0 : a.layer === 'front' ? -1 : 1));
    for (let i = ordered.length - 1; i >= 0; i--) {
      const item = ordered[i];
      const rec = runtimeMap.get(activeScene.id + ':' + item.id);
      const pos = rec ? computePosition(item, rec, activeScene.w, activeScene.h) : { x: item.x * activeScene.w, y: item.y * activeScene.h, nx: item.x, ny: item.y };
      const cPos = normToClient(pos.nx, pos.ny);
      if (!cPos) continue;
      // Approximate rendered radius in client px
      const halfScene = (base * (item.scale || 1)) * 0.55;
      const edge = normToClient(pos.nx + halfScene / activeScene.w, pos.ny);
      const rad = Math.max(22, edge ? Math.abs(edge.x - cPos.x) : 28);
      if (Math.hypot(clientX - cPos.x, clientY - cPos.y) <= rad) {
        return { type: 'item', item };
      }
    }
    return null;
  }

  function drawOverlayGuides(ctx, list, w, h) {
    const base = baseSizeFor(w, h);
    ctx.save();
    for (const item of list) {
      const rec = runtimeMap.get(activeScene.id + ':' + item.id);
      const pos = rec ? computePosition(item, rec, w, h) : { x: item.x * w, y: item.y * h };
      const size = base * (item.scale || 1);
      const isSel = item.id === selectedId;

      if (item.path && item.path.enabled) {
        const sx = item.x * w, sy = item.y * h;
        const ex = item.path.endX * w, ey = item.path.endY * h;
        ctx.save();
        ctx.strokeStyle = isSel ? '#ffd77a' : 'rgba(244,223,181,0.5)';
        ctx.lineWidth = isSel ? 2 : 1.25;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);
        // Start marker
        ctx.fillStyle = isSel ? '#7ad991' : 'rgba(122,217,145,0.6)';
        ctx.beginPath();
        ctx.arc(sx, sy, isSel ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        // End marker
        ctx.fillStyle = isSel ? '#ff8b66' : 'rgba(255,139,102,0.6)';
        ctx.beginPath();
        ctx.arc(ex, ey, isSel ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1b140d';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (isSel) {
          ctx.fillStyle = '#fff5dc';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('END', ex, ey - 10);
        }
        ctx.restore();
      }

      ctx.strokeStyle = isSel ? '#ffd77a' : 'rgba(244,223,181,0.45)';
      ctx.lineWidth = isSel ? 2 : 1;
      ctx.setLineDash(isSel ? [] : [4, 3]);
      ctx.strokeRect(pos.x - size / 2, pos.y - size / 2, size, size);
      ctx.setLineDash([]);
      if (isSel) {
        ctx.fillStyle = 'rgba(28,20,13,0.82)';
        const label = item.anim + ' (' + (item.scale || 1).toFixed(2) + 'x)';
        ctx.font = 'bold 10px sans-serif';
        const tw = ctx.measureText(label).width + 8;
        ctx.fillRect(pos.x - tw / 2, pos.y - size / 2 - 16, tw, 14);
        ctx.fillStyle = '#ffd77a';
        ctx.textAlign = 'center';
        ctx.fillText(label, pos.x, pos.y - size / 2 - 6);
      }
    }
    ctx.restore();
  }

  function draw(sceneId, layer, ctx, dt, meta) {
    if (!sceneId || !ctx || !meta) return;
    const _cv = meta.canvas || ctx.canvas;
    if (_cv && !_cv.isConnected) return;
    const w = meta.w || 480;
    const h = meta.h || 480;
    const now = performance.now();

    // Snapshot scene transform & metadata for pointer mapping
    let matrix = null;
    if (typeof ctx.getTransform === 'function') {
      try { matrix = ctx.getTransform(); } catch (e) {}
    }
    activeScene = {
      id: sceneId,
      label: meta.label || sceneId,
      w,
      h,
      canvas: meta.canvas || ctx.canvas,
      matrix,
      hasLayers: meta.hasLayers !== false,
      ts: now
    };

    const list = getSceneList(sceneId);
    const shouldStep = !(lastFrameScene === sceneId && Math.abs(now - lastFrameTs) < 4);
    if (shouldStep) {
      lastFrameScene = sceneId;
      lastFrameTs = now;
    }

    const base = baseSizeFor(w, h);
    for (const item of list) {
      const rec = getRuntime(sceneId, item);
      if (!rec) continue;
      if (shouldStep && !globalPaused && !item.paused) {
        rec.inst.update(dt);
        if (item.path && item.path.enabled) {
          rec.pathT += dt;
        }
      }
      const itemLayer = item.layer === 'behind' ? 'behind' : 'front';
      if (layer !== 'all' && itemLayer !== layer) continue;

      const pos = computePosition(item, rec, w, h);
      rec.inst.flipX = pos.flip;
      const size = base * (item.scale || 1);
      rec.inst.draw(ctx, pos.x, pos.y, size, size, { anchor: 'center' });
    }

    if ((layer === 'front' || layer === 'all') && typeof BBAnimPlacer !== 'undefined' && BBAnimPlacer.isOpen && BBAnimPlacer.isOpen()) {
      drawOverlayGuides(ctx, list, w, h);
    }
  }

  function add(sceneId, partial) {
    const list = ensureEditableList(sceneId);
    const item = cloneItem({
      id: 'anim-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      anim: (typeof BBAnim !== 'undefined' && BBAnim.list()[0]) || 'duck-fly',
      x: 0.5,
      y: 0.5,
      scale: 1,
      flipX: false,
      layer: 'front',
      ...partial
    });
    list.push(item);
    saveDevOverrides();
    selectedId = item.id;
    return item;
  }

  function update(sceneId, id, patch) {
    const list = ensureEditableList(sceneId);
    const idx = list.findIndex(i => i.id === id);
    if (idx < 0) return null;
    const merged = { ...list[idx], ...patch };
    if (patch.path !== undefined) {
      merged.path = patch.path;
    }
    list[idx] = cloneItem(merged);
    saveDevOverrides();
    return list[idx];
  }

  function duplicate(sceneId, id) {
    const list = ensureEditableList(sceneId);
    const orig = list.find(i => i.id === id);
    if (!orig) return null;
    const copy = cloneItem({
      ...orig,
      id: 'anim-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      x: clamp01(orig.x + 0.05),
      y: clamp01(orig.y + 0.03),
      path: orig.path ? { ...orig.path, endX: clamp01(orig.path.endX + 0.05), endY: clamp01(orig.path.endY + 0.03) } : null
    });
    list.push(copy);
    saveDevOverrides();
    selectedId = copy.id;
    return copy;
  }

  function remove(sceneId, id) {
    const list = ensureEditableList(sceneId);
    const idx = list.findIndex(i => i.id === id);
    if (idx < 0) return false;
    list.splice(idx, 1);
    runtimeMap.delete(sceneId + ':' + id);
    if (selectedId === id) selectedId = list[0] ? list[0].id : null;
    saveDevOverrides();
    return true;
  }

  function resetScene(sceneId) {
    const ov = loadDevOverrides();
    delete ov[sceneId];
    saveDevOverrides();
    runtimeMap.clear();
    const list = getSceneList(sceneId);
    selectedId = list[0] ? list[0].id : null;
  }

  function resetAll() {
    devOverrides = {};
    try { localStorage.removeItem(DEV_STORAGE_KEY); } catch (e) {}
    runtimeMap.clear();
    selectedId = null;
  }

  function exportModule() {
    const data = getAllMerged();
    return (
      '// Shipped per-scene animation placements for The Bottle Badger.\n' +
      '// Generated from Developer Tools -> Animation Placer.\n' +
      '// Coordinates (x, y, path.endX, path.endY) are normalized 0..1 relative to scene art size.\n' +
      'window.BB_SCENE_ANIMS = ' + JSON.stringify(data, null, 2) + ';\n'
    );
  }

  function importData(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) throw new Error('Nothing to import');
    let jsonStr = trimmed;
    const eqIdx = trimmed.indexOf('window.BB_SCENE_ANIMS');
    if (eqIdx >= 0) {
      const braceIdx = trimmed.indexOf('{', eqIdx);
      const lastBrace = trimmed.lastIndexOf('}');
      if (braceIdx >= 0 && lastBrace > braceIdx) {
        jsonStr = trimmed.slice(braceIdx, lastBrace + 1);
      }
    }
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Expected a scene-id map object');
    }
    const ov = loadDevOverrides();
    let count = 0;
    for (const [sceneId, arr] of Object.entries(parsed)) {
      if (Array.isArray(arr)) {
        ov[sceneId] = arr.map(cloneItem);
        count += ov[sceneId].length;
      }
    }
    saveDevOverrides();
    runtimeMap.clear();
    return { scenes: Object.keys(parsed).length, instances: count };
  }

  return {
    DEV_STORAGE_KEY,
    draw,
    getSceneList,
    getAllMerged,
    getActiveScene() { return activeScene; },
    clientToNorm,
    normToClient,
    hitTest,
    add,
    update,
    duplicate,
    remove,
    resetScene,
    resetAll,
    exportModule,
    importData,
    getSelectedId() { return selectedId; },
    setSelectedId(id) { selectedId = id || null; },
    isGlobalPaused() { return globalPaused; },
    setGlobalPaused(v) { globalPaused = !!v; }
  };
})();
