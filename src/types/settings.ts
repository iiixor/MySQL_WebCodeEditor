/**
 * MySQL API server connection settings
 */
export interface ServerSettings {
  apiUrl: string // Full API server URL (e.g., "http://localhost:8080")
  timeout?: number // Request timeout in milliseconds
}

/**
 * Default server settings
 */
export const DEFAULT_SERVER_SETTINGS: ServerSettings = {
  apiUrl: 'http://localhost:8080',
  timeout: 30000, // 30 seconds
}
