// Centralized asset path resolver for The Bottle Badger.
// Maps logical asset filenames to their organized paths under assets/.
window.BBAssets = (function () {
  const map = Object.create(null);
  function resolve(src) {
    if (!src || typeof src !== 'string') return src;
    if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('blob:') || src.startsWith('assets/')) {
      return src;
    }
    const qIdx = src.indexOf('?');
    const base = qIdx >= 0 ? src.slice(0, qIdx) : src;
    const query = qIdx >= 0 ? src.slice(qIdx) : '';
    const decoded = base.includes('%') ? decodeURIComponent(base) : base;
    if (map[base]) return map[base] + query;
    if (map[decoded]) return map[decoded] + query;
    return src;
  }
  return {
    map,
    register(entries) {
      Object.assign(map, entries);
    },
    resolve,
    url(src) {
      return 'url("' + resolve(src) + '")';
    }
  };
})();
