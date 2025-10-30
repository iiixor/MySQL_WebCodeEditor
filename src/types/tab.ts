import { QueryResult } from './query'

/**
 * Editor tab state
 */
export interface Tab {
  id: string
  title: string
  content: string
  result?: QueryResult
  isActive: boolean
  isSaved: boolean
  createdAt: Date
}

/**
 * Tab manager state
 */
export interface TabManagerState {
  tabs: Tab[]
  activeTabId: string | null
}
