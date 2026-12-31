export const statuses = {
  '400': [
    'Bad request',
    'Part of the address is invalid. Check the link or start again without the current filters.',
  ],
  '401': [
    'Sign-in required',
    'Sign in to continue. We’ll take you back to the requested page if your account has access.',
  ],
  '403': [
    'Access denied',
    'Your account doesn’t have access to this page. If you need access, contact your workspace administrator.',
  ],
  '404': [
    'Page not found',
    'This page may have moved or the link may be incomplete. Check the address or start again from home.',
  ],
  '500': [
    'Something went wrong',
    'The server couldn’t load this page. Try again, or return home if the problem continues.',
  ],
  '503': [
    'Service unavailable',
    'The service is temporarily unavailable. Wait a moment, then try again.',
  ],
} as const
export type StatusCode = keyof typeof statuses
export const codes = Object.keys(statuses) as StatusCode[]
export function statusCode(value: string) {
  return codes.find((code) => code === value)
}
