export const simulated =
  import.meta.env.MODE === 'demo' &&
  !import.meta.env.VITE_SESSION_PATH &&
  !import.meta.env.VITE_LOGIN_PATH &&
  !import.meta.env.VITE_LOGOUT_PATH
