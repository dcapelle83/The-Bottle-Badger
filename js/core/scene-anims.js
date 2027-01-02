// Per-scene animation runtime & coordinate mapper for The Bottle Badger (window.BBSceneAnims).
// Loads shipped placements from window.BB_SCENE_ANIMS (js/data/scene-anims.js) and merges
// developer-mode edits persisted in localStorage under 'bb-scene-anims-dev-v1'.
window.BBSceneAnims = (function () {
  const DEV_STORAGE_KEY = 'bb-scene-anims-dev-v1';
  const DUCK_MIGRATION_KEY = 'bb-scene-anims-overworld-ducks-once-v1';
  let devOverrides = null;
  const runtimeMap = new Map(); // key: sceneId + ':' + itemId -> { inst, sig, pathT }
  let activeScene = null; // { id, label, w, h, canvas, matrix, hasLayers, ts }
  let lastFrameScene = '';
  let lastFrameTs = -1;
  let globalPaused = false;
  let selectedId = null;

  function loadDevOverrides() {
    if (window.bbResettingAnims) {
      if (devOverrides === null) devOverrides = {};
      return devOverrides;
    }
    if (devOverrides !== null) return devOverrides;
    try {
      const raw = localStorage.getItem(DEV_STORAGE_KEY);
      devOverrides = raw ? JSON.parse(raw) : {};
      if (!devOverrides || typeof devOverrides !== 'object' || Array.isArray(devOverrides)) devOverrides = {};
    } catch (e) {
      devOverrides = {};
    }
    migrateOverworldDucks(devOverrides);
    return devOverrides;
  }

  // Correct saved edits on every load, regardless of the old migration flag.
  // The three shipped ducks loop only after an explicit change to Repeat.
  const FIXED_DUCK_IDS = ['anim-myde51yi-02h', 'anim-myde97pn-au4', 'anim-mydeb918-6wm'];
  function correctOverworldDucks(ov) {
    if (!ov || !Array.isArray(ov.overworld)) return false;
    const shipped = getShipped('overworld');
    let changed = false;
    const hadOldDefault = ov.overworld.some(i => i && i.id === 'ow-duck-lake-sequence');
    let list = ov.overworld.filter(i => {
      if (!i || typeof i !== 'object' || i.id === 'anim-mydegd0w-zep' || i.id === 'ow-duck-lake-sequence') {
        changed = true;
        return false;
      }
      return true;
    });
    if (hadOldDefault) {
      const present = new Set(list.map(i => i.id));
      list = shipped.filter(i => FIXED_DUCK_IDS.includes(i.id) && !present.has(i.id)).map(cloneItem).concat(list);
    }
    list = list.map(i => {
      let fixed = FIXED_DUCK_IDS.includes(i.id);
      if (!fixed && i.sequence && Array.isArray(i.sequence.steps)) {
        // Also recognize the same original duck path saved under another id.
        fixed = shipped.some(base => i.anim === base.anim && Number(i.x) === base.x && Number(i.y) === base.y &&
          i.sequence.steps.length === base.sequence.steps.length &&
          base.sequence.steps.every((st, k) => {
            const step = i.sequence.steps[k];
            return step && step.anim === st.anim && Number(step.x) === st.x && Number(step.y) === st.y;
          }));
      }
      if (fixed && i.sequence) {
        let next = i.sequence;
        if (next.repeatChoice !== true && next.loop !== false) next = { ...next, loop: false };
        // Saved edits from before schedules get the shipped ducks' daytime schedule.
        if (next.schedule === undefined) next = { ...next, schedule: 'daytime', loop: false };
        if (next.arriveBefore === undefined || next.leaveAfter === undefined) {
          next = {
            ...next,
            arriveBefore: next.arriveBefore === undefined ? 540 : next.arriveBefore,
            leaveAfter: next.leaveAfter === undefined ? 1020 : next.leaveAfter
          };
        }
        if (next !== i.sequence) {
          changed = true;
          return { ...i, sequence: next };
        }
      }
      return i;
    });
    if (changed) {
      if (JSON.stringify(list.map(cloneItem)) === JSON.stringify(shipped.map(cloneItem))) delete ov.overworld;
      else ov.overworld = list;
    }
    return changed;
  }

  function migrateOverworldDucks(ov) {
    try {
      if (window.bbResettingAnims) return;
      if (correctOverworldDucks(ov)) localStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(ov));
      localStorage.setItem(DUCK_MIGRATION_KEY, '1');
    } catch (e) { /* corrected in-memory data is still used */ }
  }

  window.addEventListener('storage', e => {
    if (e.key === DEV_STORAGE_KEY || e.key === null) {
      devOverrides = null;
      runtimeMap.clear();
    }
  });

  function saveDevOverrides() {
    if (window.bbResettingAnims) return;
    try {
      correctOverworldDucks(loadDevOverrides());
      localStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(loadDevOverrides()));
    } catch (e) { /* ignore quota errors */ }
  }

  function cloneItem(it) {
    const out = {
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
      sequence: cloneSequence(it.sequence),
      path: it.path && it.path.enabled ? {
        enabled: true,
        endX: clamp01(Number(it.path.endX)),
        endY: clamp01(Number(it.path.endY)),
        duration: clamp(Number(it.path.duration) || 6, 0.5, 120),
        pingpong: it.path.pingpong !== false,
        autoFlip: it.path.autoFlip !== false
      } : null
    };
    if (out.sequence) {
      out.x = clampRange(Number(it.x), -0.5, 1.5, 0.5);
      out.y = clampRange(Number(it.y), -0.5, 1.5, 0.5);
    }
    return out;
  }

  function clamp(v, lo, hi) {
    if (!Number.isFinite(v)) return lo;
    return Math.max(lo, Math.min(hi, v));
  }

  function clampRange(v, lo, hi, dflt) {
    if (!Number.isFinite(v)) return dflt;
    return Math.max(lo, Math.min(hi, v));
  }

  function cloneSequence(seq) {
    if (!seq || !seq.enabled || !Array.isArray(seq.steps)) return null;
    const num = (v, d) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Number(v));
    let dMin = clamp(num(seq.delayMin, 0), 0, 600);
    let dMax = clamp(num(seq.delayMax, dMin), 0, 600);
    if (dMax < dMin) { const t = dMin; dMin = dMax; dMax = t; }
    return {
      enabled: true,
      schedule: seq.schedule === 'daytime' ? 'daytime' : 'always',
      arriveBefore: clamp(num(seq.arriveBefore, 540), 0, 1439),
      leaveAfter: clamp(num(seq.leaveAfter, 1020), 0, 1439),
      loop: seq.loop !== false,
      ...(seq.repeatChoice === true ? { repeatChoice: true } : {}),
      delayMin: dMin,
      delayMax: dMax,
      steps: seq.steps.map(s => ({
        anim: String(s.anim || 'duck-fly'),
        x: clampRange(num(s.x, 0.5), -0.5, 1.5, 0.5),
        y: clampRange(num(s.y, 0.5), -0.5, 1.5, 0.5),
        duration: clamp(num(s.duration, 3), 0, 600),
        hold: clamp(num(s.hold, 0), 0, 600),
        flip: ['auto', 'left', 'right', 'none'].includes(s.flip) ? s.flip : 'auto',
        scale: s.scale === null || s.scale === undefined || s.scale === '' ? null : clamp(Number(s.scale) || 1, 0.15, 6)
      }))
    };
  }

  function hasSeq(item) {
    return !!(item && item.sequence && item.sequence.enabled && item.sequence.steps.length);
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
      rec = { inst: BBAnim.create(item.anim, opts), sig, sceneId, pathT: rec ? rec.pathT : 0 };
      runtimeMap.set(key, rec);
    }
    return rec;
  }

  // ---- Sequences -------------------------------------------------------
  // A sequence is an ordered list of steps. Step i moves from the previous
  // point (the placement x,y for step 0, otherwise step i-1's target) to its
  // own target over "duration" seconds, then waits "hold" seconds there.
  let selectedStep = -1; // -1 = start pin, otherwise step index (placer only)

  function seqSig(item) {
    if (!hasSeq(item)) return '';
    // Changing repetition or the wait between loops must not restart a landed duck.
    const { loop, delayMin, delayMax, repeatChoice, arriveBefore, leaveAfter, ...motion } = item.sequence;
    return JSON.stringify(motion) + '|' + item.x + '|' + item.y + '|' + item.anim;
  }

  function randDelay(seq) {
    return seq.delayMin + Math.random() * Math.max(0, seq.delayMax - seq.delayMin);
  }

  function enterStep(rec, item, i) {
    const step = item.sequence.steps[i];
    rec.seq.step = i;
    rec.seq.t = 0;
    rec.seq.phase = 'step';
    if (step && typeof BBAnim !== 'undefined' && BBAnim.get(step.anim)) {
      try { rec.inst.play(step.anim, item.fps ? { fps: item.fps } : {}); } catch (e) {}
    }
  }

  function ensureSeq(rec, item) {
    const sig = seqSig(item);
    if (!rec.seq || rec.seq.sig !== sig) {
      rec.seq = { sig, step: 0, t: 0, phase: 'step', delay: 0, flip: !!item.flipX, loop: !!item.sequence.loop,
        visited: !!(rec.seq && rec.seq.visited) };
      enterStep(rec, item, 0);
    }
    const s = rec.seq;
    if (item.sequence.schedule === 'daytime' && !s.daytime) {
      s.daytime = true;
      snapDaytime(rec, item);
    }
    const looping = item.sequence.schedule !== 'daytime' && !!item.sequence.loop;
    if (item.sequence.schedule === 'daytime') s.loop = false;
    if (s.loop !== looping) {
      s.loop = looping;
      if (!looping && s.phase === 'delay') {
        const n = item.sequence.steps.length;
        enterStep(rec, item, n - 1);
        s.phase = 'done';
      } else if (looping && s.phase === 'done') {
        s.flip = !!item.flipX;
        enterStep(rec, item, 0);
      }
    }
    return s;
  }

  function finishSequence(rec, item) {
    const s = rec.seq;
    const n = item.sequence.steps.length;
    if (s.step !== n - 1) enterStep(rec, item, n - 1);
    s.phase = 'done';
    s.t = 0;
  }

  // Same boundaries as night() in js/ui/hud.js: 6:00 AM to 8:00 PM.
  const DAWN = 360;
  const DUSK = 1200;
  let dailySchedule = Object.create(null);
  let pendingHomeArrivals = new Map();

  function arriveBefore(item) {
    const v = Number(item.sequence.arriveBefore);
    return item.sequence.arriveBefore !== undefined && item.sequence.arriveBefore !== null && Number.isFinite(v) ? v : 540;
  }
  function leaveAfter(item) {
    const v = Number(item.sequence.leaveAfter);
    return item.sequence.leaveAfter !== undefined && item.sequence.leaveAfter !== null && Number.isFinite(v) ? v : 1020;
  }

  function scheduleTime() {
    const c = typeof clock !== 'undefined' && Number.isFinite(Number(clock)) ? Number(clock) : 720;
    const d = typeof day !== 'undefined' && Number.isFinite(Number(day)) ? Number(day) : 0;
    return {
      clock: c,
      day: d,
      absolute: d * 1440 + c,
      dark: typeof night === 'function' ? night() : (c < DAWN || c >= DUSK)
    };
  }

  function dailyKey(rec, item) {
    return (rec.sceneId || 'overworld') + ':' + item.id;
  }

  function peekDaily(key) {
    const d = scheduleTime().day;
    const st = dailySchedule[key];
    return st && st.day === d ? st : { day: d, morning: false, departed: false };
  }

  function markDaily(key, field) {
    const st = { ...peekDaily(key) };
    st[field] = true;
    dailySchedule[key] = st;
  }

  function persistDaily() {
    if (typeof save === 'function') save();
  }

  function saveScheduleState() {
    return JSON.parse(JSON.stringify(dailySchedule));
  }

  function restoreScheduleState(raw) {
    dailySchedule = Object.create(null);
    pendingHomeArrivals.clear();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
    for (const [key, st] of Object.entries(raw)) {
      if (st && typeof st === 'object' && Number.isFinite(st.day)) {
        dailySchedule[key] = { day: st.day, morning: !!st.morning, departed: !!st.departed };
      }
    }
  }

  // Called by the Leave button when the player exits the home scene to the map.
  function leftHome() {
    const now = scheduleTime();
    let changed = false;
    pendingHomeArrivals.clear();
    for (const item of getSceneList('overworld')) {
      if (!hasSeq(item) || item.sequence.schedule !== 'daytime') continue;
      const key = 'overworld:' + item.id;
      const st = peekDaily(key);
      if (st.morning) continue;
      // Leaving home before dawn must not consume that morning's arrival.
      if (now.clock < DAWN) continue;
      markDaily(key, 'morning');
      changed = true;
      if (!now.dark && now.clock >= DAWN && now.clock < arriveBefore(item) && !st.departed) {
        pendingHomeArrivals.set(item.id, now.day);
      }
    }
    if (changed) persistDaily();
  }

  function isDuckItem(item) {
    if (!item) return false;
    return String(item.anim || '').startsWith('duck-') ||
      !!(item.sequence && Array.isArray(item.sequence.steps) && item.sequence.steps.some(st => st && String(st.anim || '').startsWith('duck-')));
  }

  function beforeMorningArrival(item, st) {
    const now = scheduleTime();
    return now.clock >= DAWN && now.clock < arriveBefore(item) && !st.morning;
  }

  function snapDaytime(rec, item) {
    const s = rec.seq;
    const now = scheduleTime();
    s.lastTime = now.absolute;
    s.lastDark = now.dark;
    s.flip = !!item.flipX;
    const st = peekDaily(dailyKey(rec, item));
    if (now.dark || now.clock < DAWN || now.clock >= DUSK ||
        (!s.preview && (st.departed || now.clock >= leaveAfter(item) || beforeMorningArrival(item, st)))) {
      s.phase = 'hidden';
      s.step = 0;
      s.t = 0;
      return;
    }
    const steps = item.sequence.steps;
    for (let i = 0; i < steps.length; i++) {
      const prev = i === 0 ? item : steps[i - 1];
      const dx = steps[i].x - prev.x;
      if (steps[i].flip === 'auto' && Math.abs(dx) > 0.0005) s.flip = dx < 0;
    }
    enterStep(rec, item, steps.length - 1);
    s.phase = 'done';
    s.t = 0;
    rec.inst.update(1000);
  }

  function startDeparture(rec, item, fromLanding) {
    const s = rec.seq;
    const steps = item.sequence.steps;
    const points = [{ x: item.x, y: item.y }, ...steps.map(st => ({ x: st.x, y: st.y }))];
    const segments = [];
    let index = steps.length;
    if (!fromLanding && s.phase !== 'done') {
      const pos = computeSeqPosition(item, rec);
      const i = Math.min(s.step, steps.length - 1);
      if (s.phase === 'hold') index = i + 1;
      else {
        index = i;
        segments.push({
          from: { x: pos.nx, y: pos.ny }, to: points[i],
          duration: steps[i].duration > 0 ? steps[i].duration * clamp(s.t / steps[i].duration, 0, 1) : 0,
          step: steps[i]
        });
      }
    } else {
      computeSeqPosition(item, rec);
    }
    for (let i = index - 1; i >= 0; i--) {
      segments.push({ from: points[i + 1], to: points[i], duration: steps[i].duration, step: steps[i] });
    }
    s.depart = segments.filter(seg => seg.duration > 0 &&
      (Math.abs(seg.from.x - seg.to.x) > 0.000001 || Math.abs(seg.from.y - seg.to.y) > 0.000001));
    s.departIndex = 0;
    s.departT = 0;
    s.phase = s.depart.length ? 'depart' : 'hidden';
    const duck = String(item.anim).startsWith('duck-') || steps.some(st => String(st.anim).startsWith('duck-'));
    const name = duck && typeof BBAnim !== 'undefined' && BBAnim.get('duck-fly') ? 'duck-fly' : steps[0].anim;
    if (typeof BBAnim !== 'undefined' && BBAnim.get(name)) {
      try { rec.inst.play(name, item.fps ? { fps: item.fps } : {}); } catch (e) {}
    }
  }

  function advanceDeparture(rec, dt) {
    const s = rec.seq;
    s.departT += Math.max(0, Number(dt) || 0);
    while (s.departIndex < s.depart.length) {
      const seg = s.depart[s.departIndex];
      if (s.departT < seg.duration) return;
      s.departT -= seg.duration;
      s.departIndex++;
    }
    s.phase = 'hidden';
    s.departT = 0;
  }

  function enterDaytime(rec, item) {
    const s = ensureSeq(rec, item);
    const now = scheduleTime();
    const key = dailyKey(rec, item);
    const st = peekDaily(key);
    let changed = false;
    s.preview = false;
    snapDaytime(rec, item);
    const pending = rec.sceneId === 'overworld' && pendingHomeArrivals.has(item.id);
    if (pending) {
      const pendingDay = pendingHomeArrivals.get(item.id);
      pendingHomeArrivals.delete(item.id);
      if (pendingDay === now.day && !now.dark && !st.departed && now.clock >= DAWN && now.clock < arriveBefore(item)) {
        s.flip = !!item.flipX;
        enterStep(rec, item, 0);
        return false;
      }
    }
    if (!now.dark && !st.departed && now.clock >= leaveAfter(item)) {
      startDeparture(rec, item, true);
      markDaily(key, 'departed');
      changed = true;
    }
    return changed;
  }

  function syncDaytime(rec, item) {
    if (!hasSeq(item) || item.sequence.schedule !== 'daytime') return false;
    const s = ensureSeq(rec, item);
    const now = scheduleTime();
    const delta = now.absolute - s.lastTime;
    const previousDay = s.scheduleDay;
    s.lastTime = now.absolute;
    s.lastDark = now.dark;
    s.scheduleDay = now.day;
    if (delta === 0) return false;
    const key = dailyKey(rec, item);
    // Sleeping and cheats jump by several minutes at once.
    if (delta < -0.001 || delta > 5) {
      s.preview = false;
      snapDaytime(rec, item);
      return false;
    }
    if (previousDay !== undefined && previousDay !== now.day) {
      s.preview = false;
      snapDaytime(rec, item);
      return false;
    }
    if (now.dark || now.clock < DAWN || now.clock >= DUSK) {
      s.preview = false;
      if (s.phase !== 'hidden') snapDaytime(rec, item);
      if (!peekDaily(key).departed && now.clock >= leaveAfter(item)) {
        markDaily(key, 'departed');
        return true;
      }
      return false;
    }
    if (s.preview) return false;
    const st = peekDaily(key);
    if (now.clock >= leaveAfter(item)) {
      if (s.phase === 'depart') return false;
      if (!st.departed && s.phase !== 'hidden') {
        startDeparture(rec, item, false);
        markDaily(key, 'departed');
        return true;
      }
      s.phase = 'hidden';
      if (!st.departed) {
        markDaily(key, 'departed');
        return true;
      }
      return false;
    }
    if (st.departed) {
      s.phase = 'hidden';
      return false;
    }
    if (s.phase === 'hidden') {
      if (now.clock >= arriveBefore(item)) {
        // If the player stayed outside through the morning, arrive at the end of the morning window.
        markDaily(key, 'morning');
        s.flip = !!item.flipX;
        enterStep(rec, item, 0);
        return true;
      }
      if (st.morning) snapDaytime(rec, item);
    }
    return false;
  }

  function previewDaytime(sceneId, kind, selectedIdForPreview) {
    if (!isDevActive() || (kind !== 'dawn' && kind !== 'dusk') || typeof clock === 'undefined') return false;
    const daytime = () => getSceneList(sceneId).filter(i => hasSeq(i) && i.sequence.schedule === 'daytime');
    if (!daytime().length) return false;
    globalPaused = false;
    for (const item of daytime()) {
      if (item.paused) update(sceneId, item.id, { paused: false });
    }
    const items = daytime();
    const chosen = items.find(i => i.id === selectedIdForPreview) || items[0];
    if (kind === 'dawn') {
      const limit = Math.min(DUSK, arriveBefore(chosen));
      clock = limit > 420 ? 420 : Math.max(DAWN, limit - 1);
      if (clock >= limit) clock = DAWN;
    } else {
      clock = Math.min(DUSK - 1, Math.max(DAWN, leaveAfter(chosen)));
    }
    const now = scheduleTime();
    for (const item of items) {
      const rec = getRuntime(sceneId, item);
      if (!rec) continue;
      const s = ensureSeq(rec, item);
      s.lastTime = now.absolute;
      s.lastDark = now.dark;
      s.scheduleDay = now.day;
      s.visited = true;
      s.preview = true;
      if (kind === 'dawn') {
        s.flip = !!item.flipX;
        enterStep(rec, item, 0);
      } else {
        startDeparture(rec, item, true);
      }
    }
    return true;
  }

  function advanceSeq(rec, item, dt) {
    const seq = item.sequence;
    const s = ensureSeq(rec, item);
    if (seq.schedule === 'daytime') {
      if (s.phase === 'depart') { advanceDeparture(rec, dt); return; }
      if (s.phase === 'hidden') return;
    }
    if (s.phase === 'done') return;
    if (s.phase === 'delay') {
      s.t += dt;
      if (s.t >= s.delay) { s.flip = !!item.flipX; enterStep(rec, item, 0); }
      return;
    }
    s.t += dt;
    let guard = 0;
    while (guard++ < 64) {
      const step = seq.steps[s.step];
      if (!step) { finishSequence(rec, item); return; }
      const len = s.phase === 'step' ? step.duration : step.hold;
      if (s.t < len) return;
      s.t -= len;
      if (s.phase === 'step' && step.hold > 0) { s.phase = 'hold'; continue; }
      if (s.step + 1 < seq.steps.length) { enterStep(rec, item, s.step + 1); continue; }
      if (seq.loop && seq.schedule !== 'daytime') {
        s.phase = 'delay';
        s.delay = randDelay(seq);
        s.t = 0;
        if (s.delay <= 0) { s.flip = !!item.flipX; enterStep(rec, item, 0); }
        return;
      }
      finishSequence(rec, item);
      return;
    }
  }

  function computeSeqPosition(item, rec) {
    const seq = item.sequence;
    const s = ensureSeq(rec, item);
    const n = seq.steps.length;
    if (s.phase === 'hidden') {
      return { nx: item.x, ny: item.y, flip: !!item.flipX, scale: item.scale || 1, hidden: true, step: 0, phase: 'hidden', anim: item.anim };
    }
    if (s.phase === 'depart') {
      const seg = s.depart[s.departIndex];
      const u = clamp(s.departT / seg.duration, 0, 1);
      const dx = seg.to.x - seg.from.x;
      if (seg.step.flip === 'left') s.flip = false;
      else if (seg.step.flip === 'right') s.flip = true;
      else if (seg.step.flip === 'none') s.flip = !!item.flipX;
      else if (Math.abs(dx) > 0.0005) s.flip = dx < 0;
      return {
        nx: seg.from.x + (seg.to.x - seg.from.x) * u,
        ny: seg.from.y + (seg.to.y - seg.from.y) * u,
        flip: s.flip,
        scale: seg.step.scale !== null && seg.step.scale !== undefined ? seg.step.scale : (item.scale || 1),
        hidden: false, step: s.step, phase: 'depart', anim: rec.inst.name
      };
    }
    const i = s.phase === 'done' ? n - 1 : Math.min(s.step, n - 1);
    const step = seq.steps[i];
    const prev = i === 0 ? { x: item.x, y: item.y } : { x: seq.steps[i - 1].x, y: seq.steps[i - 1].y };
    let u = 1;
    if (s.phase === 'step' && step.duration > 0) u = clamp(s.t / step.duration, 0, 1);
    const nx = prev.x + (step.x - prev.x) * u;
    const ny = prev.y + (step.y - prev.y) * u;
    let flip = !!item.flipX;
    if (step.flip === 'left') flip = true;
    else if (step.flip === 'right') flip = false;
    else if (step.flip === 'none') flip = !!item.flipX;
    else {
      const dx = step.x - prev.x;
      if (Math.abs(dx) > 0.0005) s.flip = dx < 0;
      flip = s.flip;
    }
    const scale = step.scale !== null && step.scale !== undefined ? step.scale : (item.scale || 1);
    return { nx, ny, flip, scale, hidden: s.phase === 'delay', step: i, phase: s.phase, anim: step.anim };
  }

  function restartSequence(sceneId, id) {
    const item = getSceneList(sceneId).find(i => i.id === id);
    if (!hasSeq(item)) return false;
    const rec = runtimeMap.get(sceneId + ':' + id);
    if (!rec) return false;
    rec.seq = null;
    ensureSeq(rec, item);
    if (isDevActive() && item.sequence.schedule === 'daytime') {
      // Editor playback previews one arrival without changing the game clock.
      rec.seq.flip = !!item.flipX;
      rec.seq.visited = true;
      rec.seq.preview = true;
      enterStep(rec, item, 0);
    }
    return true;
  }

  function getSequenceState(sceneId, id) {
    const item = getSceneList(sceneId).find(i => i.id === id);
    if (!hasSeq(item)) return null;
    const rec = runtimeMap.get(sceneId + ':' + id);
    if (!rec || !rec.seq) return { step: 0, phase: 'step', total: item.sequence.steps.length };
    return { step: rec.seq.step, phase: rec.seq.phase, total: item.sequence.steps.length, delay: rec.seq.delay };
  }

  function computePosition(item, rec, w, h) {
    let nx = item.x;
    let ny = item.y;
    let flip = !!item.flipX;
    if (hasSeq(item) && rec) {
      const sp = computeSeqPosition(item, rec);
      return { x: sp.nx * w, y: sp.ny * h, nx: sp.nx, ny: sp.ny, flip: sp.flip, scale: sp.scale, hidden: sp.hidden };
    }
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
      const parts = (style.objectPosition || '50% 50%').split(' ');
      const pct = v => v && v.endsWith('%') ? parseFloat(v) / 100 : .5;
      return { left: r.left + (r.width - rw) * pct(parts[0]), top: r.top + (r.height - rh) * pct(parts[1]), width: rw, height: rh };
    }
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }

  function clientToNorm(clientX, clientY, unclamped) {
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
    const cl = unclamped ? (v => clampRange(v, -0.5, 1.5, 0.5)) : clamp01;
    return {
      x: cl(sx / activeScene.w),
      y: cl(sy / activeScene.h),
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
    // Sequence pins of the selected item (start pin + numbered step targets)
    if (selectedId) {
      const sel = list.find(i => i.id === selectedId);
      if (hasSeq(sel)) {
        const pins = [{ x: sel.x, y: sel.y, step: -1 }, ...sel.sequence.steps.map((s, k) => ({ x: s.x, y: s.y, step: k }))];
        let best = null, bestD = 26;
        for (const pin of pins) {
          const cp = normToClient(pin.x, pin.y);
          if (!cp) continue;
          const d = Math.hypot(clientX - cp.x, clientY - cp.y);
          if (d <= bestD) { bestD = d; best = pin; }
        }
        if (best) return { type: 'seq-pin', item: sel, step: best.step };
      }
    }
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
      if (pos.hidden && hasSeq(item) && item.sequence.schedule === 'daytime') continue;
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

      if (hasSeq(item)) {
        const pts = [{ x: item.x, y: item.y }, ...item.sequence.steps.map(s => ({ x: s.x, y: s.y }))];
        ctx.save();
        ctx.strokeStyle = isSel ? '#ffd77a' : 'rgba(244,223,181,0.45)';
        ctx.lineWidth = isSel ? 2 : 1.25;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        pts.forEach((p, k) => { if (k === 0) ctx.moveTo(p.x * w, p.y * h); else ctx.lineTo(p.x * w, p.y * h); });
        ctx.stroke();
        ctx.setLineDash([]);
        pts.forEach((p, k) => {
          const px = p.x * w, py = p.y * h;
          const active = isSel && selectedStep === k - 1;
          ctx.beginPath();
          ctx.arc(px, py, isSel ? (active ? 11 : 9) : 5, 0, Math.PI * 2);
          ctx.fillStyle = k === 0 ? '#7ad991' : (active ? '#ffd77a' : '#ff8b66');
          ctx.fill();
          ctx.lineWidth = active ? 3 : 1.5;
          ctx.strokeStyle = active ? '#fff5dc' : '#1b140d';
          ctx.stroke();
          if (isSel) {
            ctx.fillStyle = '#1b140d';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(k === 0 ? 'S' : String(k), px, py + 0.5);
            ctx.textBaseline = 'alphabetic';
          }
        });
        ctx.restore();
      }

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

  // ---- Placer camera panning ------------------------------------------
  // While the Animation Placer is open it can override a scene's camera center
  // (scene coordinates). Scenes call viewOverride() right after computing their
  // normal camera; when the placer closes the override is cleared and the
  // normal player-following camera returns.
  let viewPan = null; // { sceneId, x, y }

  function viewOverride(sceneId, cx, cy, minX, maxX, minY, maxY) {
    if (!viewPan || viewPan.sceneId !== sceneId) return { x: cx, y: cy };
    const cl = (v, lo, hi) => (hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
    return { x: cl(viewPan.x, minX, maxX), y: cl(viewPan.y, minY, maxY) };
  }

  function sceneFromBuffer(bx, by) {
    let sx = bx, sy = by;
    if (activeScene && activeScene.matrix && typeof activeScene.matrix.inverse === 'function') {
      try { const pt = activeScene.matrix.inverse().transformPoint(new DOMPoint(bx, by)); sx = pt.x; sy = pt.y; } catch (e) {}
    }
    return { x: sx, y: sy };
  }

  function getViewCenter() {
    if (!activeScene || !activeScene.canvas) return null;
    const cv = activeScene.canvas;
    const s = sceneFromBuffer(cv.width / 2, cv.height / 2);
    return { x: s.x, y: s.y, nx: s.x / activeScene.w, ny: s.y / activeScene.h };
  }

  function clientDeltaToScene(dx, dy) {
    if (!activeScene || !activeScene.canvas) return { x: 0, y: 0 };
    const cv = activeScene.canvas;
    const rect = getCanvasContentRect(cv);
    const kx = cv.width / (rect.width || 1), ky = cv.height / (rect.height || 1);
    const a0 = sceneFromBuffer(cv.width / 2, cv.height / 2);
    const a1 = sceneFromBuffer(cv.width / 2 + dx * kx, cv.height / 2 + dy * ky);
    return { x: a1.x - a0.x, y: a1.y - a0.y };
  }

  function panViewBy(dxScene, dyScene) {
    if (!activeScene) return;
    const c = getViewCenter();
    if (!c) return;
    if (!viewPan || viewPan.sceneId !== activeScene.id) viewPan = { sceneId: activeScene.id, x: c.x, y: c.y };
    viewPan.x -= dxScene;
    viewPan.y -= dyScene;
  }

  function panViewTo(sceneX, sceneY) {
    if (!activeScene) return;
    viewPan = { sceneId: activeScene.id, x: sceneX, y: sceneY };
  }

  function resetView() { viewPan = null; }
  function isViewPanned() { return !!viewPan; }

  function getSelectedScenePoint(preferPin) {
    if (!activeScene) return null;
    const list = getSceneList(activeScene.id);
    const item = list.find(i => i.id === selectedId);
    if (!item) return null;
    const w = activeScene.w, h = activeScene.h;
    if (preferPin && hasSeq(item)) {
      if (selectedStep < 0) return { x: item.x * w, y: item.y * h, kind: 'start' };
      const st = item.sequence.steps[selectedStep];
      if (st) return { x: st.x * w, y: st.y * h, kind: 'step' };
    }
    if (hasSeq(item)) return { x: item.x * w, y: item.y * h, kind: 'item' };
    const rec = runtimeMap.get(activeScene.id + ':' + item.id);
    const pos = rec ? computePosition(item, rec, w, h) : { nx: item.x, ny: item.y };
    return { x: pos.nx * w, y: pos.ny * h, kind: 'item' };
  }

  function sceneToClient(sx, sy) {
    return normToClient(sx / (activeScene ? activeScene.w : 1), sy / (activeScene ? activeScene.h : 1));
  }

  // Playback belongs to one visit to a scene. Opening or panning the placer
  // does not change the scene and therefore does not restart playback.
  let playbackScene = null;
  let playbackCanvas = null;
  let overworldAway = false;
  let waitingForTitleExit = false;

  function clearSceneRuntime(sceneId) {
    if (!sceneId) return;
    const prefix = sceneId + ':';
    for (const key of runtimeMap.keys()) {
      if (key.startsWith(prefix)) runtimeMap.delete(key);
    }
  }

  function resetPlayback() {
    if (typeof titleOpen !== 'undefined' && titleOpen) pendingHomeArrivals.clear();
    runtimeMap.clear();
    lastFrameScene = '';
    lastFrameTs = -1;
  }

  function syncOverworld(away) {
    overworldAway = !!away;
    if (overworldAway && playbackScene === 'overworld') {
      clearSceneRuntime('overworld');
      playbackScene = null;
      playbackCanvas = null;
      lastFrameScene = '';
      lastFrameTs = -1;
    }
  }

  window.addEventListener('pageshow', e => {
    if (e.persisted) resetPlayback();
  });

  function draw(sceneId, layer, ctx, dt, meta) {
    if (!sceneId || !ctx || !meta) return;
    const _cv = meta.canvas || ctx.canvas;
    if (_cv && !_cv.isConnected) return;
    const w = meta.w || 480;
    const h = meta.h || 480;
    const now = performance.now();
    if ((layer === 'front' || layer === 'all') && typeof bbUpdateSceneZoom === 'function') bbUpdateSceneZoom(_cv, sceneId);

    // Snapshot scene transform & metadata for pointer mapping
    let matrix = null;
    if (typeof ctx.getTransform === 'function') {
      try { matrix = ctx.getTransform(); } catch (e) {}
    }
    if (layer === 'behind' && typeof bbDrawEntryExit === 'function') bbDrawEntryExit(ctx,meta);

    if (sceneId === 'overworld' && overworldAway) {
      activeScene = {
        id: sceneId, label: meta.label || sceneId, w, h,
        canvas: _cv, matrix, hasLayers: meta.hasLayers !== false, ts: now
      };
      return;
    }

    const replacedCanvas = playbackScene === sceneId && playbackCanvas && _cv !== playbackCanvas && !playbackCanvas.isConnected;
    if (playbackScene !== sceneId || replacedCanvas) {
      clearSceneRuntime(playbackScene);
      clearSceneRuntime(sceneId);
      playbackScene = sceneId;
      lastFrameScene = '';
      lastFrameTs = -1;
    }
    playbackCanvas = _cv;

    // The map also renders behind the title screen. Hold sequences there so
    // they begin only when the player actually starts or continues the game.
    const titleVisible = !!document.getElementById('bb-title-screen');
    const placerOpen = typeof BBAnimPlacer !== 'undefined' && BBAnimPlacer.isOpen && BBAnimPlacer.isOpen();
    let holdForTitle = false;
    if (titleVisible && !placerOpen) {
      if (!waitingForTitleExit) {
        resetPlayback();
        waitingForTitleExit = true;
      }
      holdForTitle = true;
    } else if (!titleVisible && waitingForTitleExit) {
      resetPlayback();
      waitingForTitleExit = false;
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
    let scheduleChanged = false;
    for (const item of list) {
      const rec = getRuntime(sceneId, item);
      if (!rec) continue;
      const seqOn = hasSeq(item);
      if (seqOn) {
        ensureSeq(rec, item);
        const daytime = item.sequence.schedule === 'daytime';
        if (daytime && !titleVisible) {
          if (!rec.seq.visited) {
            rec.seq.visited = true;
            rec.seq.scheduleDay = scheduleTime().day;
            if (enterDaytime(rec, item)) scheduleChanged = true;
          } else if (syncDaytime(rec, item)) scheduleChanged = true;
        }
      }
      if (shouldStep && !holdForTitle && !globalPaused && !item.paused) {
        if (seqOn) advanceSeq(rec, item, dt);
        rec.inst.update(dt);
        if (!seqOn && item.path && item.path.enabled) {
          rec.pathT += dt;
        }
      }
      const itemLayer = item.layer === 'behind' ? 'behind' : 'front';
      if (layer !== 'all' && itemLayer !== layer) continue;

      const pos = computePosition(item, rec, w, h);
      if (pos.hidden) continue;
      if (!placerOpen) {
        const nowTime = scheduleTime();
        if (seqOn && item.sequence.schedule === 'daytime') {
          if (nowTime.dark) continue;
          if (titleVisible) {
            const st = peekDaily(dailyKey(rec, item));
            if (st.departed || nowTime.clock >= leaveAfter(item) || beforeMorningArrival(item, st)) continue;
          } else if (rec.seq && nowTime.clock >= leaveAfter(item) && rec.seq.phase !== 'depart') {
            continue;
          }
        } else if (sceneId !== 'overworld' && /^rt-duck-[123]$/.test(item.id)) {
          if (nowTime.dark || nowTime.clock < DAWN || nowTime.clock >= 1020) continue;
        } else if (isDuckItem(item) && (sceneId === 'overworld' || sceneId === 'rail' || sceneId === 'field' || sceneId === 'river-dump' || sceneId === 'rail-dump')) {
          // Only the three scheduled ducks belong on the world map.
          continue;
        }
      }
      rec.inst.flipX = pos.flip;
      const size = base * (pos.scale !== undefined ? pos.scale : (item.scale || 1));
      rec.inst.draw(ctx, pos.x, pos.y, size, size, { anchor: 'center' });
    }

    if (scheduleChanged) persistDaily();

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
      path: orig.path ? { ...orig.path, endX: clamp01(orig.path.endX + 0.05), endY: clamp01(orig.path.endY + 0.03) } : null,
      sequence: orig.sequence ? { ...orig.sequence, steps: orig.sequence.steps.map(s => ({ ...s, x: s.x + 0.05, y: s.y + 0.03 })) } : null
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
    loadDevOverrides();
    globalPaused = false;
    selectedStep = -1;
    const ov = loadDevOverrides();
    delete ov[sceneId];
    saveDevOverrides();
    runtimeMap.clear();
    const list = getSceneList(sceneId);
    selectedId = list[0] ? list[0].id : null;
  }

  function resetAll() {
    loadDevOverrides();
    globalPaused = false;
    selectedStep = -1;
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
      '// Coordinates (x, y, path.endX, path.endY, sequence step x/y) are normalized 0..1 relative to scene art size.\n' +
      '// Sequence pins may sit outside 0..1 (down to -0.5 / up to 1.5) so they can start or end off-screen.\n' +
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
        // Let the existing correction update legacy data for the three shipped ducks.
        if (sceneId === 'overworld') {
          ov[sceneId].forEach((item, index) => {
            const original = arr[index];
            if (item.sequence && original.sequence.schedule === undefined) delete item.sequence.schedule;
          });
        }
        count += ov[sceneId].length;
      }
    }
    saveDevOverrides();
    // Imported legacy sequences default to the previous behavior.
    for (const sceneId of Object.keys(parsed)) {
      if (Array.isArray(ov[sceneId])) {
        for (const item of ov[sceneId]) {
          if (item.sequence && item.sequence.schedule === undefined) item.sequence.schedule = 'always';
        }
      }
    }
    saveDevOverrides();
    runtimeMap.clear();
    return { scenes: Object.keys(parsed).length, instances: count };
  }

  // Clean stale animation overrides even when the current save is a normal slot.
  try { loadDevOverrides(); } catch (e) { /* shipped defaults remain available */ }

  return {
    DEV_STORAGE_KEY,
    draw,
    resetPlayback,
    syncOverworld,
    leftHome,
    saveScheduleState,
    restoreScheduleState,
    getSceneList,
    getAllMerged,
    getActiveScene() { return activeScene; },
    clientToNorm,
    normToClient,
    viewOverride,
    canvasRect: getCanvasContentRect,
    getViewCenter,
    clientDeltaToScene,
    panViewBy,
    panViewTo,
    resetView,
    isViewPanned,
    getSelectedScenePoint,
    sceneToClient,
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
    restartSequence,
    previewDaytime,
    getSequenceState,
    hasSequence: hasSeq,
    getSelectedStep() { return selectedStep; },
    setSelectedStep(i) { selectedStep = Number.isInteger(i) ? i : -1; },
    isGlobalPaused() { return globalPaused; },
    setGlobalPaused(v) { globalPaused = !!v; }
  };
})();
