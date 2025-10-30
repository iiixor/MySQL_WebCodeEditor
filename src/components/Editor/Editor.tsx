import { useEffect, useRef, useState } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { EditorState, Prec } from '@codemirror/state'
import { sql, MySQL } from '@codemirror/lang-sql'
import { autocompletion } from '@codemirror/autocomplete'
import { keymap, placeholder as placeholderExtension } from '@codemirror/view'
import { appleThemeExtension } from '../../utils/editorTheme'
import { getAllSQLCompletions } from '../../utils/sqlKeywords'
import './Editor.css'

interface EditorProps {
  /** Initial content of the editor */
  initialValue?: string
  /** Callback when content changes */
  onChange?: (value: string) => void
  /** Callback when Cmd/Ctrl+Enter is pressed */
  onExecute?: (query: string) => void
  /** Placeholder text when editor is empty */
  placeholder?: string
  /** Read-only mode */
  readOnly?: boolean
}

/**
 * CodeMirror-based SQL editor component
 * Features: SQL syntax highlighting, autocomplete, Apple-style theme
 */
export const Editor: React.FC<EditorProps> = ({
  initialValue = '',
  onChange,
  onExecute,
  placeholder = 'Enter your SQL query here...',
  readOnly = false,
}) => {
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const [isReady, setIsReady] = useState(false)

  // Store latest callbacks in refs to avoid recreating editor on callback changes
  const onChangeRef = useRef(onChange)
  const onExecuteRef = useRef(onExecute)

  // Update refs when callbacks change
  useEffect(() => {
    onChangeRef.current = onChange
    onExecuteRef.current = onExecute
  }, [onChange, onExecute])

  useEffect(() => {
    if (!editorRef.current) return

    // Create keymap for Cmd/Ctrl+Enter to execute query
    const executeKeymap = keymap.of([
      {
        key: 'Mod-Enter',
        run: (view) => {
          const query = view.state.doc.toString()
          if (onExecuteRef.current && query.trim()) {
            onExecuteRef.current(query)
          }
          return true
        },
      },
    ])

    // Configure SQL language with MySQL dialect
    const sqlLanguage = sql({
      dialect: MySQL,
      schema: {
        // You can add database schema here for better autocomplete
        // Example: tables: ['users', 'products', 'orders']
      },
    })

    // Create editor state
    const state = EditorState.create({
      doc: initialValue,
      extensions: [
        // Execute keymap MUST be first with highest priority
        Prec.highest(executeKeymap),
        basicSetup,
        appleThemeExtension,
        placeholderExtension(placeholder),
        sqlLanguage,
        autocompletion({
          override: [
            // Extended MySQL autocomplete with 150+ keywords, functions, and types
            (context) => {
              const word = context.matchBefore(/\w*/)
              if (!word || (word.from === word.to && !context.explicit))
                return null

              const allSQLCompletions = getAllSQLCompletions()

              return {
                from: word.from,
                options: allSQLCompletions.map((keyword) => ({
                  label: keyword,
                  type: 'keyword',
                  boost: 1,
                })),
              }
            },
          ],
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && onChangeRef.current) {
            const newValue = update.state.doc.toString()
            onChangeRef.current(newValue)
          }
        }),
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
      ],
    })

    // Create editor view
    const view = new EditorView({
      state,
      parent: editorRef.current,
    })

    viewRef.current = view
    setIsReady(true)

    // Cleanup on unmount
    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, []) // Run only once on mount

  // Update content when initialValue changes (only if editor is ready)
  useEffect(() => {
    if (viewRef.current && isReady && initialValue !== viewRef.current.state.doc.toString()) {
      const transaction = viewRef.current.state.update({
        changes: {
          from: 0,
          to: viewRef.current.state.doc.length,
          insert: initialValue,
        },
      })
      viewRef.current.dispatch(transaction)
    }
  }, [initialValue, isReady])

  return (
    <div className="editor-container">
      <div ref={editorRef} className="editor" />
      {!readOnly && (
        <div className="editor-hint">
          <span className="editor-hint-text">
            Press <kbd>⌘ Enter</kbd> (Mac) or <kbd>Ctrl Enter</kbd> (Windows) to execute query
          </span>
        </div>
      )}
    </div>
  )
}
