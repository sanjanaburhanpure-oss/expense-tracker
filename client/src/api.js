async function request(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    const error = new Error(data?.message || 'Cannot reach the server');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  auth: (mode, body) => request(`/auth/${mode}`, 'POST', body),
  list: () => request('/expenses'),
  create: (body) => request('/expenses', 'POST', body),
  update: (id, body) => request(`/expenses/${id}`, 'PATCH', body),
  remove: (id) => request(`/expenses/${id}`, 'DELETE'),
  budget: {
    get: (month) => request(`/budgets/${month}`),
    set: (month, amount) => request(`/budgets/${month}`, 'PUT', { amount }),
  },
  profile: {
    get: () => request('/profile'),
    update: (body) => request('/profile', 'PATCH', body),
  },
};
