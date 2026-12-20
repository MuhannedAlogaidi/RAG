export function authPost(
  path: string | undefined,
  signal?: AbortSignal,
  credentials?: { username: string; password: string }
) {
  const token = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content
  if (
    !token?.trim() ||
    !import.meta.env.VITE_SESSION_PATH ||
    !path?.startsWith('/') ||
    path.startsWith('//')
  ) {
    throw new Error('Authentication configuration missing')
  }
  const url = new URL(path, location.origin)
  if (url.origin !== location.origin)
    throw new Error('Expected same-origin authentication endpoint')
  const timeout = AbortSignal.timeout(10000)
  return fetch(url, {
    method: 'POST',
    mode: 'same-origin',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
    body: JSON.stringify(credentials ?? {}),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
}
