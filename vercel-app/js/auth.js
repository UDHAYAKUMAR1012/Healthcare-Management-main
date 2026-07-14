/**
 * auth.js — Authentication + Mock API Layer
 * Original auth helpers preserved. Added fetch interception so
 * all /api/* requests are handled by db.js (localStorage) instead
 * of a Spring Boot backend.
 *
 * Must be loaded AFTER db.js and seed.js.
 */

// ─── Original auth helpers (unchanged) ──────────────────────
function authGet() {
  try { return JSON.parse(localStorage.getItem('auth') || 'null'); }
  catch (e) { return null; }
}

function authSet(auth) {
  localStorage.setItem('auth', JSON.stringify(auth));
}

function authClear() {
  localStorage.removeItem('auth');
}

function authToken() {
  return authGet()?.token || null;
}

function authRole() {
  return authGet()?.role || null;
}

function authWorkerId() {
  return authGet()?.migrantWorkerId ?? null;
}

function authUserId() {
  return authGet()?.userId ?? null;
}

function requireRole(roles, loginPage) {
  const role = authRole();
  if (!role || (roles && !roles.includes(role))) {
    location.href = loginPage || 'worker-login.html';
    return false;
  }
  return true;
}

function renderAuthLinks(navSelector) {
  const nav = document.querySelector(navSelector || '.nav-links');
  if (!nav) return;
  const role = authRole();
  const existing = nav.querySelector('[data-auth-links]');
  if (existing) existing.remove();
  const wrap = document.createElement('span');
  wrap.setAttribute('data-auth-links', '1');
  wrap.style.marginLeft = '0.75rem';
  if (!role) {
    wrap.innerHTML = `
      <a href="worker-login.html">Worker Login</a>
      <a href="hospital-login.html" style="margin-left:0.5rem;">Hospital Login</a>
      <a href="admin-login.html" style="margin-left:0.5rem;">Admin Login</a>
    `;
  } else {
    wrap.innerHTML = `
      <span style="opacity:0.9; font-weight:600;">${role}</span>
      <a href="#" id="logoutLink" style="margin-left:0.5rem;">Logout</a>
    `;
  }
  nav.appendChild(wrap);
  const logout = nav.querySelector('#logoutLink');
  if (logout) {
    logout.onclick = (e) => { e.preventDefault(); authClear(); location.href = 'index.html'; };
  }
}

// ─── Mock API Router ────────────────────────────────────────
// Intercepts fetch() calls to /api/* and routes them to localStorage.

const _originalFetch = window.fetch.bind(window);

/**
 * Build a mock Response object.
 */
function mockResponse(body, status = 200, headers = {}) {
  const jsonStr = JSON.stringify(body);
  const h = new Headers(headers);
  if (!h.has('Content-Type')) h.set('Content-Type', 'application/json');
  return new Response(jsonStr, { status, headers: h });
}

function mockError(msg, status = 400) {
  const h = new Headers({ 'X-Error-Message': msg, 'Content-Type': 'application/json' });
  return new Response(JSON.stringify({ error: msg }), { status, headers: h });
}

/**
 * Generate a simple fake JWT-like token (not real JWT, just for demo).
 */
function fakeToken(user) {
  const payload = btoa(JSON.stringify({ sub: user.username, role: user.role, uid: user.id, wid: user.migrantWorkerId }));
  return `demo.${payload}.signature`;
}

/**
 * Route an API request to the appropriate localStorage handler.
 */
function routeApi(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const path = url.replace(/^\/api/, '');
  let body = null;
  if (options.body) {
    try { body = JSON.parse(options.body); } catch { body = {}; }
  }

  // ── Auth endpoints ──────────────────────────────────────
  if (path === '/auth/login' && method === 'POST') {
    const user = DB.findUserByUsername(body.username);
    if (!user || user.passwordHash !== DB.simpleHash(body.password)) {
      return mockError('Invalid username or password', 401);
    }
    return mockResponse({
      token: fakeToken(user),
      role: user.role,
      migrantWorkerId: user.migrantWorkerId || null,
      username: user.username,
      userId: user.id
    });
  }

  if (path === '/auth/register/admin' && method === 'POST') {
    if (DB.findUserByUsername(body.username)) return mockError('Username already taken');
    const u = DB.users.create({ username: body.username, passwordHash: DB.simpleHash(body.password), role: 'ADMIN', migrantWorkerId: null });
    return mockResponse({ token: fakeToken(u), role: 'ADMIN', migrantWorkerId: null, username: u.username, userId: u.id });
  }

  if (path === '/auth/register/hospital' && method === 'POST') {
    if (DB.findUserByUsername(body.username)) return mockError('Username already taken');
    const u = DB.users.create({ username: body.username, passwordHash: DB.simpleHash(body.password), role: 'HOSPITAL', migrantWorkerId: null });
    return mockResponse({ token: fakeToken(u), role: 'HOSPITAL', migrantWorkerId: null, username: u.username, userId: u.id });
  }

  if (path === '/auth/register/worker' && method === 'POST') {
    if (DB.findUserByUsername(body.username)) return mockError('Username already taken');
    const worker = DB.workers.create({
      healthId: DB.generateHealthId(),
      name: body.name, age: body.age, gender: body.gender,
      phoneNumber: body.phoneNumber, emergencyContact: body.emergencyContact || null,
      employerDetails: body.employerDetails || null, originState: body.originState || null,
      workSector: body.workSector || null, addressInKerala: body.addressInKerala || null,
      arrivalDate: null, registrationDate: new Date().toISOString().slice(0, 10)
    });
    const u = DB.users.create({ username: body.username, passwordHash: DB.simpleHash(body.password), role: 'WORKER', migrantWorkerId: worker.id });
    return mockResponse({ token: fakeToken(u), role: 'WORKER', migrantWorkerId: worker.id, healthId: worker.healthId, username: u.username, userId: u.id });
  }

  // ── Dashboard ───────────────────────────────────────────
  if (path === '/dashboard/stats' && method === 'GET') {
    return mockResponse(DB.dashboardStats());
  }

  // ── Migrant Workers ─────────────────────────────────────
  const workerByIdMatch = path.match(/^\/migrant-workers\/(\d+)$/);
  if (path === '/migrant-workers/me' && method === 'GET') {
    const wid = authWorkerId();
    const w = DB.workers.getById(wid);
    return w ? mockResponse(w) : mockError('Worker not found', 404);
  }
  if (path === '/migrant-workers' && method === 'GET') {
    const role = authRole();
    if (role === 'WORKER') {
      const wid = authWorkerId();
      const w = DB.workers.getById(wid);
      return mockResponse(w ? [w] : []);
    }
    // ADMIN sees all; HOSPITAL sees all (simplified — original scoped by createdByHospitalUserId)
    return mockResponse(DB.workers.getAll());
  }
  if (workerByIdMatch && method === 'GET') {
    const w = DB.workers.getById(parseInt(workerByIdMatch[1]));
    return w ? mockResponse(w) : mockError('Worker not found', 404);
  }
  if (path === '/migrant-workers' && method === 'POST') {
    const w = DB.workers.create({
      healthId: DB.generateHealthId(),
      name: body.name, age: body.age, gender: body.gender,
      phoneNumber: body.phoneNumber, emergencyContact: body.emergencyContact || null,
      employerDetails: body.employerDetails || null, originState: body.originState || null,
      workSector: body.workSector || null, addressInKerala: body.addressInKerala || null,
      arrivalDate: body.arrivalDate || null,
      registrationDate: new Date().toISOString().slice(0, 10)
    });
    return mockResponse(w, 201);
  }
  if (workerByIdMatch && method === 'PUT') {
    const id = parseInt(workerByIdMatch[1]);
    const updated = DB.workers.update(id, body);
    return updated ? mockResponse(updated) : mockError('Worker not found', 404);
  }
  if (workerByIdMatch && method === 'DELETE') {
    DB.workers.delete(parseInt(workerByIdMatch[1]));
    // Also delete associated health records and appointments
    const wid = parseInt(workerByIdMatch[1]);
    DB.healthRecords.filter(r => r.migrantWorkerId === wid).forEach(r => DB.healthRecords.delete(r.id));
    DB.appointments.filter(a => a.migrantWorkerId === wid).forEach(a => DB.appointments.delete(a.id));
    return mockResponse(null, 204);
  }

  // ── Health Records ──────────────────────────────────────
  const hrByWorkerMatch = path.match(/^\/health-records\/worker\/(\d+)$/);
  const hrByIdMatch = path.match(/^\/health-records\/(\d+)$/);
  if (path === '/health-records' && method === 'GET') {
    return mockResponse(DB.healthRecords.getAll());
  }
  if (hrByWorkerMatch && method === 'GET') {
    const wid = parseInt(hrByWorkerMatch[1]);
    return mockResponse(DB.healthRecords.filter(r => r.migrantWorkerId === wid));
  }
  if (hrByIdMatch && method === 'GET') {
    const r = DB.healthRecords.getById(parseInt(hrByIdMatch[1]));
    return r ? mockResponse(r) : mockError('Record not found', 404);
  }
  if (path === '/health-records' && method === 'POST') {
    if (!body.migrantWorkerId) return mockError('migrantWorkerId is required');
    const r = DB.healthRecords.create(body);
    return mockResponse(r, 201);
  }
  if (hrByIdMatch && method === 'PUT') {
    const id = parseInt(hrByIdMatch[1]);
    const updated = DB.healthRecords.update(id, body);
    return updated ? mockResponse(updated) : mockError('Record not found', 404);
  }
  if (hrByIdMatch && method === 'DELETE') {
    DB.healthRecords.delete(parseInt(hrByIdMatch[1]));
    return mockResponse(null, 204);
  }

  // ── Appointments ────────────────────────────────────────
  const aptByWorkerMatch = path.match(/^\/appointments\/worker\/(\d+)$/);
  const aptByIdMatch = path.match(/^\/appointments\/(\d+)$/);
  if (path === '/appointments' && method === 'GET') {
    return mockResponse(DB.appointments.getAll());
  }
  if (aptByWorkerMatch && method === 'GET') {
    const wid = parseInt(aptByWorkerMatch[1]);
    return mockResponse(DB.appointments.filter(a => a.migrantWorkerId === wid));
  }
  if (aptByIdMatch && method === 'GET') {
    const a = DB.appointments.getById(parseInt(aptByIdMatch[1]));
    return a ? mockResponse(a) : mockError('Appointment not found', 404);
  }
  if (path === '/appointments' && method === 'POST') {
    // For WORKER, auto-set migrantWorkerId from auth
    if (authRole() === 'WORKER' && !body.migrantWorkerId) {
      body.migrantWorkerId = authWorkerId();
    }
    if (!body.migrantWorkerId) return mockError('migrantWorkerId is required');
    const a = DB.appointments.create(body);
    return mockResponse(a, 201);
  }
  if (aptByIdMatch && method === 'PUT') {
    const id = parseInt(aptByIdMatch[1]);
    const updated = DB.appointments.update(id, body);
    return updated ? mockResponse(updated) : mockError('Appointment not found', 404);
  }
  if (aptByIdMatch && method === 'DELETE') {
    DB.appointments.delete(parseInt(aptByIdMatch[1]));
    return mockResponse(null, 204);
  }

  // ── Fallback ────────────────────────────────────────────
  return mockError(`Unknown API route: ${method} ${path}`, 404);
}

// ─── Override global fetch ──────────────────────────────────
window.fetch = function(url, options) {
  if (typeof url === 'string' && url.startsWith('/api')) {
    // Simulate async behaviour like real fetch
    return Promise.resolve(routeApi(url, options));
  }
  // Non-API calls (e.g. Google Fonts, external resources) pass through
  return _originalFetch(url, options);
};

// ─── Override authFetch (same pattern, but also intercepts) ─
async function authFetch(url, options) {
  const opts = options ? { ...options } : {};
  opts.headers = opts.headers ? { ...opts.headers } : {};
  const t = authToken();
  if (t) opts.headers['Authorization'] = `Bearer ${t}`;
  const res = await fetch(url, opts);
  if (res.status === 401) authClear();
  return res;
}
