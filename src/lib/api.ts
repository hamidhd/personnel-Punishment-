const API_BASE = (import.meta.env.BASE_URL || '/punishment/').replace(/\/$/, '') + '/api';

async function handleResponse(res: Response) {
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || `API error: ${res.status}`);
    }
    return data.data !== undefined ? data.data : data;
  }
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}`);
  }
  return res.text();
}

export async function apiGet(endpoint: string) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    credentials: 'include',
    headers: { 'Accept': 'application/json' }
  });
  return handleResponse(res);
}

export async function apiPost(endpoint: string, body: any) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body)
  });
  return handleResponse(res);
}

export async function apiPut(endpoint: string, body: any) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body)
  });
  return handleResponse(res);
}

export async function apiDelete(endpoint: string) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: { 'Accept': 'application/json' }
  });
  return handleResponse(res);
}
