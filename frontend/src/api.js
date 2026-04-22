// In dev, Vite proxies /api → http://localhost:4000 (see vite.config.js).
// In production, set VITE_API_URL to the deployed backend URL (e.g. https://myapp.onrender.com/api).
const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(BASE + url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkErr) {
    throw new Error(`Cannot reach backend. Is it running on port 4000? (${networkErr.message})`);
  }
  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = body.error || JSON.stringify(body);
    } catch { /* body wasn't JSON */ }
    throw new Error(`${res.status} ${res.statusText}${detail ? ' — ' + detail : ''}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  listSprints: () => request('/sprints'),
  createSprint: (data) => request('/sprints', { method: 'POST', body: JSON.stringify(data) }),
  deleteSprint: (id) => request(`/sprints/${id}`, { method: 'DELETE' }),

  listAllStories: () => request('/stories'),
  listStories: (sprintId) => request(`/sprints/${sprintId}/stories`),
  createStory: (sprintId, data) =>
    request(`/sprints/${sprintId}/stories`, { method: 'POST', body: JSON.stringify(data) }),
  updateStory: (id, data) =>
    request(`/stories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStory: (id) => request(`/stories/${id}`, { method: 'DELETE' }),

  listStandups: (sprintId, date) =>
    request(`/sprints/${sprintId}/standups${date ? `?date=${encodeURIComponent(date)}` : ''}`),
  createStandup: (sprintId, data) =>
    request(`/sprints/${sprintId}/standups`, { method: 'POST', body: JSON.stringify(data) }),
  updateStandup: (id, data) =>
    request(`/standups/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStandup: (id) => request(`/standups/${id}`, { method: 'DELETE' }),
};
