import { QueryResult } from './query'

/**
 * Editor tab state
 */
export interface Tab {
  id: string
  title: string
  content: string
  result?: QueryResult
  isDirty: boolean // true if there are unsaved changes
  isInit: boolean // true if this is the init/setup tab
  createdAt: Date
}

/**
 * Tab manager state
 */
export interface TabManagerState {
  tabs: Tab[]
  activeTabId: string | null
}
