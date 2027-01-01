const API_BASE = import.meta.env.VITE_API_URL
  || (import.meta.env.DEV
    ? 'http://localhost:3000'
    : '')  // Empty string = relative paths, Nginx proxies /api to backend

function getAccessToken() {
  try {
    return JSON.parse(localStorage.getItem('session'))?.access_token
  } catch {
    return undefined
  }
}

/**
 * Call the API. Adds the logged-in user's access token and encodes the body.
 */
export function apiFetch(path, { method = 'GET', body } = {}) {
  const token = getAccessToken()
  return fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

/**
 * Get a readable message from an error response.
 * The API returns either { error: 'text' } or { error: { message: 'text' } }.
 */
export function getErrorMessage(data, fallback) {
  const error = data?.error
  return (typeof error === 'string' ? error : error?.message) || fallback
}
