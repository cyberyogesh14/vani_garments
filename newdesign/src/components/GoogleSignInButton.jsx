import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../lib/api.js'

const GIS_SCRIPT_ID = 'google-identity-services-script'

function loadGisScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.google?.accounts?.id) return Promise.resolve()

  const existing = document.getElementById(GIS_SCRIPT_ID)
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google script')), {
        once: true,
      })
    })
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.id = GIS_SCRIPT_ID
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Sign-In'))
    document.head.appendChild(script)
  })
}

export default function GoogleSignInButton({ mode = 'login', disabled = false, onCredential, onError }) {
  const buttonRef = useRef(null)
  const onCredentialRef = useRef(onCredential)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onCredentialRef.current = onCredential
    onErrorRef.current = onError
  }, [onCredential, onError])

  const [clientId, setClientId] = useState(
    () => import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || ''
  )
  const [configLoaded, setConfigLoaded] = useState(() =>
    Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim())
  )
  const [scriptReady, setScriptReady] = useState(false)
  const [scriptFailed, setScriptFailed] = useState(false)

  useEffect(() => {
    if (clientId) return undefined
    let active = true
    apiRequest('/api/auth/customer/config', { auth: 'none' })
      .then((data) => {
        if (!active) return
        if (data?.googleClientId) setClientId(data.googleClientId)
        setConfigLoaded(true)
      })
      .catch(() => {
        if (active) setConfigLoaded(true)
      })
    return () => {
      active = false
    }
  }, [clientId])

  useEffect(() => {
    if (!clientId) return undefined
    let active = true
    loadGisScript()
      .then(() => {
        if (!active || !window.google?.accounts?.id || !buttonRef.current) return
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response?.credential) {
              onCredentialRef.current(response.credential)
            } else if (onErrorRef.current) {
              onErrorRef.current('Google sign-in did not return a credential.')
            }
          },
        })

        const rawWidth = buttonRef.current.parentElement?.clientWidth || 0
        const containerWidth = rawWidth > 0 ? rawWidth : 340
        const buttonWidth = Math.max(220, Math.min(400, containerWidth))

        buttonRef.current.innerHTML = ''
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          shape: 'rectangular',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          width: buttonWidth,
          logo_alignment: 'left',
        })
        setScriptReady(true)
        setScriptFailed(false)
      })
      .catch(() => {
        if (active) setScriptFailed(true)
      })
    return () => {
      active = false
    }
  }, [clientId, mode])

  if (configLoaded && !clientId) {
    return (
      <button
        type="button"
        className="google-fallback-btn"
        onClick={() =>
          onErrorRef.current?.(
            'Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID in server/.env.'
          )
        }
      >
        <GoogleGLogo />
        <span>{mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
      </button>
    )
  }

  return (
    <div className={`google-btn-wrap ${disabled ? 'is-disabled' : ''}`}>
      <div ref={buttonRef} className="google-gsi-slot" />
      {(!scriptReady || scriptFailed) && (
        <button
          type="button"
          className="google-fallback-btn"
          disabled={!scriptFailed && !configLoaded}
          onClick={() => {
            if (scriptFailed) {
              onErrorRef.current?.('Unable to load Google Sign-In script. Check your network connection.')
            }
          }}
        >
          <GoogleGLogo />
          <span>
            {scriptFailed
              ? 'Google Sign-In unavailable'
              : mode === 'signup'
                ? 'Sign up with Google'
                : 'Continue with Google'}
          </span>
        </button>
      )}
    </div>
  )
}

function GoogleGLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.47H12v4.68h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27V6.62H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.45-3.45C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.26 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  )
}
