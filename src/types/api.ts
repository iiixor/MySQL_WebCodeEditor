/**
 * Backend API request and response types
 */

/**
 * Request body for executing SQL query
 */
export interface BackendRequest {
  query: string
}

/**
 * Response from backend API
 */
export interface BackendResponse {
  success: boolean
  output: string // Raw MySQL CLI-like output (tables, messages, etc.)
  execution_time_ms: number
  error: string
}
