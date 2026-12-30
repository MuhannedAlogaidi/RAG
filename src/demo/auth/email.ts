export function demoEmail(value: string) {
  return value.trim().toLowerCase()
}
export function validEmail(value: string) {
  return /^[a-z0-9][a-z0-9._+-]*@example\.test$/.test(demoEmail(value))
}
