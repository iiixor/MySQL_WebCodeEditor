/**
 * Save data to localStorage
 */
export function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value)
    localStorage.setItem(key, serialized)
  } catch (error) {
    console.error(`Error saving to localStorage (key: ${key}):`, error)
  }
}

/**
 * Load data from localStorage
 */
export function loadFromLocalStorage<T>(key: string): T | null {
  try {
    const serialized = localStorage.getItem(key)
    if (serialized === null) {
      return null
    }
    return JSON.parse(serialized) as T
  } catch (error) {
    console.error(`Error loading from localStorage (key: ${key}):`, error)
    return null
  }
}

/**
 * Remove data from localStorage
 */
export function removeFromLocalStorage(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error removing from localStorage (key: ${key}):`, error)
  }
}

/**
 * Clear all data from localStorage
 */
export function clearLocalStorage(): void {
  try {
    localStorage.clear()
  } catch (error) {
    console.error('Error clearing localStorage:', error)
  }
}

/**
 * LocalStorage keys
 */
export const STORAGE_KEYS = {
  SERVER_SETTINGS: 'mysql-editor-server-settings',
  QUERY_HISTORY: 'mysql-editor-query-history',
  SAVED_QUERIES: 'mysql-editor-saved-queries',
  TABS: 'mysql-editor-tabs',
  ACTIVE_TAB: 'mysql-editor-active-tab',
} as const
