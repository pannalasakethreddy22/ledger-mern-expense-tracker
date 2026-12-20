async function request(path, options = {}) {
  const res = await fetch(`/api/expenses${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.details = data.details || [];
    throw err;
  }
  return data;
}

const qs = (f) => '?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();

export const api = {
  list: (f) => request(qs(f)),
  summary: (f) => request('/summary' + qs(f)),
  create: (body) => request('', { method: 'POST', body }),
  update: (id, body) => request(`/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
