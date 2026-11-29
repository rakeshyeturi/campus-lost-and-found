// shared helpers used by every page
export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

export async function api(url, opts = {}) {
  const headers = {};
  const isForm = opts.body instanceof FormData;
  if (!isForm) headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch('/api' + url, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? (isForm ? opts.body : JSON.stringify(opts.body)) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function showMsg(el, text, ok = false) {
  el.textContent = text;
  el.className = 'msg' + (ok ? ' ok' : '');
  el.style.display = 'block';
}

export function logout() {
  localStorage.clear();
  location.href = '/';
}

// builds the navigation bar: site name and links on the left, Sai University logo on the right
export function renderNav() {
  const u = getUser();
  let links = '<a href="/">Home</a>';
  if (u) {
    links += '<a href="/report.html">Report item</a><a href="/dashboard.html">Dashboard</a>';
    if (u.role === 'admin') links += '<a href="/admin.html">Admin</a>';
    links += `<span>Hi, ${esc(u.name)}</span><a href="#" id="logout">Logout</a>`;
  } else links += '<a href="/auth.html">Login / Register</a>';

  const logo = '<a class="logo-badge" href="/"><img src="/images/sai_logo.webp" alt="Sai University" onerror="this.parentElement.style.display=\'none\'"></a>';
  document.getElementById('nav').innerHTML = '<a class="brand" href="/">Campus Lost &amp; Found</a>' + links + logo;

  const lo = document.getElementById('logout');
  if (lo) lo.onclick = e => { e.preventDefault(); logout(); };
}
renderNav();

// footer shown on every page
const footer = document.createElement('footer');
footer.textContent = 'Campus Lost & Found, a Sai University web technology project';
document.body.appendChild(footer);