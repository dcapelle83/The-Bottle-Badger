// In-game Animation Placer dev tool for The Bottle Badger (window.BBAnimPlacer).
// Matches the dark-wood & gold style of Character Calibration and Store Layout Editor.
// Works on both 390x844 phone (touch + pinch) and desktop (mouse + wheel).
window.BBAnimPlacer = (function () {
  let openState = false;
  let rootEl = null;
  let overlayEl = null;
  let drawerEl = null;
  let drawerBodyEl = null;
  let sceneBadgeEl = null;
  let placeBtnEl = null;
  let globalPauseBtnEl = null;
  let collapseBtnEl = null;
  let activeTab = 'edit'; // 'edit' | 'path' | 'sheet' | 'export'
  let placeMode = false;
  let collapsed = false;
  let activeSceneId = '';
  let pollTimer = 0;

  // Custom sheet loader state
  let sheetState = {
    name: 'custom-anim',
    files: [],
    urls: [],
    isMulti: false,
    cols: 3,
    rows: 2,
    fps: 8,
    mode: 'loop',
    previewInst: null,
    previewRaf: 0,
    previewLast: 0
  };

  // Pointer interaction state (drag / pinch / wheel)
  const pointers = new Map();
  let dragMode = null; // null | { type: 'item' | 'path-end' | 'seq-pin' | 'pan' | 'pending-place', id }
  let arrowEl = null;
  let dockTop = false;
  let pinchState = null; // { id, startDist, origScale }

  const SCENE_JUMPS = [
    { label: '— Jump to scene —', fn: null },
    { label: 'Overworld Map', fn: () => closeOverlaysToOverworld() },
    { label: 'River Rail Trail', fn: () => openSceneSafe(() => { activeVenue = 'River Rail Trail'; openRiverTrail(false); }) },
    { label: 'River Rail Dump', fn: () => openSceneSafe(() => { activeVenue = 'River Rail Trail'; openRiverTrail(true); }) },
    { label: 'Brewery — Courtyard', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openBrewery(0); }) },
    { label: 'Brewery — East Storage', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openBrewery(5); }) },
    { label: 'Brewery — Rear Yard', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openBrewery(6); }) }, { label: 'Brewery — Privy Yard', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openPrivy(false,false,false,0); }) },
    { label: 'Brewery — East Hallway', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openBrewery(7); }) },
    { label: 'Brewery — Bottle Room', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openBrewery(8); }) },
    { label: 'Brewery — Barrel Room', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openBrewery(9); }) },
    { label: 'Brewery — Collapsed Storeroom', fn: () => openSceneSafe(() => { activeVenue = 'Brewery Ruins'; openBrewery(10); }) },
    { label: 'Old Farm Yard', fn: () => openSceneSafe(() => { activeVenue = 'Old Farm'; openPrivy(true); }) },
    { label: 'Old Farm Barn', fn: () => openSceneSafe(() => { activeVenue = 'Old Farm'; openBarn(false); }) },
    { label: 'Old Farm Barn Loft', fn: () => openSceneSafe(() => { activeVenue = 'Old Farm'; openBarn(true); }) },
    { label: 'Old Farm Barn Ledge', fn: () => openSceneSafe(() => { activeVenue = 'Old Farm'; openBarnRoof(false); }) },
    { label: 'Old Farm Barn Roof', fn: () => openSceneSafe(() => { activeVenue = 'Old Farm'; openBarnRoof(true); }) },
    { label: 'Odd Jobs Yard', fn: () => openSceneSafe(() => { activeVenue = 'Odd Jobs'; openWoodJob(); }) },
    { label: 'Dump Dig', fn: () => openSceneSafe(() => { activeVenue = 'Dump Dig'; openDump(false); }) },
    { label: 'Railroad Dump', fn: () => openSceneSafe(() => { activeVenue = 'Railroad Dump'; openDump(true); }) },
    { label: 'Quarry Dig', fn: () => openSceneSafe(() => { activeVenue = 'Quarry Dig'; openDump(false, false, true); }) },
    { label: 'Rail Picking', fn: () => openSceneSafe(() => { activeVenue = 'Rail Picking'; openRail(false); }) },
    { label: 'Peter’s Field', fn: () => openSceneSafe(() => { activeVenue = 'Rail Picking'; openRail(true); }) },
    { label: 'River Dive', fn: () => openSceneSafe(() => { activeVenue = 'River Dive'; openQuarry('river'); }) }
  ];

  function closeOverlaysToOverworld() {
    document.querySelectorAll('body > div').forEach(el => {
      if (el === rootEl || el === overlayEl || el.id === 'hud' || el.id === 'joy' || el.id === 'bb-startup') return;
      const z = Number(window.getComputedStyle(el).zIndex) || 0;
      if (z >= 90 && z < 1500) {
        const exitBtn = el.querySelector('.bb-game-exit, button[aria-label="Leave"], button[aria-label="Exit"]');
        if (exitBtn) { try { exitBtn.click(); } catch (e) {} }
      }
    });
    document.querySelectorAll('body > div').forEach(el => {
      if (el === rootEl || el === overlayEl || el.id === 'hud' || el.id === 'joy' || el.id === 'bb-startup') return;
      const z = Number(window.getComputedStyle(el).zIndex) || 0;
      if (z >= 90 && z < 1500) el.remove();
    });
    if (typeof dumpActive !== 'undefined') dumpActive = false;
    if (typeof homeOverlay !== 'undefined') homeOverlay = false;
    if (typeof activeVenue !== 'undefined') activeVenue = '';
  }

  function openSceneSafe(fn) {
    closeOverlaysToOverworld();
    try { fn(); } catch (e) { bbDialog.alert('Could not open scene: ' + e.message); }
    setTimeout(syncActiveScene, 180);
  }

  function getScene() {
    return typeof BBSceneAnims !== 'undefined' ? BBSceneAnims.getActiveScene() : null;
  }

  function getCurrentSceneId() {
    const sc = getScene();
    return sc ? sc.id : (activeSceneId || 'overworld');
  }

  function getSelectedItem() {
    if (typeof BBSceneAnims === 'undefined') return null;
    const sid = getCurrentSceneId();
    const list = BBSceneAnims.getSceneList(sid);
    const selId = BBSceneAnims.getSelectedId();
    return list.find(i => i.id === selId) || list[0] || null;
  }

  function syncActiveScene() {
    if (!openState) return;
    const sc = getScene();
    const sid = sc ? sc.id : 'overworld';
    if (sceneBadgeEl) {
      sceneBadgeEl.textContent = sc ? (sc.label + ' [' + sc.id + ']') : 'Waiting for scene…';
    }
    if (sid !== activeSceneId) {
      activeSceneId = sid;
      const list = BBSceneAnims.getSceneList(sid);
      if (list.length && !list.some(i => i.id === BBSceneAnims.getSelectedId())) {
        BBSceneAnims.setSelectedId(list[0].id);
      }
      renderDrawer();
    }
  }

  function positionOverlay() {
    if (!overlayEl || !openState) return;
    const sc = getScene();
    if (!sc || !sc.canvas) {
      overlayEl.style.display = 'none';
      return;
    }
    const r = sc.canvas.getBoundingClientRect();
    overlayEl.style.display = 'block';
    overlayEl.style.left = r.left + 'px';
    overlayEl.style.top = r.top + 'px';
    overlayEl.style.width = r.width + 'px';
    overlayEl.style.height = r.height + 'px';
  }

  function handlePointerDown(e) {
    if (!openState || typeof BBSceneAnims === 'undefined') return;
    e.preventDefault();
    overlayEl.setPointerCapture?.(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger pinch to scale
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      const sel = getSelectedItem();
      if (sel) {
        dragMode = null;
        pinchState = {
          id: sel.id,
          startDist: Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)),
          origScale: sel.scale || 1
        };
      }
      return;
    }

    const hit = BBSceneAnims.hitTest(e.clientX, e.clientY);
    const sid = getCurrentSceneId();
    if (hit && hit.type === 'seq-pin') {
      BBSceneAnims.setSelectedId(hit.item.id);
      BBSceneAnims.setSelectedStep(hit.step);
      dragMode = { type: 'seq-pin', id: hit.item.id, step: hit.step };
      renderDrawer();
      return;
    }
    if (hit && hit.type === 'path-end') {
      BBSceneAnims.setSelectedId(hit.item.id);
      dragMode = { type: 'path-end', id: hit.item.id };
      renderDrawer();
      return;
    }
    if (hit && hit.type === 'item') {
      BBSceneAnims.setSelectedId(hit.item.id);
      dragMode = { type: 'item', id: hit.item.id };
      renderDrawer();
      return;
    }
    // Empty area: pan the camera (a tap in Place mode still places on release).
    dragMode = { type: placeMode ? 'pending-place' : 'pan', id: null, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
    if (false) {
      const norm = BBSceneAnims.clientToNorm(e.clientX, e.clientY);
      if (norm) {
        const current = getSelectedItem();
        const animName = current ? current.anim : (BBAnim.list()[0] || 'duck-fly');
        const created = BBSceneAnims.add(sid, { anim: animName, x: norm.x, y: norm.y, scale: current ? current.scale : 1 });
        dragMode = { type: 'item', id: created.id };
        placeMode = false;
        updateTopButtons();
        renderDrawer();
      }
    }
  }

  function handlePointerMove(e) {
    if (!openState || !pointers.has(e.pointerId)) return;
    e.preventDefault();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const sid = getCurrentSceneId();

    if (pinchState && pointers.size === 2) {
      const pts = [...pointers.values()];
      const dist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      const nextScale = Math.max(0.15, Math.min(6, pinchState.origScale * (dist / pinchState.startDist)));
      BBSceneAnims.update(sid, pinchState.id, { scale: Number(nextScale.toFixed(2)) });
      syncLiveReadouts();
      return;
    }

    if (dragMode && (dragMode.type === 'pan' || dragMode.type === 'pending-place')) {
      if (!dragMode.moved && Math.hypot(e.clientX - dragMode.sx, e.clientY - dragMode.sy) > 6) dragMode.moved = true;
      if (dragMode.moved) {
        const d = BBSceneAnims.clientDeltaToScene(e.clientX - dragMode.lx, e.clientY - dragMode.ly);
        BBSceneAnims.panViewBy(d.x, d.y);
      }
      dragMode.lx = e.clientX;
      dragMode.ly = e.clientY;
      return;
    }

    if (dragMode) {
      const norm = BBSceneAnims.clientToNorm(e.clientX, e.clientY);
      if (!norm) return;
      const list = BBSceneAnims.getSceneList(sid);
      const item = list.find(i => i.id === dragMode.id);
      if (!item) return;
      if (dragMode.type === 'seq-pin') {
        const n2 = BBSceneAnims.clientToNorm(e.clientX, e.clientY, true) || norm;
        const nx = Number(n2.x.toFixed(4)), ny = Number(n2.y.toFixed(4));
        if (!item.sequence) return;
        if (dragMode.step < 0) {
          BBSceneAnims.update(sid, dragMode.id, { x: nx, y: ny });
        } else {
          const steps = item.sequence.steps.map((s, k) => k === dragMode.step ? { ...s, x: nx, y: ny } : s);
          BBSceneAnims.update(sid, dragMode.id, { sequence: { ...item.sequence, steps } });
        }
        syncLiveReadouts();
        return;
      }
      if (dragMode.type === 'item') {
        if (item.sequence && item.sequence.enabled) {
          const n2 = BBSceneAnims.clientToNorm(e.clientX, e.clientY, true) || norm;
          const dx = n2.x - item.x, dy = n2.y - item.y;
          const steps = item.sequence.steps.map(s => ({ ...s, x: Number((s.x + dx).toFixed(4)), y: Number((s.y + dy).toFixed(4)) }));
          BBSceneAnims.update(sid, dragMode.id, { x: Number(n2.x.toFixed(4)), y: Number(n2.y.toFixed(4)), sequence: { ...item.sequence, steps } });
          syncLiveReadouts();
          return;
        }
        const dx = norm.x - item.x;
        const dy = norm.y - item.y;
        const patch = { x: Number(norm.x.toFixed(4)), y: Number(norm.y.toFixed(4)) };
        if (item.path && item.path.enabled) {
          patch.path = {
            ...item.path,
            endX: Number(Math.max(0, Math.min(1, item.path.endX + dx)).toFixed(4)),
            endY: Number(Math.max(0, Math.min(1, item.path.endY + dy)).toFixed(4))
          };
        }
        BBSceneAnims.update(sid, dragMode.id, patch);
      } else if (dragMode.type === 'path-end' && item.path && item.path.enabled) {
        BBSceneAnims.update(sid, dragMode.id, {
          path: { ...item.path, endX: Number(norm.x.toFixed(4)), endY: Number(norm.y.toFixed(4)) }
        });
      }
      syncLiveReadouts();
    }
  }

  function handlePointerUp(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchState = null;
    if (pointers.size === 0) {
      if (dragMode && dragMode.type === 'pending-place' && !dragMode.moved) {
        const sid = getCurrentSceneId();
        const norm = BBSceneAnims.clientToNorm(dragMode.sx, dragMode.sy);
        if (norm) {
          const current = getSelectedItem();
          const animName = current ? current.anim : (BBAnim.list()[0] || 'duck-fly');
          BBSceneAnims.add(sid, { anim: animName, x: norm.x, y: norm.y, scale: current ? current.scale : 1 });
        }
        placeMode = false;
        updateTopButtons();
      }
      dragMode = null;
      renderDrawer();
    }
  }

  function handleWheel(e) {
    if (!openState) return;
    const sel = getSelectedItem();
    if (!sel) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.07 : 0.93;
    const next = Math.max(0.15, Math.min(6, (sel.scale || 1) * factor));
    BBSceneAnims.update(getCurrentSceneId(), sel.id, { scale: Number(next.toFixed(2)) });
    syncLiveReadouts();
  }

  function syncLiveReadouts() {
    const sel = getSelectedItem();
    if (!sel || !drawerBodyEl) return;
    const scaleVal = drawerBodyEl.querySelector('[data-ap-scale-val]');
    const scaleRange = drawerBodyEl.querySelector('[data-ap-scale-range]');
    const posVal = drawerBodyEl.querySelector('[data-ap-pos-val]');
    if (scaleVal) scaleVal.textContent = (sel.scale || 1).toFixed(2) + 'x';
    if (scaleRange) scaleRange.value = String(sel.scale || 1);
    if (posVal) posVal.textContent = Math.round(sel.x * 100) + '% , ' + Math.round(sel.y * 100) + '%';
  }

  function updateTopButtons() {
    if (placeBtnEl) {
      placeBtnEl.classList.toggle('is-active', placeMode);
      placeBtnEl.textContent = placeMode ? 'Tap scene…' : '+ Tap Place';
    }
    if (globalPauseBtnEl) {
      const paused = BBSceneAnims.isGlobalPaused();
      globalPauseBtnEl.textContent = paused ? '▶ Play' : '⏸ Pause';
    }
    if (collapseBtnEl) {
      collapseBtnEl.textContent = collapsed ? '▴ Show' : '▾ Hide';
    }
    if (drawerEl) {
      drawerEl.classList.toggle('is-collapsed', collapsed);
    }
  }

  function stopPreview() {
    if (sheetState.previewRaf) {
      cancelAnimationFrame(sheetState.previewRaf);
      sheetState.previewRaf = 0;
    }
  }

  function buildRegistrySnippet() {
    const cleanName = (sheetState.name || 'custom-anim').trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-') || 'custom-anim';
    const folder = 'assets/anim/' + cleanName + '/';
    if (sheetState.isMulti && sheetState.files.length > 1) {
      const list = sheetState.files.map(f => "    '" + folder + f.name + "'").join(',\n');
      return (
        '// Copy files into: ' + folder + '\n' +
        "BBAnim.register('" + cleanName + "', {\n" +
        '  frames: [\n' + list + '\n  ],\n' +
        '  fps: ' + (Number(sheetState.fps) || 8) + ',\n' +
        "  mode: '" + sheetState.mode + "'\n" +
        '});'
      );
    }
    const fname = sheetState.files[0] ? sheetState.files[0].name : (cleanName + '-sheet.webp');
    return (
      '// Copy file into: ' + folder + fname + '\n' +
      "BBAnim.register('" + cleanName + "', {\n" +
      "  src: '" + folder + fname + "',\n" +
      '  cols: ' + (Number(sheetState.cols) || 1) + ',\n' +
      '  rows: ' + (Number(sheetState.rows) || 1) + ',\n' +
      '  frames: ' + ((Number(sheetState.cols) || 1) * (Number(sheetState.rows) || 1)) + ',\n' +
      '  fps: ' + (Number(sheetState.fps) || 8) + ',\n' +
      "  mode: '" + sheetState.mode + "'\n" +
      '});'
    );
  }

  function registerTempPreview(regName) {
    if (!sheetState.urls.length) return null;
    const cols = Math.max(1, Number(sheetState.cols) || 1);
    const rows = Math.max(1, Number(sheetState.rows) || 1);
    const fps = Math.max(1, Number(sheetState.fps) || 8);
    const mode = sheetState.mode || 'loop';
    if (sheetState.isMulti && sheetState.urls.length > 1) {
      BBAnim.register(regName, { frames: sheetState.urls.slice(), fps, mode });
    } else {
      BBAnim.register(regName, { src: sheetState.urls[0], cols, rows, frames: cols * rows, fps, mode });
    }
    return BBAnim.create(regName, {});
  }

  function startPreviewLoop(canvas) {
    stopPreview();
    if (!canvas || !sheetState.urls.length) return;
    sheetState.previewInst = registerTempPreview('__placer_preview__');
    sheetState.previewLast = 0;
    const pctx = canvas.getContext('2d');
    function step(ts) {
      if (!openState || activeTab !== 'sheet' || !canvas.isConnected) {
        sheetState.previewRaf = 0;
        return;
      }
      const dt = Math.min(0.05, (ts - (sheetState.previewLast || ts)) / 1000);
      sheetState.previewLast = ts;
      pctx.clearRect(0, 0, canvas.width, canvas.height);
      pctx.fillStyle = '#1b140d';
      pctx.fillRect(0, 0, canvas.width, canvas.height);
      if (sheetState.previewInst) {
        sheetState.previewInst.update(dt);
        sheetState.previewInst.draw(pctx, canvas.width / 2, canvas.height / 2, 72, 72, { anchor: 'center' });
      }
      sheetState.previewRaf = requestAnimationFrame(step);
    }
    sheetState.previewRaf = requestAnimationFrame(step);
  }

  let seqStepIdx = 0;
  let seqStatusTimer = 0;

  function duckExampleSequence(sel) {
    // Fly in from off the left edge -> land -> wait -> fly off the top -> loop after 20-40 s
    const lx = sel ? sel.x : 0.05, ly = sel ? sel.y : 0.4;
    return {
      start: { x: -0.06, y: Math.max(-0.2, ly - 0.12) },
      sequence: {
        enabled: true, loop: true, delayMin: 20, delayMax: 40,
        steps: [
          { anim: 'duck-fly', x: lx, y: ly, duration: 5, hold: 0, flip: 'auto', scale: null },
          { anim: 'duck-land-water', x: lx, y: ly, duration: 1.5, hold: 4, flip: 'none', scale: null },
          { anim: 'duck-fly', x: Math.min(1.4, lx + 0.12), y: -0.08, duration: 4, hold: 0, flip: 'auto', scale: null }
        ]
      }
    };
  }

  function setSeq(sid, sel, patch) {
    const cur = getSelectedItem() || sel;
    if (!cur || !cur.sequence) return;
    BBSceneAnims.update(sid, cur.id, { sequence: { ...cur.sequence, ...patch } });
  }

  function setStep(sid, sel, idx, patch) {
    const cur = getSelectedItem() || sel;
    if (!cur || !cur.sequence) return;
    const steps = cur.sequence.steps.map((s, k) => k === idx ? { ...s, ...patch } : s);
    BBSceneAnims.update(sid, cur.id, { sequence: { ...cur.sequence, steps } });
  }

  function numInput(value, attrs, onChange) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.className = 'bb-ap-input';
    Object.assign(inp, attrs || {});
    inp.value = value === null || value === undefined ? '' : String(value);
    inp.onchange = () => onChange(inp.value);
    return inp;
  }

  function updateSeqStatus() {
    if (!drawerBodyEl || activeTab !== 'seq') return;
    const el = drawerBodyEl.querySelector('[data-ap-seq-status]');
    if (!el) return;
    const sel = getSelectedItem();
    if (!sel || !sel.sequence) { el.textContent = ''; return; }
    const st = BBSceneAnims.getSequenceState(getCurrentSceneId(), sel.id);
    if (!st) { el.textContent = ''; return; }
    let txt;
    if (st.phase === 'hidden') txt = 'Hidden until the next morning';
    else if (st.phase === 'depart') txt = 'Flying off for the evening';
    else if (st.phase === 'delay') txt = 'Waiting between loops (' + (st.delay || 0).toFixed(0) + ' s)';
    else if (st.phase === 'done') txt = 'Finished (played once) at step ' + (st.step + 1);
    else txt = 'Step ' + (st.step + 1) + ' of ' + st.total + (st.phase === 'hold' ? ' (holding)' : '');
    el.textContent = txt;
  }

  function renderSequenceTab(sid, sel) {
    if (!sel) {
      drawerBodyEl.innerHTML = '<div class="bb-ap-note">Select or add an animation first (Edit tab), then come back to give it a sequence.</div>';
      return;
    }
    const seq = sel.sequence && sel.sequence.enabled ? sel.sequence : null;
    const top = document.createElement('div');
    top.className = 'bb-ap-actions';
    if (!seq) {
      const note = document.createElement('div');
      note.className = 'bb-ap-note';
      note.textContent = 'A sequence plays steps in order: each step picks an animation and moves to its numbered pin. Good for: fly in from off-screen, land, wait, fly off, repeat.';
      drawerBodyEl.append(note);
      const mk = makeBtn('Add sequence to this placement', () => {
        const ex = duckExampleSequence(sel);
        BBSceneAnims.update(sid, sel.id, { x: sel.x, y: sel.y, sequence: { enabled: true, loop: true, delayMin: 0, delayMax: 0, steps: [
          { anim: sel.anim, x: sel.x, y: sel.y, duration: 2, hold: 0, flip: 'auto', scale: null }
        ] } });
        seqStepIdx = 0;
        BBSceneAnims.setSelectedStep(0);
        renderDrawer();
      });
      mk.classList.add('bb-ap-btn-gold');
      const duck = makeBtn('Duck example: fly in, land, wait, fly off', () => {
        const ex = duckExampleSequence(sel);
        BBSceneAnims.update(sid, sel.id, { x: ex.start.x, y: ex.start.y, sequence: ex.sequence });
        seqStepIdx = 0;
        BBSceneAnims.setSelectedStep(0);
        renderDrawer();
      });
      top.append(mk, duck);
      drawerBodyEl.append(top);
      return;
    }

    if (seqStepIdx >= seq.steps.length) seqStepIdx = Math.max(0, seq.steps.length - 1);

    const playBtn = makeBtn('▶ Play sequence from start', () => {
      BBSceneAnims.setGlobalPaused(false);
      if (sel.paused) BBSceneAnims.update(sid, sel.id, { paused: false });
      BBSceneAnims.restartSequence(sid, sel.id);
      updateTopButtons();
      updateSeqStatus();
    });
    playBtn.classList.add('bb-ap-btn-gold');
    const status = document.createElement('span');
    status.className = 'bb-ap-pos';
    status.dataset.apSeqStatus = '1';
    const offBtn = makeBtn('Remove sequence', () => {return bbDialog.run(async()=>{
      if (!await bbDialog.confirm('Remove the sequence from this placement? It goes back to its normal animation.',{"okText":"Remove","cancelText":"Cancel","danger":true})) return;
      BBSceneAnims.update(sid, sel.id, { sequence: null, x: Math.max(0, Math.min(1, sel.x)), y: Math.max(0, Math.min(1, sel.y)) });
      renderDrawer();
    });});
    top.append(playBtn, status, offBtn);
    const bringPin = makeBtn('Bring pin here', () => bringSelectedHere(true));
    const gotoPin = makeBtn('Go to pin', () => goToSelected(true));
    top.append(bringPin, gotoPin);
    drawerBodyEl.append(top);

    const scheduleRow = document.createElement('div');
    scheduleRow.className = 'bb-ap-actions';
    const scheduleLabel = document.createElement('span');
    scheduleLabel.className = 'bb-ap-pos';
    scheduleLabel.textContent = 'Schedule:';
    scheduleRow.append(scheduleLabel);
    [['always', 'Always'], ['daytime', 'Morning in / Evening out']].forEach(([value, label]) => {
      const active = (seq.schedule === 'daytime' ? 'daytime' : 'always') === value;
      const b = makeBtn(label, () => {
        const cur = BBSceneAnims.getSceneList(sid).find(i => i.id === sel.id);
        if (!cur || !cur.sequence) return;
        const next = { ...cur.sequence, schedule: value };
        if (value === 'daytime') { next.loop = false; next.repeatChoice = true; }
        BBSceneAnims.update(sid, cur.id, { sequence: next });
        renderDrawer();
      }, active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      scheduleRow.append(b);
    });
    drawerBodyEl.append(scheduleRow);
    if (seq.schedule === 'daytime') {
      const note = document.createElement('div');
      note.className = 'bb-ap-note';
      note.textContent = 'Arrives when you first leave home in the morning, before the arrival cutoff. Leaves on your first map visit at or after the departure time, or at 8:00 PM if still here. Hidden at night.';
      drawerBodyEl.append(note);
      const times = document.createElement('div');
      times.className = 'bb-ap-grid';
      [['arriveBefore', 'Arrive before', 540], ['leaveAfter', 'Leave after', 1020]].forEach(([field, label, fallback]) => {
        const value = seq[field] !== undefined && Number.isFinite(Number(seq[field])) ? Number(seq[field]) : fallback;
        const input = document.createElement('input');
        input.type = 'time';
        input.className = 'bb-ap-input';
        input.dataset.apScheduleTime = field;
        input.value = String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(Math.floor(value % 60)).padStart(2, '0');
        input.onchange = () => {
          const match = /^(\d{2}):(\d{2})$/.exec(input.value);
          if (!match) return;
          setSeq(sid, sel, { [field]: Number(match[1]) * 60 + Number(match[2]) });
        };
        times.append(makeField(label, input));
      });
      drawerBodyEl.append(times);
      if (typeof developerMode !== 'undefined' && developerMode) {
        const previewRow = document.createElement('div');
        previewRow.className = 'bb-ap-actions';
        [['dawn', 'Preview arrival'], ['dusk', 'Preview departure']].forEach(([kind, label]) => {
          const b = makeBtn(label, () => {
            if (!BBSceneAnims.previewDaytime(sid, kind, sel.id)) return;
            const last = seq.steps[seq.steps.length - 1];
            const sc = getScene();
            if (sc && last) BBSceneAnims.panViewTo(last.x * sc.w, last.y * sc.h);
            collapsed = true;
            updateTopButtons();
            updateArrow();
          });
          b.classList.add('bb-ap-btn-gold');
          previewRow.append(b);
        });
        const previewNote = document.createElement('div');
        previewNote.className = 'bb-ap-note';
        previewNote.textContent = 'Previews change the time and play every Morning in / Evening out animation in this scene. Use the developer save to preview.';
        drawerBodyEl.append(previewRow, previewNote);
      }
    }

    const hint = document.createElement('div');
    hint.className = 'bb-ap-note';
    hint.textContent = 'Drag the green S pin (start) and the numbered pins on the scene. Pins can go past the edge for off-screen starts/ends. Tap ▾ Hide to see the whole scene.';
    drawerBodyEl.append(hint);

    // Step chips
    const chips = document.createElement('div');
    chips.className = 'bb-ap-chips';
    const sChip = makeBtn('S start ' + Math.round(sel.x * 100) + '%,' + Math.round(sel.y * 100) + '%', () => {
      seqStepIdx = -1; BBSceneAnims.setSelectedStep(-1); renderDrawer();
    }, seqStepIdx === -1);
    chips.append(sChip);
    seq.steps.forEach((s, k) => {
      const c = makeBtn((k + 1) + '. ' + s.anim, () => { seqStepIdx = k; BBSceneAnims.setSelectedStep(k); renderDrawer(); }, seqStepIdx === k);
      chips.append(c);
    });
    const addStep = makeBtn('+ Add step', () => {
      const last = seq.steps[seq.steps.length - 1];
      const steps = [...seq.steps, { anim: last ? last.anim : sel.anim, x: last ? last.x : sel.x, y: last ? last.y : sel.y, duration: 3, hold: 0, flip: 'auto', scale: null }];
      setSeq(sid, sel, { steps });
      seqStepIdx = steps.length - 1;
      BBSceneAnims.setSelectedStep(seqStepIdx);
      renderDrawer();
    });
    addStep.classList.add('bb-ap-btn-gold');
    chips.append(addStep);
    drawerBodyEl.append(chips);

    if (seqStepIdx >= 0) {
      const st = seq.steps[seqStepIdx];
      const k = seqStepIdx;
      const grid = document.createElement('div');
      grid.className = 'bb-ap-grid';

      const animSel = document.createElement('select');
      animSel.className = 'bb-ap-input';
      for (const n of BBAnim.list().filter(n => n !== '__placer_preview__')) {
        const o = document.createElement('option');
        o.value = o.textContent = n;
        if (n === st.anim) o.selected = true;
        animSel.append(o);
      }
      animSel.onchange = () => { setStep(sid, sel, k, { anim: animSel.value }); renderDrawer(); };
      grid.append(makeField('Step ' + (k + 1) + ' anim', animSel));

      const flipSel = document.createElement('select');
      flipSel.className = 'bb-ap-input';
      [['auto', 'Auto (face direction)'], ['none', 'No flip (as placed)'], ['left', 'Face left'], ['right', 'Face right']].forEach(([v, l]) => {
        const o = document.createElement('option');
        o.value = v; o.textContent = l;
        if (v === st.flip) o.selected = true;
        flipSel.append(o);
      });
      flipSel.onchange = () => setStep(sid, sel, k, { flip: flipSel.value });
      grid.append(makeField('Flip', flipSel));

      grid.append(makeField('Move time (sec)', numInput(st.duration, { min: '0', max: '600', step: '0.5' }, v => setStep(sid, sel, k, { duration: Number(v) || 0 }))));
      grid.append(makeField('Hold after (sec)', numInput(st.hold, { min: '0', max: '600', step: '0.5' }, v => setStep(sid, sel, k, { hold: Number(v) || 0 }))));
      grid.append(makeField('Scale (blank = default)', numInput(st.scale, { min: '0.15', max: '6', step: '0.05', placeholder: 'default' }, v => setStep(sid, sel, k, { scale: v.trim() === '' ? null : Number(v) }))));

      const xy = document.createElement('div');
      xy.className = 'bb-ap-inline';
      xy.append(
        numInput(Number(st.x.toFixed(3)), { step: '0.01', min: '-0.5', max: '1.5' }, v => setStep(sid, sel, k, { x: Number(v) })),
        numInput(Number(st.y.toFixed(3)), { step: '0.01', min: '-0.5', max: '1.5' }, v => setStep(sid, sel, k, { y: Number(v) }))
      );
      grid.append(makeField('Target X, Y (0-1)', xy));
      drawerBodyEl.append(grid);

      const ord = document.createElement('div');
      ord.className = 'bb-ap-actions';
      const up = makeBtn('↑ Move up', () => {
        if (k === 0) return;
        const steps = seq.steps.slice();
        [steps[k - 1], steps[k]] = [steps[k], steps[k - 1]];
        setSeq(sid, sel, { steps });
        seqStepIdx = k - 1; BBSceneAnims.setSelectedStep(seqStepIdx);
        renderDrawer();
      });
      up.disabled = k === 0;
      const down = makeBtn('↓ Move down', () => {
        if (k >= seq.steps.length - 1) return;
        const steps = seq.steps.slice();
        [steps[k + 1], steps[k]] = [steps[k], steps[k + 1]];
        setSeq(sid, sel, { steps });
        seqStepIdx = k + 1; BBSceneAnims.setSelectedStep(seqStepIdx);
        renderDrawer();
      });
      down.disabled = k >= seq.steps.length - 1;
      const del = makeBtn('Remove step', () => {
        const steps = seq.steps.filter((_, j) => j !== k);
        if (!steps.length) { bbDialog.alert('A sequence needs at least one step. Use "Remove sequence" instead.'); return; }
        setSeq(sid, sel, { steps });
        seqStepIdx = Math.max(0, k - 1); BBSceneAnims.setSelectedStep(seqStepIdx);
        renderDrawer();
      });
      del.classList.add('bb-ap-btn-danger');
      ord.append(up, down, del);
      drawerBodyEl.append(ord);
    } else {
      const g = document.createElement('div');
      g.className = 'bb-ap-grid';
      const xy = document.createElement('div');
      xy.className = 'bb-ap-inline';
      xy.append(
        numInput(Number(sel.x.toFixed(3)), { step: '0.01', min: '-0.5', max: '1.5' }, v => BBSceneAnims.update(sid, sel.id, { x: Number(v) })),
        numInput(Number(sel.y.toFixed(3)), { step: '0.01', min: '-0.5', max: '1.5' }, v => BBSceneAnims.update(sid, sel.id, { y: Number(v) }))
      );
      g.append(makeField('Start X, Y (S pin)', xy));
      drawerBodyEl.append(g);
    }

    // Loop settings
    const loopRow = document.createElement('div');
    loopRow.className = 'bb-ap-actions';
    loopRow.append(makeBtn(seq.loop ? 'Repeat: LOOP' : 'Repeat: PLAY ONCE', () => {
      // Toggle the placement whose button was drawn, and persist the explicit value.
      const cur = BBSceneAnims.getSceneList(sid).find(i => i.id === sel.id);
      if (cur && cur.sequence) {
        BBSceneAnims.update(sid, cur.id, { sequence: { ...cur.sequence, loop: !cur.sequence.loop, repeatChoice: true } });
      }
      renderDrawer();
    }, seq.loop));
    if (seq.schedule !== 'daytime') drawerBodyEl.append(loopRow);
    if (seq.loop && seq.schedule !== 'daytime') {
      const dg = document.createElement('div');
      dg.className = 'bb-ap-grid';
      dg.append(makeField('Random delay min (sec)', numInput(seq.delayMin, { min: '0', max: '600', step: '1' }, v => setSeq(sid, sel, { delayMin: Number(v) || 0 }))));
      dg.append(makeField('Random delay max (sec)', numInput(seq.delayMax, { min: '0', max: '600', step: '1' }, v => setSeq(sid, sel, { delayMax: Number(v) || 0 }))));
      drawerBodyEl.append(dg);
      const dn = document.createElement('div');
      dn.className = 'bb-ap-note';
      dn.textContent = 'Between loops the animation hides for a random time between min and max (0 = restart right away).';
      drawerBodyEl.append(dn);
    }
    updateSeqStatus();
  }

  function bringSelectedHere(pin) {
    const sc = getScene();
    const sel = getSelectedItem();
    if (!sc || !sel) return;
    const c = BBSceneAnims.getViewCenter();
    if (!c) return;
    const nx = Number(c.nx.toFixed(4)), ny = Number(c.ny.toFixed(4));
    const sid = sc.id;
    if (pin && sel.sequence && sel.sequence.enabled) {
      const k = BBSceneAnims.getSelectedStep();
      if (k < 0) {
        BBSceneAnims.update(sid, sel.id, { x: nx, y: ny });
      } else {
        const steps = sel.sequence.steps.map((s, j) => j === k ? { ...s, x: nx, y: ny } : s);
        BBSceneAnims.update(sid, sel.id, { sequence: { ...sel.sequence, steps } });
      }
    } else {
      const dx = nx - sel.x, dy = ny - sel.y;
      const patch = { x: nx, y: ny };
      if (sel.sequence && sel.sequence.enabled) {
        patch.sequence = { ...sel.sequence, steps: sel.sequence.steps.map(s => ({ ...s, x: Number((s.x + dx).toFixed(4)), y: Number((s.y + dy).toFixed(4)) })) };
      }
      if (sel.path && sel.path.enabled) {
        patch.path = { ...sel.path, endX: Number((sel.path.endX + dx).toFixed(4)), endY: Number((sel.path.endY + dy).toFixed(4)) };
      }
      BBSceneAnims.update(sid, sel.id, patch);
    }
    renderDrawer();
  }

  function goToSelected(pin) {
    const pt = BBSceneAnims.getSelectedScenePoint(!!pin);
    if (!pt) return;
    BBSceneAnims.panViewTo(pt.x, pt.y);
    updateArrow();
  }

  function updateArrow() {
    if (!arrowEl || !openState) return;
    const sc = getScene();
    const pt = sc ? BBSceneAnims.getSelectedScenePoint(activeTab === 'seq') : null;
    const cp = pt ? BBSceneAnims.sceneToClient(pt.x, pt.y) : null;
    if (!sc || !cp || !sc.canvas) { arrowEl.style.display = 'none'; return; }
    const r = sc.canvas.getBoundingClientRect();
    const m = 26;
    const inside = cp.x >= r.left + 8 && cp.x <= r.right - 8 && cp.y >= r.top + 8 && cp.y <= r.bottom - 8;
    if (inside) { arrowEl.style.display = 'none'; return; }
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = cp.x - cx, dy = cp.y - cy;
    const topLimit = r.top + 110, botLimit = r.bottom - (drawerEl && !collapsed ? drawerEl.getBoundingClientRect().height + 30 : 30);
    const halfW = Math.max(20, r.width / 2 - m), halfH = Math.max(20, r.height / 2 - m);
    const scale = Math.min(halfW / Math.max(1e-3, Math.abs(dx)), halfH / Math.max(1e-3, Math.abs(dy)));
    let ax = cx + dx * scale, ay = cy + dy * scale;
    ay = Math.max(topLimit, Math.min(botLimit, ay));
    ax = Math.max(r.left + m, Math.min(r.right - m, ax));
    arrowEl.style.display = 'flex';
    arrowEl.style.left = (ax - 18) + 'px';
    arrowEl.style.top = (ay - 18) + 'px';
    arrowEl.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
  }

  function renderDrawer() {
    if (!drawerBodyEl || !openState) return;
    stopPreview();
    drawerEl.querySelectorAll('[data-ap-tab]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.apTab === activeTab);
    });
    const sid = getCurrentSceneId();
    const sc = getScene();
    const list = BBSceneAnims.getSceneList(sid);
    const sel = getSelectedItem();
    drawerBodyEl.innerHTML = '';

    if (activeTab === 'edit') {
      const row = document.createElement('div');
      row.className = 'bb-ap-chips';
      list.forEach((it, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bb-ap-chip' + (sel && it.id === sel.id ? ' is-active' : '');
        b.textContent = (idx + 1) + '. ' + it.anim;
        b.onclick = () => { BBSceneAnims.setSelectedId(it.id); renderDrawer(); };
        row.append(b);
      });
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'bb-ap-btn bb-ap-btn-gold';
      addBtn.textContent = '+ Add Here';
      addBtn.onclick = () => {
        const animName = sel ? sel.anim : (BBAnim.list()[0] || 'duck-fly');
        BBSceneAnims.add(sid, { anim: animName, x: 0.5, y: 0.5, scale: 1 });
        renderDrawer();
      };
      row.append(addBtn);
      drawerBodyEl.append(row);

      if (!sel) {
        const empty = document.createElement('div');
        empty.className = 'bb-ap-note';
        empty.textContent = 'No animations in this scene yet. Tap "+ Add Here" or "+ Tap Place" and tap the scene.';
        drawerBodyEl.append(empty);
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'bb-ap-grid';

      const animNames = BBAnim.list().filter(n => n !== '__placer_preview__');
      const selAnim = document.createElement('select');
      selAnim.className = 'bb-ap-input';
      for (const n of animNames) {
        const o = document.createElement('option');
        o.value = o.textContent = n;
        if (n === sel.anim) o.selected = true;
        selAnim.append(o);
      }
      selAnim.onchange = () => { BBSceneAnims.update(sid, sel.id, { anim: selAnim.value }); renderDrawer(); };
      grid.append(makeField('Anim', selAnim));

      const scaleWrap = document.createElement('div');
      scaleWrap.className = 'bb-ap-inline';
      const scaleRange = document.createElement('input');
      scaleRange.type = 'range';
      scaleRange.min = '0.2';
      scaleRange.max = '4';
      scaleRange.step = '0.02';
      scaleRange.value = String(sel.scale || 1);
      scaleRange.dataset.apScaleRange = '1';
      scaleRange.style.flex = '1';
      const scaleVal = document.createElement('span');
      scaleVal.dataset.apScaleVal = '1';
      scaleVal.textContent = (sel.scale || 1).toFixed(2) + 'x';
      scaleRange.oninput = () => {
        BBSceneAnims.update(sid, sel.id, { scale: Number(scaleRange.value) });
        scaleVal.textContent = Number(scaleRange.value).toFixed(2) + 'x';
      };
      scaleWrap.append(scaleRange, scaleVal);
      grid.append(makeField('Scale', scaleWrap));

      const fpsIn = document.createElement('input');
      fpsIn.type = 'number';
      fpsIn.className = 'bb-ap-input';
      fpsIn.min = '1';
      fpsIn.max = '60';
      fpsIn.placeholder = 'default';
      fpsIn.value = sel.fps ? String(sel.fps) : '';
      fpsIn.onchange = () => {
        const v = fpsIn.value.trim();
        BBSceneAnims.update(sid, sel.id, { fps: v ? Number(v) : null });
      };
      grid.append(makeField('FPS', fpsIn));

      const nudgeWrap = document.createElement('div');
      nudgeWrap.className = 'bb-ap-inline';
      const posVal = document.createElement('span');
      posVal.dataset.apPosVal = '1';
      posVal.className = 'bb-ap-pos';
      posVal.textContent = Math.round(sel.x * 100) + '% , ' + Math.round(sel.y * 100) + '%';
      const nudge = (dx, dy) => {
        const cur = getSelectedItem();
        if (!cur) return;
        const sequenced = !!(cur.sequence && cur.sequence.enabled);
        const lo = sequenced ? -0.5 : 0, hi = sequenced ? 1.5 : 1;
        BBSceneAnims.update(sid, cur.id, {
          x: Number(Math.max(lo, Math.min(hi, cur.x + dx)).toFixed(4)),
          y: Number(Math.max(lo, Math.min(hi, cur.y + dy)).toFixed(4))
        });
        syncLiveReadouts();
      };
      [['←', -0.005, 0], ['↑', 0, -0.005], ['↓', 0, 0.005], ['→', 0.005, 0]].forEach(([lbl, dx, dy]) => {
        const nb = document.createElement('button');
        nb.type = 'button';
        nb.className = 'bb-ap-btn bb-ap-nudge';
        nb.textContent = lbl;
        nb.onclick = () => nudge(dx, dy);
        nudgeWrap.append(nb);
      });
      nudgeWrap.append(posVal);
      grid.append(makeField('Nudge', nudgeWrap));

      drawerBodyEl.append(grid);

      const actRow = document.createElement('div');
      actRow.className = 'bb-ap-actions';

      const flipBtn = makeBtn(sel.flipX ? 'Flip X: ON' : 'Flip X: OFF', () => {
        BBSceneAnims.update(sid, sel.id, { flipX: !sel.flipX });
        renderDrawer();
      }, sel.flipX);

      const layerSupported = !sc || sc.hasLayers !== false;
      const layerBtn = makeBtn(sel.layer === 'behind' ? 'Layer: Behind' : 'Layer: Front', () => {
        BBSceneAnims.update(sid, sel.id, { layer: sel.layer === 'behind' ? 'front' : 'behind' });
        renderDrawer();
      }, sel.layer === 'behind');
      layerBtn.disabled = !layerSupported;

      const pauseBtn = makeBtn(sel.paused ? '▶ Play' : '⏸ Pause', () => {
        BBSceneAnims.update(sid, sel.id, { paused: !sel.paused });
        renderDrawer();
      }, sel.paused);

      const dupBtn = makeBtn('Duplicate', () => {
        BBSceneAnims.duplicate(sid, sel.id);
        renderDrawer();
      });

      const delBtn = makeBtn('Delete', () => {
        BBSceneAnims.remove(sid, sel.id);
        renderDrawer();
      });
      delBtn.classList.add('bb-ap-btn-danger');

      actRow.append(flipBtn, layerBtn, pauseBtn, dupBtn, delBtn);
      const bringBtn = makeBtn('Bring here', () => bringSelectedHere(false));
      bringBtn.title = 'Move the selected placement to the center of the current view';
      const gotoBtn = makeBtn('Go to', () => goToSelected(false));
      gotoBtn.title = 'Pan the view to the selected placement';
      actRow.append(bringBtn, gotoBtn);
      drawerBodyEl.append(actRow);
    } else if (activeTab === 'path') {
      if (!sel) {
        drawerBodyEl.innerHTML = '<div class="bb-ap-note">Select or add an animation instance first.</div>';
        return;
      }
      const p = sel.path && sel.path.enabled ? sel.path : null;
      const toggleRow = document.createElement('div');
      toggleRow.className = 'bb-ap-actions';
      const enBtn = makeBtn(p ? 'Path: ENABLED' : 'Path: OFF (Enable)', () => {
        if (p) {
          BBSceneAnims.update(sid, sel.id, { path: null });
        } else {
          BBSceneAnims.update(sid, sel.id, {
            path: {
              enabled: true,
              endX: Number(Math.min(0.95, sel.x + 0.35).toFixed(4)),
              endY: sel.y,
              duration: 7,
              pingpong: true,
              autoFlip: true
            }
          });
        }
        renderDrawer();
      }, !!p);
      toggleRow.append(enBtn);
      drawerBodyEl.append(toggleRow);

      if (p) {
        const hint = document.createElement('div');
        hint.className = 'bb-ap-note';
        hint.textContent = 'Drag the orange END pin directly on the scene, or fine-tune below:';
        drawerBodyEl.append(hint);

        const grid = document.createElement('div');
        grid.className = 'bb-ap-grid';

        const exIn = document.createElement('input');
        exIn.type = 'range'; exIn.min = '0'; exIn.max = '1'; exIn.step = '0.01'; exIn.value = String(p.endX);
        exIn.oninput = () => BBSceneAnims.update(sid, sel.id, { path: { ...p, endX: Number(exIn.value) } });
        grid.append(makeField('End X', exIn));

        const eyIn = document.createElement('input');
        eyIn.type = 'range'; eyIn.min = '0'; eyIn.max = '1'; eyIn.step = '0.01'; eyIn.value = String(p.endY);
        eyIn.oninput = () => BBSceneAnims.update(sid, sel.id, { path: { ...p, endY: Number(eyIn.value) } });
        grid.append(makeField('End Y', eyIn));

        const durIn = document.createElement('input');
        durIn.type = 'number'; durIn.className = 'bb-ap-input'; durIn.min = '0.5'; durIn.max = '120'; durIn.step = '0.5'; durIn.value = String(p.duration);
        durIn.onchange = () => BBSceneAnims.update(sid, sel.id, { path: { ...p, duration: Number(durIn.value) || 6 } });
        grid.append(makeField('Sec', durIn));

        const opts = document.createElement('div');
        opts.className = 'bb-ap-inline';
        const ppBtn = makeBtn(p.pingpong ? 'Ping-pong: ON' : 'Loop 1-way', () => {
          BBSceneAnims.update(sid, sel.id, { path: { ...p, pingpong: !p.pingpong } });
          renderDrawer();
        }, p.pingpong);
        const afBtn = makeBtn(p.autoFlip ? 'Auto-flip: ON' : 'Auto-flip: OFF', () => {
          BBSceneAnims.update(sid, sel.id, { path: { ...p, autoFlip: !p.autoFlip } });
          renderDrawer();
        }, p.autoFlip);
        opts.append(ppBtn, afBtn);
        grid.append(makeField('Motion', opts));
        drawerBodyEl.append(grid);
      }
    } else if (activeTab === 'seq') {
      renderSequenceTab(sid, sel);
    } else if (activeTab === 'sheet') {
      const top = document.createElement('div');
      top.className = 'bb-ap-sheet-top';

      const prevCanvas = document.createElement('canvas');
      prevCanvas.width = 96;
      prevCanvas.height = 96;
      prevCanvas.className = 'bb-ap-preview';
      top.append(prevCanvas);

      const controls = document.createElement('div');
      controls.className = 'bb-ap-grid';
      controls.style.flex = '1';

      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = 'image/png,image/webp,image/*';
      fileIn.multiple = true;
      fileIn.className = 'bb-ap-input';
      fileIn.onchange = () => {
        const files = Array.from(fileIn.files || []);
        if (!files.length) return;
        sheetState.urls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
        sheetState.files = files;
        sheetState.urls = files.map(f => URL.createObjectURL(f));
        sheetState.isMulti = files.length > 1;
        const base = files[0].name.replace(/\.[^.]+$/, '').replace(/[-_]?\d+$/, '').toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
        if (base) sheetState.name = base;
        renderDrawer();
      };
      controls.append(makeField('Files', fileIn));

      const nameIn = document.createElement('input');
      nameIn.type = 'text';
      nameIn.className = 'bb-ap-input';
      nameIn.value = sheetState.name;
      nameIn.oninput = () => { sheetState.name = nameIn.value; snippetEl.value = buildRegistrySnippet(); };
      controls.append(makeField('Name', nameIn));

      const colsIn = document.createElement('input');
      colsIn.type = 'number'; colsIn.min = '1'; colsIn.max = '32'; colsIn.className = 'bb-ap-input';
      colsIn.value = String(sheetState.cols);
      colsIn.disabled = sheetState.isMulti;
      colsIn.oninput = () => { sheetState.cols = Number(colsIn.value) || 1; snippetEl.value = buildRegistrySnippet(); startPreviewLoop(prevCanvas); };

      const rowsIn = document.createElement('input');
      rowsIn.type = 'number'; rowsIn.min = '1'; rowsIn.max = '32'; rowsIn.className = 'bb-ap-input';
      rowsIn.value = String(sheetState.rows);
      rowsIn.disabled = sheetState.isMulti;
      rowsIn.oninput = () => { sheetState.rows = Number(rowsIn.value) || 1; snippetEl.value = buildRegistrySnippet(); startPreviewLoop(prevCanvas); };

      const crWrap = document.createElement('div');
      crWrap.className = 'bb-ap-inline';
      crWrap.append(colsIn, document.createTextNode('×'), rowsIn);
      controls.append(makeField('Cols×Rows', crWrap));

      const fpsIn = document.createElement('input');
      fpsIn.type = 'number'; fpsIn.min = '1'; fpsIn.max = '60'; fpsIn.className = 'bb-ap-input';
      fpsIn.value = String(sheetState.fps);
      fpsIn.oninput = () => { sheetState.fps = Number(fpsIn.value) || 8; snippetEl.value = buildRegistrySnippet(); startPreviewLoop(prevCanvas); };

      const modeSel = document.createElement('select');
      modeSel.className = 'bb-ap-input';
      ['loop', 'once-hold', 'pingpong'].forEach(m => {
        const o = document.createElement('option');
        o.value = o.textContent = m;
        if (m === sheetState.mode) o.selected = true;
        modeSel.append(o);
      });
      modeSel.onchange = () => { sheetState.mode = modeSel.value; snippetEl.value = buildRegistrySnippet(); startPreviewLoop(prevCanvas); };

      const fmWrap = document.createElement('div');
      fmWrap.className = 'bb-ap-inline';
      fmWrap.append(fpsIn, modeSel);
      controls.append(makeField('FPS/Mode', fmWrap));

      top.append(controls);
      drawerBodyEl.append(top);

      const snippetEl = document.createElement('textarea');
      snippetEl.className = 'bb-ap-code';
      snippetEl.rows = 4;
      snippetEl.readOnly = true;
      snippetEl.value = buildRegistrySnippet();
      drawerBodyEl.append(snippetEl);

      const actRow = document.createElement('div');
      actRow.className = 'bb-ap-actions';
      const regBtn = makeBtn('Register & Place on Scene', () => {
        if (!sheetState.urls.length) { bbDialog.alert('Pick a sprite sheet or frame files first.'); return; }
        const cleanName = (sheetState.name || 'custom-anim').trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-') || 'custom-anim';
        registerTempPreview(cleanName);
        BBSceneAnims.add(sid, { anim: cleanName, x: 0.5, y: 0.5, scale: 1 });
        activeTab = 'edit';
        renderDrawer();
      });
      regBtn.classList.add('bb-ap-btn-gold');

      const copySnip = makeBtn('Copy Registry Code', () => copyText(snippetEl.value, 'Registry snippet copied!'));
      actRow.append(regBtn, copySnip);
      drawerBodyEl.append(actRow);

      if (sheetState.urls.length) startPreviewLoop(prevCanvas);
    } else if (activeTab === 'export') {
      const code = BBSceneAnims.exportModule();
      const actRow = document.createElement('div');
      actRow.className = 'bb-ap-actions';

      const copyBtn = makeBtn('Copy scene-anims.js', () => copyText(code, 'Copied js/data/scene-anims.js!'));
      copyBtn.classList.add('bb-ap-btn-gold');

      const dlBtn = makeBtn('Download scene-anims.js', () => {
        const blob = new Blob([code], { type: 'application/javascript' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'scene-anims.js';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });

      const resetConfirm = document.createElement('div');
      resetConfirm.className = 'bb-ap-actions';
      resetConfirm.dataset.apResetConfirm = '1';

      function askReset(message, apply) {
        resetConfirm.innerHTML = '';
        const note = document.createElement('div');
        note.className = 'bb-ap-note';
        note.textContent = message;
        const yes = makeBtn('Confirm reset', () => {
          apply();
          pointers.clear();
          dragMode = null;
          pinchState = null;
          placeMode = false;
          seqStepIdx = 0;
          BBSceneAnims.setSelectedStep(-1);
          updateTopButtons();
          renderDrawer();
        });
        yes.classList.add('bb-ap-btn-danger');
        const cancel = makeBtn('Cancel', () => { resetConfirm.innerHTML = ''; });
        resetConfirm.append(note, yes, cancel);
        resetConfirm.scrollIntoView?.({ block: 'nearest' });
      }

      // Inline confirmation also works in mobile in-app browsers that block native dialogs.
      const resetSceneBtn = makeBtn('Reset Scene', () => {
        askReset('Reset animations in "' + sid + '" back to shipped defaults?', () => BBSceneAnims.resetScene(sid));
      });

      const resetAllBtn = makeBtn('Reset All', () => {
        askReset('Clear ALL dev animation edits and revert to js/data/scene-anims.js?', () => BBSceneAnims.resetAll());
      });
      resetAllBtn.classList.add('bb-ap-btn-danger');

      actRow.append(copyBtn, dlBtn, resetSceneBtn, resetAllBtn);
      drawerBodyEl.append(actRow, resetConfirm);

      const ta = document.createElement('textarea');
      ta.className = 'bb-ap-code';
      ta.rows = 5;
      ta.value = code;
      drawerBodyEl.append(ta);

      const impRow = document.createElement('div');
      impRow.className = 'bb-ap-actions';
      const impBtn = makeBtn('Import from Box Above', () => {
        try {
          const res = BBSceneAnims.importData(ta.value);
          bbDialog.alert('Imported ' + res.instances + ' animations across ' + res.scenes + ' scene(s).');
          activeTab = 'edit';
          renderDrawer();
        } catch (e) {
          bbDialog.alert('Import error: ' + e.message);
        }
      });
      impRow.append(impBtn);
      drawerBodyEl.append(impRow);
    }
  }

  function copyText(txt, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => void bbDialog.alert(okMsg)).catch(() => bbDialog.prompt('Copy this:', txt));
    } else {
      bbDialog.prompt('Copy this:', txt);
    }
  }

  function makeField(label, inputEl) {
    const wrap = document.createElement('label');
    wrap.className = 'bb-ap-field';
    const sp = document.createElement('span');
    sp.textContent = label;
    wrap.append(sp, inputEl);
    return wrap;
  }

  function makeBtn(label, fn, active = false) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bb-ap-btn' + (active ? ' is-active' : '');
    b.textContent = label;
    b.onclick = fn;
    return b;
  }

  function open() {
    if (typeof developerMode === 'undefined' || !developerMode) return;
    if (openState) return;
    if (typeof BBSceneAnims === 'undefined') {
      bbDialog.alert('BBSceneAnims runtime not loaded.');
      return;
    }
    openState = true;
    placeMode = false;
    collapsed = false;
    activeSceneId = '';

    BBSceneAnims.resetView();
    arrowEl = document.createElement('div');
    arrowEl.id = 'bb-anim-placer-arrow';
    arrowEl.textContent = '➤';
    arrowEl.title = 'Selected animation is off-screen';
    arrowEl.onclick = () => goToSelected(activeTab === 'seq');
    document.body.append(arrowEl);

    overlayEl = document.createElement('div');
    overlayEl.id = 'bb-anim-placer-overlay';
    overlayEl.addEventListener('pointerdown', handlePointerDown);
    overlayEl.addEventListener('pointermove', handlePointerMove);
    overlayEl.addEventListener('pointerup', handlePointerUp);
    overlayEl.addEventListener('pointercancel', handlePointerUp);
    overlayEl.addEventListener('wheel', handleWheel, { passive: false });
    document.body.append(overlayEl);

    rootEl = document.createElement('div');
    rootEl.id = 'bb-anim-placer-ui';

    const topBar = document.createElement('div');
    topBar.className = 'bb-ap-topbar';

    sceneBadgeEl = document.createElement('span');
    sceneBadgeEl.className = 'bb-ap-badge';
    sceneBadgeEl.textContent = 'Animation Placer';

    const jumpSel = document.createElement('select');
    jumpSel.className = 'bb-ap-jump';
    jumpSel.setAttribute('aria-label', 'Jump to scene');
    SCENE_JUMPS.forEach((s, idx) => {
      const o = document.createElement('option');
      o.value = String(idx);
      o.textContent = s.label;
      jumpSel.append(o);
    });
    jumpSel.onchange = () => {
      const entry = SCENE_JUMPS[Number(jumpSel.value)];
      jumpSel.value = '0';
      if (entry && entry.fn) entry.fn();
    };

    placeBtnEl = makeBtn('+ Tap Place', () => {
      placeMode = !placeMode;
      updateTopButtons();
    });

    globalPauseBtnEl = makeBtn('⏸ Pause', () => {
      BBSceneAnims.setGlobalPaused(!BBSceneAnims.isGlobalPaused());
      updateTopButtons();
    });

    const recenterBtn = makeBtn('Recenter on player', () => { BBSceneAnims.resetView(); });
    recenterBtn.setAttribute('aria-label', 'Recenter on player');
    const dockBtn = makeBtn('Dock top', () => {
      dockTop = !dockTop;
      dockBtn.textContent = dockTop ? 'Dock bottom' : 'Dock top';
      applyDock();
    });

    collapseBtnEl = makeBtn('▾ Hide', () => {
      collapsed = !collapsed;
      updateTopButtons();
    });

    const closeBtn = makeBtn('✕', close);
    closeBtn.classList.add('bb-ap-btn-danger');
    closeBtn.setAttribute('aria-label', 'Close Animation Placer');

    topBar.append(sceneBadgeEl, jumpSel, placeBtnEl, globalPauseBtnEl, recenterBtn, dockBtn, collapseBtnEl, closeBtn);
    rootEl.append(topBar);

    drawerEl = document.createElement('div');
    drawerEl.className = 'bb-ap-drawer';

    const tabs = document.createElement('div');
    tabs.className = 'bb-ap-tabs';
    [['edit', 'Edit'], ['path', 'Path'], ['seq', 'Sequence'], ['sheet', 'Load Sheet'], ['export', 'Export / Import']].forEach(([key, label]) => {
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.dataset.apTab = key;
      tb.className = 'bb-ap-tab';
      tb.textContent = label;
      tb.onclick = () => { activeTab = key; collapsed = false; updateTopButtons(); renderDrawer(); };
      tabs.append(tb);
    });

    drawerBodyEl = document.createElement('div');
    drawerBodyEl.className = 'bb-ap-body';

    drawerEl.append(tabs, drawerBodyEl);
    rootEl.append(drawerEl);
    applyDock();
    document.body.append(rootEl);

    updateTopButtons();
    syncActiveScene();
    positionOverlay();
    renderDrawer();

    pollTimer = window.setInterval(() => {
      syncActiveScene();
      positionOverlay();
      updateSeqStatus();
      updateArrow();
    }, 180);
  }

  function applyDock() {
    if (!drawerEl) return;
    drawerEl.classList.toggle('is-dock-top', dockTop);
  }

  function close() {
    if (!openState) return;
    openState = false;
    BBSceneAnims.resetView();
    arrowEl?.remove();
    arrowEl = null;
    stopPreview();
    if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }
    pointers.clear();
    dragMode = null;
    pinchState = null;
    overlayEl?.remove();
    rootEl?.remove();
    overlayEl = null;
    rootEl = null;
    drawerEl = null;
    drawerBodyEl = null;
  }

  return {
    open,
    close,
    isOpen() { return openState; }
  };
})();
