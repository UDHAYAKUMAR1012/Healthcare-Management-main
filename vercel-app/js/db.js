/**
 * db.js — LocalStorage Database Layer
 * Replaces Spring Boot + MySQL with client-side localStorage CRUD.
 */
const DB = (() => {
  // ─── Helpers ───────────────────────────────────────────────
  function _get(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); }
    catch { return null; }
  }
  function _set(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  function _collection(name) {
    return _get(`db_${name}`) || [];
  }
  function _save(name, arr) {
    _set(`db_${name}`, arr);
  }
  function _nextId(name) {
    const key = `db_${name}_seq`;
    const id = (_get(key) || 0) + 1;
    _set(key, id);
    return id;
  }
  function _setSeq(name, val) {
    _set(`db_${name}_seq`, val);
  }

  // ─── Generic CRUD factory ─────────────────────────────────
  function crud(name) {
    return {
      getAll() { return _collection(name); },
      getById(id) { return _collection(name).find(r => r.id === id) || null; },
      create(obj) {
        const arr = _collection(name);
        const record = { ...obj, id: _nextId(name) };
        arr.push(record);
        _save(name, arr);
        return record;
      },
      createWithId(obj) {
        // Used by seeder to set explicit IDs
        const arr = _collection(name);
        arr.push(obj);
        _save(name, arr);
        // Keep seq in sync
        const maxId = Math.max(...arr.map(r => r.id), 0);
        _setSeq(name, maxId);
        return obj;
      },
      update(id, obj) {
        const arr = _collection(name);
        const idx = arr.findIndex(r => r.id === id);
        if (idx === -1) return null;
        arr[idx] = { ...arr[idx], ...obj, id };
        _save(name, arr);
        return arr[idx];
      },
      delete(id) {
        const arr = _collection(name).filter(r => r.id !== id);
        _save(name, arr);
      },
      filter(fn) { return _collection(name).filter(fn); },
      count() { return _collection(name).length; },
      isEmpty() { return _collection(name).length === 0; },
    };
  }

  // ─── Collections ──────────────────────────────────────────
  const users = crud('users');
  const workers = crud('workers');
  const healthRecords = crud('healthRecords');
  const appointments = crud('appointments');

  // ─── User helpers ─────────────────────────────────────────
  /**
   * Simple hash for demo purposes — NOT cryptographically secure.
   * Good enough to avoid storing plain-text passwords in localStorage.
   */
  function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + c;
      hash |= 0;
    }
    return 'h$' + Math.abs(hash).toString(36);
  }

  function findUserByUsername(username) {
    return users.getAll().find(u => u.username === username) || null;
  }

  // ─── Generate Health ID (matches backend MHR-XXXX-XXXX) ──
  function generateHealthId() {
    const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    return `MHR-${seg()}-${seg()}`;
  }

  // ─── Dashboard stats ─────────────────────────────────────
  function dashboardStats() {
    const allRecords = healthRecords.getAll();
    return {
      totalWorkers: workers.count(),
      totalHealthRecords: allRecords.length,
      screenedCount: allRecords.filter(r => (r.screeningStatus || '') === 'Screened').length,
      pendingScreening: allRecords.filter(r => !r.screeningStatus || r.screeningStatus === 'Pending').length
    };
  }

  // ─── Public API ───────────────────────────────────────────
  return {
    users, workers, healthRecords, appointments,
    simpleHash, findUserByUsername, generateHealthId, dashboardStats,
    isSeeded() { return _get('db_seeded') === true; },
    markSeeded() { _set('db_seeded', true); }
  };
})();
