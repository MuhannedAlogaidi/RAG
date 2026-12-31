import { useState } from 'react'
import { readRecords, writeRecords, applyChange, type Change } from '../../records/model'
export function useCollection() {
  const [all, set] = useState(readRecords),
    [notice, say] = useState('')
  function update(command: Change) {
    try {
      const next = applyChange(readRecords(), command)
      set(next)
      say(writeRecords(next) ? 'Records updated.' : 'Changes held in memory only.')
    } catch (e) {
      say(e instanceof Error ? e.message : 'Unable to save.')
    }
  }
  return { rows: all.filter((row) => !row.deleted), update, notice }
}
export function readSetting(key: string) {
  try {
    return sessionStorage.getItem('orbit.example.' + key) ?? ''
  } catch {
    return ''
  }
}
export function saveSetting(key: string, value: string) {
  try {
    sessionStorage.setItem('orbit.example.' + key, value)
    return true
  } catch {
    return false
  }
}
