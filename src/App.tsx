import { useState, useEffect } from 'react'
import { Editor } from './components/Editor'
import { ResultsPanel } from './components/ResultsPanel'
import { Settings } from './components/Settings'
import { executeQuery } from './services/api'
import { QueryResult, ServerSettings, DEFAULT_SERVER_SETTINGS } from './types'
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from './utils/storage'
import './styles/App.css'

function App() {
  const [queryContent, setQueryContent] = useState(
    '-- Try these sample queries:\n' +
    'SELECT * FROM users LIMIT 10;\n' +
    '-- SELECT * FROM products;\n' +
    '-- SHOW TABLES;'
  )
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [serverSettings, setServerSettings] = useState<ServerSettings>(() => {
    return loadFromLocalStorage<ServerSettings>(STORAGE_KEYS.SERVER_SETTINGS) || DEFAULT_SERVER_SETTINGS
  })

  // Save settings to localStorage when they change
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.SERVER_SETTINGS, serverSettings)
  }, [serverSettings])

  const handleExecuteQuery = async (query: string) => {
    if (!query.trim()) {
      return
    }

    setIsExecuting(true)

    try {
      const result = await executeQuery(query, serverSettings)
      setQueryResult(result)
    } catch (error) {
      setQueryResult({
        columns: [],
        rows: [],
        rowCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      })
    } finally {
      setIsExecuting(false)
    }
  }

  const handleEditorChange = (value: string) => {
    setQueryContent(value)
  }

  const handleSaveSettings = (settings: ServerSettings) => {
    setServerSettings(settings)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>MySQL Web Code Editor</h1>
        <div className="header-actions">
          <button
            className="btn btn-secondary"
            onClick={() => setIsSettingsOpen(true)}
            title="Server Settings"
          >
            Settings
          </button>
          <button
            className="btn btn-primary"
            onClick={() => handleExecuteQuery(queryContent)}
            disabled={isExecuting}
          >
            {isExecuting ? 'Executing...' : 'Run Query'}
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="split-view">
          <div className="editor-section">
            <Editor
              initialValue={queryContent}
              onChange={handleEditorChange}
              onExecute={handleExecuteQuery}
              placeholder="Enter your SQL query here..."
              readOnly={isExecuting}
            />
          </div>

          <div className="results-section">
            <ResultsPanel result={queryResult} isLoading={isExecuting} />
          </div>
        </div>
      </main>

      <Settings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={serverSettings}
        onSave={handleSaveSettings}
      />
    </div>
  )
}

export default App
