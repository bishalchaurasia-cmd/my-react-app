// ============================================================
// MOCK API — No backend required!
// All data is stored in localStorage.
// Demo login: demo@producthub.com / demo1234
// ============================================================

const delay = (ms = 300) => new Promise((res) => setTimeout(res, ms));

// ── Storage helpers ──────────────────────────────────────────
const getUsers = () => JSON.parse(localStorage.getItem('mock_users') || '[]');
const saveUsers = (u) => localStorage.setItem('mock_users', JSON.stringify(u));
const getProducts = () => JSON.parse(localStorage.getItem('mock_products') || '[]');
const saveProducts = (p) => localStorage.setItem('mock_products', JSON.stringify(p));

// ── Seed demo data on first load ─────────────────────────────
const seedIfEmpty = () => {
  const users = getUsers();
  if (!users.find((u) => u.email === 'demo@producthub.com')) {
    users.push({ _id: 'demo-user-001', name: 'Demo User', email: 'demo@producthub.com', password: 'demo1234' });
    saveUsers(users);
  }

  if (getProducts().length === 0) {
    saveProducts([
      { _id: 'p1', name: 'Wireless Headphones', description: 'Premium noise-cancelling Bluetooth headphones with 30h battery.', price: 149.99, quantity: 25, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', createdAt: new Date().toISOString() },
      { _id: 'p2', name: 'Mechanical Keyboard', description: 'Compact TKL keyboard with RGB lighting and Cherry MX switches.', price: 89.99, quantity: 14, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600', createdAt: new Date().toISOString() },
      { _id: 'p3', name: 'Running Shoes', description: 'Lightweight breathable shoes with superior cushioning.', price: 79.99, quantity: 8, category: 'Clothing', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', createdAt: new Date().toISOString() },
      { _id: 'p4', name: 'Python Programming Book', description: 'Comprehensive guide to Python 3 for all skill levels.', price: 34.99, quantity: 40, category: 'Books', imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600', createdAt: new Date().toISOString() },
      { _id: 'p5', name: 'Organic Coffee Beans', description: 'Single-origin Ethiopian Yirgacheffe, medium roast 500g.', price: 19.99, quantity: 0, category: 'Food', imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600', createdAt: new Date().toISOString() },
      { _id: 'p6', name: 'USB-C Hub', description: '7-in-1 multiport adapter: HDMI 4K, 3x USB-A, SD, PD charging.', price: 45.99, quantity: 6, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600', createdAt: new Date().toISOString() },
    ]);
  }
};

seedIfEmpty();

// ── Simple JWT-like token ─────────────────────────────────────
const makeToken = (userId) => btoa(JSON.stringify({ id: userId, exp: Date.now() + 7 * 86400000 }));
const parseToken = (token) => {
  try { return JSON.parse(atob(token)); } catch { return null; }
};

// ── Mock route handler ────────────────────────────────────────
const handle = async (method, url, body = {}, params = {}) => {
  await delay(250);

  // POST /auth/register
  if (method === 'POST' && url === '/auth/register') {
    const users = getUsers();
    if (users.find((u) => u.email === body.email)) {
      throw { response: { data: { message: 'User already exists with this email' }, status: 400 } };
    }
    const user = { _id: 'u_' + Date.now(), name: body.name, email: body.email, password: body.password };
    saveUsers([...users, user]);
    return { data: { _id: user._id, name: user.name, email: user.email, token: makeToken(user._id) } };
  }

  // POST /auth/login
  if (method === 'POST' && url === '/auth/login') {
    const users = getUsers();
    const user = users.find((u) => u.email === body.email && u.password === body.password);
    if (!user) throw { response: { data: { message: 'Invalid email or password' }, status: 401 } };
    return { data: { _id: user._id, name: user.name, email: user.email, token: makeToken(user._id) } };
  }

  // Auth check
  const token = localStorage.getItem('token');
  const decoded = parseToken(token);
  if (!decoded || decoded.exp < Date.now()) {
    throw { response: { data: { message: 'Not authorized' }, status: 401 } };
  }

  // GET /products
  if (method === 'GET' && url === '/products') {
    let products = getProducts();
    if (params.search) {
      const q = params.search.toLowerCase();
      products = products.filter((p) =>
        p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
      );
    }
    if (params.category && params.category !== 'All') {
      products = products.filter((p) => p.category === params.category);
    }
    return { data: products };
  }

  // POST /products
  if (method === 'POST' && url === '/products') {
    const products = getProducts();
    const product = { _id: 'p_' + Date.now(), ...body, createdAt: new Date().toISOString() };
    saveProducts([product, ...products]);
    return { data: product };
  }

  // GET /products/:id
  const matchGet = url.match(/^\/products\/(.+)$/);
  if (method === 'GET' && matchGet) {
    const product = getProducts().find((p) => p._id === matchGet[1]);
    if (!product) throw { response: { data: { message: 'Product not found' }, status: 404 } };
    return { data: product };
  }

  // PUT /products/:id
  const matchPut = url.match(/^\/products\/(.+)$/);
  if (method === 'PUT' && matchPut) {
    const products = getProducts();
    const idx = products.findIndex((p) => p._id === matchPut[1]);
    if (idx === -1) throw { response: { data: { message: 'Product not found' }, status: 404 } };
    products[idx] = { ...products[idx], ...body };
    saveProducts(products);
    return { data: products[idx] };
  }

  // DELETE /products/:id
  const matchDel = url.match(/^\/products\/(.+)$/);
  if (method === 'DELETE' && matchDel) {
    const products = getProducts();
    const idx = products.findIndex((p) => p._id === matchDel[1]);
    if (idx === -1) throw { response: { data: { message: 'Product not found' }, status: 404 } };
    products.splice(idx, 1);
    saveProducts(products);
    return { data: { message: 'Product deleted successfully' } };
  }

  throw { response: { data: { message: 'Not found' }, status: 404 } };
};

// ── Exported API object (same interface as axios) ─────────────
const api = {
  get: (url, config = {}) => handle('GET', url, {}, config.params || {}),
  post: (url, data = {}) => handle('POST', url, data),
  put: (url, data = {}) => handle('PUT', url, data),
  delete: (url) => handle('DELETE', url),
};

export default api;
