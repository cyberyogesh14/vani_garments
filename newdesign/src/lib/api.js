// Tokens are stored in httpOnly, SameSite=Lax cookies managed by the server.
// Keep no-op cleanup for any legacy localStorage tokens from older sessions.
try {
  localStorage.removeItem('bloom_admin_token')
  localStorage.removeItem('bloom_customer_token')
} catch {
  // Ignore storage access errors
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '')

export async function apiRequest(path, options = {}) {
  const { headers: customHeaders, ...rest } = options
  const fetchOptions = { ...rest }
  delete fetchOptions.auth
  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(customHeaders || {}),
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    credentials: 'include',
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}
