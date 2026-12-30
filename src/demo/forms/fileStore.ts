export const maxSize = 512 * 1024
export const capacity = 3 * maxSize
const types = ['image/png', 'image/jpeg', 'text/plain']
export type LocalFile = { id: string; name: string; type: string; bytes: number; data: string }

export function fileSize(size: number) {
  return size < 1024 ? size + ' B' : (size / 1024).toFixed(1) + ' KB'
}
export function fileProblem(file: File, current: LocalFile[]) {
  if (!file.size) return 'Choose a file with content.'
  if (file.size > maxSize) return 'Choose a file of 512 KB or less.'
  const index = types.indexOf(file.type)
  if (index < 0 || ![/\.png$/i, /\.jpe?g$/i, /\.txt$/i][index].test(file.name))
    return 'Choose a PNG, JPG or TXT file.'
  if (current.some((f) => f.name.toLowerCase() === file.name.toLowerCase()))
    return 'This filename is already in Files. Choose another name.'
  if (current.reduce((sum, f) => sum + f.bytes, 0) + file.size > capacity)
    return 'The file library is full. Delete a file and try again.'
  return ''
}
export function loadFiles(scope: string): LocalFile[] {
  try {
    const items = JSON.parse(sessionStorage.getItem('orbit.files.' + scope) || '[]')
    if (Array.isArray(items))
      return items.filter(
        (item) =>
          typeof item?.name === 'string' &&
          typeof item.id === 'string' &&
          types.includes(item.type) &&
          Number.isInteger(item.bytes) &&
          typeof item.data === 'string' &&
          item.data.startsWith('data:' + item.type + ';base64,')
      )
  } catch {
    /* A disabled tab store falls back to an empty library. */
  }
  return []
}
export function persistFiles(scope: string, items: LocalFile[]) {
  try {
    sessionStorage.setItem('orbit.files.' + scope, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}
export function readFile(file: File) {
  return new Promise<LocalFile>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(Error('Could not read the file.'))
    reader.onload = () => {
      const data = String(reader.result)
      if (
        (file.type === 'image/png' && !data.includes('base64,iVBORw0KGgo')) ||
        (file.type === 'image/jpeg' && !data.includes('base64,/9j/'))
      ) {
        reject(Error('This file is not a supported image.'))
        return
      }
      resolve({ id: crypto.randomUUID(), name: file.name, type: file.type, bytes: file.size, data })
    }
    reader.readAsDataURL(file)
  })
}
export function textContent(file: LocalFile) {
  try {
    const raw = atob(file.data.split(',')[1])
    return new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0)))
  } catch {
    return 'Could not preview this file. Delete it and upload another copy.'
  }
}
