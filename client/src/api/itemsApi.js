import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return '';
  if (
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://') ||
    imageUrl.startsWith('data:') ||
    imageUrl.startsWith('blob:')
  ) {
    return imageUrl;
  }
  const normalizedPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export async function fetchItems({ statusTab = 'All', category = 'All', search = '' } = {}) {
  const params = {};

  if (statusTab === 'Lost') {
    params.type = 'Lost';
    params.status = 'Open';
  } else if (statusTab === 'Found') {
    params.type = 'Found';
    params.status = 'Open';
  } else if (statusTab === 'Resolved') {
    params.status = 'Resolved';
  }

  if (category && category !== 'All') {
    params.category = category;
  }

  if (search && search.trim()) {
    params.search = search.trim();
  }

  const { data } = await api.get('/api/items', { params });
  return data;
}

export async function fetchStats() {
  const { data } = await api.get('/api/items/stats');
  return data;
}

export async function fetchItemById(id) {
  const { data } = await api.get(`/api/items/${id}`);
  return data;
}

export async function createItem(payload) {
  const { data } = await api.post('/api/items', payload);
  return data;
}

export async function toggleResolveItem(id, pin) {
  const { data } = await api.patch(
    `/api/items/${id}/resolve`,
    { pin },
    {
      headers: {
        'x-item-pin': pin,
      },
    }
  );
  return data;
}

export async function deleteItem(id, pin) {
  const { data } = await api.delete(`/api/items/${id}`, {
    headers: {
      'x-item-pin': pin,
    },
    data: { pin },
  });
  return data;
}
