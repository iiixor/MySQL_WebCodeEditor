/**
 * Represents a SQL query
 */
export interface Query {
  id: string
  content: string
  createdAt: Date
  executedAt?: Date
}

/**
 * Column information in query result
 */
export interface QueryColumn {
  name: string
  type?: string
}

/**
 * Parsed table or text block from MySQL output
 */
export interface ParsedBlock {
  type: 'table' | 'text'
  columns?: QueryColumn[]
  rows?: Array<Record<string, unknown>>
  text?: string
}

/**
 * Result of a SQL query execution
 */
export interface QueryResult {
  columns: QueryColumn[]
  rows: Array<Record<string, unknown>>
  rowCount: number
  executionTime?: number // in milliseconds
  error?: string
  rawOutput?: string // Raw text output from MySQL server (for non-table results)
  tables?: ParsedBlock[] // Multiple parsed tables/text blocks
}

/**
 * Query history entry
 */
export interface QueryHistoryEntry {
  id: string
  query: string
  executedAt: Date
  success: boolean
  error?: string
  executionTime?: number
}

/**
 * Saved query with custom name
 */
export interface SavedQuery {
  id: string
  name: string
  query: string
  createdAt: Date
  updatedAt: Date
  description?: string
}
