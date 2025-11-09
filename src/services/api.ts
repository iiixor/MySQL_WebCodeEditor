import {
  QueryResult,
  ServerSettings,
  BackendRequest,
  BackendResponse,
  ParsedBlock,
} from '../types'

/**
 * Parse ALL tables and text blocks from MySQL output
 * Splits by double newlines and parses each block separately
 */
function parseAllTables(output: string): ParsedBlock[] {
  if (!output || !output.trim()) {
    return []
  }

  // Split by double newline (separator between results)
  const blocks = output.split(/\n\n+/)
  const results: ParsedBlock[] = []

  for (const block of blocks) {
    const trimmed = block.trim()
    if (!trimmed) continue

    // Try to parse as table
    const tableData = parseSingleTable(trimmed)

    if (tableData && tableData.rows.length > 0) {
      results.push({
        type: 'table',
        columns: tableData.columns,
        rows: tableData.rows,
      })
    } else {
      // Not a table, save as text
      results.push({
        type: 'text',
        text: trimmed,
      })
    }
  }

  return results
}

/**
 * Parse a single MySQL ASCII table output into structured data
 * Handles output like:
 * +----+------+
 * | id | name |
 * +----+------+
 * |  1 | John |
 * +----+------+
 */
function parseSingleTable(output: string): {
  columns: Array<{ name: string; type?: string }>
  rows: Array<Record<string, unknown>>
} | null {
  const lines = output.split('\n').filter((line) => line.trim())

  // Find header line (contains column names)
  const headerIndex = lines.findIndex((line) => line.includes('|') && !line.startsWith('+'))
  if (headerIndex === -1) {
    return null // Not a table output
  }

  // Extract column names from header
  const headerLine = lines[headerIndex]
  const columnNames = headerLine
    .split('|')
    .slice(1, -1) // Remove first and last empty elements (lines start/end with |)
    .map((col) => col.trim())

  if (columnNames.length === 0) {
    return null
  }

  const columns = columnNames.map((name) => ({ name }))

  // Extract data rows (skip borders and header)
  const rows: Array<Record<string, unknown>> = []
  for (let i = headerIndex + 2; i < lines.length; i++) {
    const line = lines[i]

    // Skip border lines
    if (line.startsWith('+')) continue

    // Parse data row
    if (line.includes('|')) {
      const values = line
        .split('|')
        .slice(1, -1) // Remove first and last empty elements (lines start/end with |)
        .map((val) => val.trim())

      if (values.length === columnNames.length) {
        const row: Record<string, unknown> = {}
        columnNames.forEach((col, idx) => {
          const value = values[idx]
          // Keep values as strings in their original MySQL format
          row[col] = value
        })
        rows.push(row)
      }
    }
  }

  return { columns, rows }
}

/**
 * Execute a SQL query against the MySQL API server
 */
export async function executeQuery(
  query: string,
  settings: ServerSettings
): Promise<QueryResult> {
  const startTime = performance.now()

  try {
    // Construct full API URL
    const apiUrl = `${settings.apiUrl}/api/v1/execute`
    console.log('[executeQuery] Settings:', settings)
    console.log('[executeQuery] API URL:', apiUrl)

    // Prepare request body
    const requestBody: BackendRequest = {
      query: query.trim(),
    }

    // Make HTTP POST request to backend
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), settings.timeout || 30000)

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    // Parse response
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data: BackendResponse = await response.json()

    const executionTime = Math.round(performance.now() - startTime)

    // Handle backend errors
    if (!data.success || data.error) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        executionTime,
        error: data.error || 'Query execution failed',
        rawOutput: data.output,
        tables: [],
      }
    }

    // Parse all tables and text blocks from output
    const allTables = parseAllTables(data.output)

    // For backward compatibility, set first table as main columns/rows
    const firstTable = allTables.find((t) => t.type === 'table')
    if (firstTable && firstTable.columns && firstTable.rows) {
      return {
        columns: firstTable.columns,
        rows: firstTable.rows,
        rowCount: firstTable.rows.length,
        executionTime: data.execution_time_ms || executionTime,
        rawOutput: data.output,
        tables: allTables,
      }
    }

    // No tables found (all text output)
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      executionTime: data.execution_time_ms || executionTime,
      rawOutput: data.output,
      tables: allTables,
    }
  } catch (error) {
    const executionTime = Math.round(performance.now() - startTime)

    // Handle network errors
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          columns: [],
          rows: [],
          rowCount: 0,
          executionTime,
          error: `Request timeout after ${settings.timeout || 30000}ms`,
          tables: [],
        }
      }

      if (error.message.includes('Failed to fetch')) {
        return {
          columns: [],
          rows: [],
          rowCount: 0,
          executionTime,
          error: `Cannot connect to API server at ${settings.apiUrl}. Check if the server is running.`,
          tables: [],
        }
      }

      return {
        columns: [],
        rows: [],
        rowCount: 0,
        executionTime,
        error: error.message,
        tables: [],
      }
    }

    return {
      columns: [],
      rows: [],
      rowCount: 0,
      executionTime,
      error: 'Unknown error occurred',
      tables: [],
    }
  }
}

/**
 * Test connection to MySQL API server
 */
export async function testConnection(settings: ServerSettings): Promise<boolean> {
  try {
    console.log('[testConnection] Settings:', settings)
    console.log('[testConnection] API URL:', `${settings.apiUrl}/api/v1/execute`)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const response = await fetch(`${settings.apiUrl}/api/v1/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: 'SELECT 1' }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    return response.ok
  } catch {
    return false
  }
}
