const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');

export async function api(path, { token, method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  // Send the signed JWT with protected requests so Express can verify the caller.
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${baseUrl}${path}`, {
    method, headers, body: JSON.stringify(body), signal,
  });
  const data = await response.json().catch(() => null);
  // Keep the status on the error so pages can respond to an expired session.
  if (!response.ok || !data) {
    const error = new Error(data?.message || 'The request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}
