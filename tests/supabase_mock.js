// A small stand-in for the Supabase client, used only by tests/account.py.
// Data lives in localStorage so it survives page reloads, like a real database.
(() => {
  const K = '__mock_db';
  const db = () => JSON.parse(localStorage.getItem(K) || '{"users":[],"session":null,"t":{}}');
  const put = d => localStorage.setItem(K, JSON.stringify(d));
  const uid = () => 'id-' + Math.random().toString(36).slice(2, 10);
  const listeners = [];
  const auth = {
    async getSession() { return { data: { session: db().session } }; },
    onAuthStateChange(fn) { listeners.push(fn); return { data: { subscription: { unsubscribe() {} } } }; },
    async signUp({ email, password, options }) {
      const d = db();
      if (d.users.find(u => u.email === email)) return { data: {}, error: { message: 'User already registered' } };
      const user = { id: uid(), email, name: options?.data?.name, password };
      d.users.push(user); d.session = { user: { id: user.id, email } }; put(d);
      return { data: { session: d.session, user }, error: null };
    },
    async signInWithPassword({ email, password }) {
      const d = db(), u = d.users.find(x => x.email === email && x.password === password);
      if (!u) return { data: {}, error: { message: 'Invalid login credentials' } };
      d.session = { user: { id: u.id, email } }; put(d);
      return { data: { session: d.session }, error: null };
    },
    async signOut() { const d = db(); d.session = null; put(d); return { error: null }; },
    async resetPasswordForEmail() { return { error: null }; },
    async updateUser() { return { error: null }; }
  };
  function from(table) {
    const q = { filters: [], op: 'select', rows: null, single: false, maybe: false, ret: false };
    const run = () => {
      // window.__fail = 'progress' or ['progress', 'select'] makes that request fail, like a lost connection
      const F = [].concat(window.__fail || []);
      if (F.length && (F[0] === table || F[0] === '*') && (!F[1] || F[1] === q.op)) return { data: null, error: { message: 'Failed to fetch' } };
      window.__calls = (window.__calls || []).concat(`${q.op} ${table}`);
      const d = db(); d.t[table] = d.t[table] || [];
      let T = d.t[table];
      if (q.op === 'update') {
        const hit = T.filter(r => q.filters.every(([c, v]) => r[c] === v));
        hit.forEach(r => Object.assign(r, JSON.parse(JSON.stringify(q.rows)))); put(d);
        return { data: q.ret ? hit : null, error: null };
      }
      if (q.op === 'delete') { d.t[table] = T.filter(r => !q.filters.every(([c, v]) => r[c] === v)); put(d); return { data: null, error: null }; }
      if (q.op === 'insert' && table === 'progress' && T.some(r => r.learner_id === q.rows.learner_id)) return { data: null, error: { code: '23505', message: 'duplicate key' } };
      if (q.op === 'insert' || q.op === 'upsert') {
        const rows = (Array.isArray(q.rows) ? q.rows : [q.rows]).map(r => ({ ...r }));
        const key = { progress: ['learner_id'], island_progress: ['learner_id', 'island', 'step'], learners: ['id'] }[table] || ['id'];
        rows.forEach(r => {
          if (table === 'learners' && !r.id) { r.id = uid(); r.created_at = new Date().toISOString(); }
          if (table === 'learners' && r.owner_id !== d.session?.user?.id) throw new Error('rls');
          const i = q.op === 'upsert' ? T.findIndex(x => key.every(k => x[k] === r[k])) : -1;
          i >= 0 ? (T[i] = { ...T[i], ...r }) : T.push(r);
        });
        put(d);
        const out = q.ret ? rows : null;
        return { data: q.single ? out?.[0] : out, error: null };
      }
      let out = T.filter(r => q.filters.every(([c, v]) => r[c] === v));
      if (table === 'learners') out = out.filter(r => r.owner_id === d.session?.user?.id);
      if (q.order) out.sort((a, b) => String(a[q.order]).localeCompare(String(b[q.order])));
      if (q.limit) out = out.slice(0, q.limit);
      return { data: q.single || q.maybe ? out[0] ?? null : out, error: null };
    };
    const b = {
      select() { if (q.op !== 'select') q.ret = true; return b; },
      eq(c, v) { q.filters.push([c, v]); return b; },
      order(c) { q.order = c; return b; },
      limit(n) { q.limit = n; return b; },
      maybeSingle() { q.maybe = true; return b; },
      single() { q.single = true; return b; },
      insert(r) { q.op = 'insert'; q.rows = r; return b; },
      update(r) { q.op = 'update'; q.rows = r; return b; },
      delete() { q.op = 'delete'; return b; },
      upsert(r) { q.op = 'upsert'; q.rows = r; return b; },
      then(res, rej) { try { res(run()); } catch (e) { res({ data: null, error: { message: e.message } }); } }
    };
    return b;
  }
  window.__SUPABASE_TEST_CLIENT = { auth, from };
  window.__mockDb = db;
})();
