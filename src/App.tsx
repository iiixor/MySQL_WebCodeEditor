import { useState, useEffect, useCallback, useMemo } from 'react'
import { Editor } from './components/Editor'
import { ResultsPanel } from './components/ResultsPanel'
import { Settings } from './components/Settings'
import TabManager from './components/TabManager'
import { executeQuery } from './services/api'
import { QueryResult, ServerSettings, DEFAULT_SERVER_SETTINGS, Tab } from './types'
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from './utils/storage'
import './styles/App.css'

function App() {
  // Initialize with one default tab
  const defaultTabId = crypto.randomUUID()
  const [tabs, setTabs] = useState<Tab[]>(() => {
    const defaultTab: Tab = {
      id: defaultTabId,
      title: 'Query 1',
      content: '-- Try these sample queries:\n' +
        'SELECT * FROM users LIMIT 10;\n' +
        '-- SELECT * FROM products;\n' +
        '-- SHOW TABLES;',
      result: undefined,
      isDirty: false,
      isInit: true, // First tab is always init
      createdAt: new Date()
    }
    return [defaultTab]
  })

  const [activeTabId, setActiveTabId] = useState<string>(defaultTabId)
  const [isExecuting, setIsExecuting] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [serverSettings, setServerSettings] = useState<ServerSettings>(() => {
    const loaded = loadFromLocalStorage<ServerSettings>(STORAGE_KEYS.SERVER_SETTINGS) || DEFAULT_SERVER_SETTINGS
    console.log('[App] Initial serverSettings loaded:', loaded)
    return loaded
  })

  // Get active tab
  const activeTab = tabs.find(tab => tab.id === activeTabId) || tabs[0]

  // Sort tabs to ensure init tab is always first
  const sortedTabs = useMemo(() => {
    return [...tabs].sort((a, b) => {
      if (a.isInit) return -1
      if (b.isInit) return 1
      return 0
    })
  }, [tabs])

  // Save settings to localStorage when they change
  useEffect(() => {
    console.log('[App] Saving serverSettings to localStorage:', serverSettings)
    saveToLocalStorage(STORAGE_KEYS.SERVER_SETTINGS, serverSettings)
  }, [serverSettings])

  // Tab management functions
  const handleAddTab = () => {
    const newTab: Tab = {
      id: crypto.randomUUID(),
      title: `Query ${tabs.length + 1}`,
      content: '',
      result: undefined,
      isDirty: false,
      isInit: false, // New tabs are not init tabs
      createdAt: new Date()
    }
    setTabs(prev => [...prev, newTab])
    setActiveTabId(newTab.id)
  }

  const handleCloseTab = (tabId: string) => {
    const tabToClose = tabs.find(t => t.id === tabId)

    // Cannot close if only one tab or if it's the init tab
    if (tabs.length === 1 || tabToClose?.isInit) return

    const tabIndex = tabs.findIndex(t => t.id === tabId)
    const newTabs = tabs.filter(t => t.id !== tabId)
    setTabs(newTabs)

    // Switch to adjacent tab if closing active tab
    if (tabId === activeTabId) {
      const newActiveTab = newTabs[Math.min(tabIndex, newTabs.length - 1)]
      setActiveTabId(newActiveTab.id)
    }
  }

  const handleSwitchTab = (tabId: string) => {
    setActiveTabId(tabId)
  }

  const handleRenameTab = (tabId: string, newTitle: string) => {
    setTabs(prev => prev.map(tab =>
      tab.id === tabId ? { ...tab, title: newTitle } : tab
    ))
  }

  const handleEditorChange = useCallback((value: string) => {
    setTabs(prev => prev.map(tab =>
      tab.id === activeTabId
        ? { ...tab, content: value, isDirty: true }
        : tab
    ))
  }, [activeTabId])

  const handleExecuteQuery = useCallback(async (query: string) => {
    if (!query.trim()) {
      return
    }

    setIsExecuting(true)

    try {
      // Find init tab
      const initTab = tabs.find(t => t.isInit)
      const isInitActive = activeTabId === initTab?.id

      // Combine init code with active tab code (only if active tab is NOT init)
      const finalQuery = !isInitActive && initTab?.content?.trim()
        ? `${initTab.content}\n\n${query}`
        : query

      const result = await executeQuery(finalQuery, serverSettings)

      // Update results for both init (if used) and active tab
      setTabs(prev => prev.map(tab => {
        if (tab.id === activeTabId) {
          // Active tab gets result and isDirty is reset
          return { ...tab, result, isDirty: false }
        } else if (!isInitActive && tab.isInit) {
          // Init tab also gets result and isDirty is reset
          return { ...tab, result, isDirty: false }
        }
        return tab
      }))
    } catch (error) {
      const errorResult: QueryResult = {
        columns: [],
        rows: [],
        rowCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }

      // Same logic for errors
      const initTab = tabs.find(t => t.isInit)
      const isInitActive = activeTabId === initTab?.id

      setTabs(prev => prev.map(tab => {
        if (tab.id === activeTabId) {
          return { ...tab, result: errorResult }
        } else if (!isInitActive && tab.isInit) {
          return { ...tab, result: errorResult }
        }
        return tab
      }))
    } finally {
      setIsExecuting(false)
    }
  }, [activeTabId, serverSettings, tabs])

  const handleSaveSettings = (settings: ServerSettings) => {
    console.log('[App] handleSaveSettings called with:', settings)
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
            onClick={() => handleExecuteQuery(activeTab.content)}
            disabled={isExecuting}
          >
            {isExecuting ? 'Executing...' : 'Run Query'}
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="split-view">
          <div className="editor-section">
            <TabManager
              tabs={sortedTabs}
              activeTabId={activeTabId}
              onAddTab={handleAddTab}
              onCloseTab={handleCloseTab}
              onSwitchTab={handleSwitchTab}
              onRenameTab={handleRenameTab}
            />
            <Editor
              key={activeTabId}
              initialValue={activeTab.content}
              onChange={handleEditorChange}
              onExecute={handleExecuteQuery}
              placeholder="Enter your SQL query here..."
              readOnly={isExecuting}
            />
          </div>

          <div className="results-section">
            <ResultsPanel result={activeTab.result} isLoading={isExecuting} />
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
