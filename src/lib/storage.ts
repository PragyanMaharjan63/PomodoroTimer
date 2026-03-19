import { STORAGE_KEYS } from './constants'
import type { PersistedAppState, TodoItem } from '../types'

export const readAppState = (): PersistedAppState | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.appState)
    if (!raw) return null
    return JSON.parse(raw) as PersistedAppState
  } catch {
    return null
  }
}

export const writeAppState = (state: PersistedAppState): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.appState, JSON.stringify(state))
  } catch {
    // Ignore storage failures silently.
  }
}

export const readTodos = (): TodoItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.todos)
    if (!raw) return []
    return JSON.parse(raw) as TodoItem[]
  } catch {
    return []
  }
}

export const writeTodos = (todos: TodoItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todos))
  } catch {
    // Ignore storage failures silently.
  }
}

