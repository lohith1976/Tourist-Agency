const TOKEN_KEY = 'aurelia_token';
const RECENT_KEY = 'aurelia_recent_packages';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function getRecentPackages() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

export function trackRecentPackage(pkg) {
  if (!pkg?.slug) return;
  const list = getRecentPackages().filter((p) => p.slug !== pkg.slug);
  list.unshift({
    id: pkg.id,
    slug: pkg.slug,
    title: pkg.title,
    destination_name: pkg.destination_name,
    duration_nights: pkg.duration_nights,
    duration_days: pkg.duration_days,
    price_per_adult: pkg.price_per_adult,
    image: pkg.gallery?.[0] || '',
  });
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
}
