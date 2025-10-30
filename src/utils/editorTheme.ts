import { EditorView } from '@codemirror/view'
import { Extension } from '@codemirror/state'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

/**
 * Apple-style light theme for CodeMirror
 * Minimalist design with subtle colors and SF Mono font
 */
export const appleTheme = EditorView.theme(
  {
    '&': {
      color: '#1d1d1f',
      backgroundColor: '#ffffff',
      fontSize: '14px',
      fontFamily:
        '"JetBrains Mono", "Fira Code", "Consolas", "Monaco", "Courier New", monospace',
    },
    '.cm-content': {
      caretColor: '#0071e3',
      padding: '16px 0',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#0071e3',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: '#d4e4f7 !important',
    },
    '.cm-activeLine': {
      backgroundColor: '#f5f5f7',
    },
    // Remove active line highlight when there's a selection on that line
    '&.cm-focused:has(.cm-selectionBackground) .cm-activeLine': {
      backgroundColor: 'transparent',
    },
    '.cm-selectionMatch': {
      backgroundColor: '#ffe8b3',
    },
    '.cm-gutters': {
      backgroundColor: '#f5f5f7',
      color: '#86868b',
      border: 'none',
      borderRight: '1px solid #d2d2d7',
      fontFamily:
        '"JetBrains Mono", "Fira Code", "Consolas", "Monaco", "Courier New", monospace',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#e8e8ed',
      color: '#1d1d1f',
    },
    '.cm-foldPlaceholder': {
      backgroundColor: '#d2d2d7',
      border: 'none',
      color: '#6e6e73',
    },
    '.cm-tooltip': {
      border: '1px solid #d2d2d7',
      backgroundColor: '#ffffff',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
      borderRadius: '8px',
    },
    '.cm-tooltip-autocomplete': {
      '& > ul > li[aria-selected]': {
        backgroundColor: '#0071e3',
        color: '#ffffff',
      },
    },
    '.cm-line': {
      padding: '0 16px',
    },
  },
  { dark: false }
)

/**
 * Syntax highlighting for SQL with Monokai Pro Light colors
 * Based on Monokai Extended Light theme
 */
export const appleSyntaxHighlighting = syntaxHighlighting(
  HighlightStyle.define([
    { tag: t.keyword, color: '#f9005a', fontWeight: '600' }, // SQL keywords: SELECT, FROM, WHERE - magenta/pink
    {
      tag: [t.name, t.deleted, t.character, t.propertyName, t.macroName],
      color: '#49483e', // foreground color
    },
    { tag: [t.function(t.variableName), t.labelName], color: '#679c00' }, // functions - green
    {
      tag: [t.color, t.constant(t.name), t.standard(t.name)],
      color: '#684d99', // constants - purple
    },
    { tag: [t.definition(t.name), t.separator], color: '#49483e' },
    {
      tag: [
        t.typeName,
        t.className,
        t.number,
        t.changed,
        t.annotation,
        t.modifier,
        t.self,
        t.namespace,
      ],
      color: '#684d99', // numbers and types - purple
    },
    {
      tag: [
        t.operator,
        t.operatorKeyword,
        t.url,
        t.escape,
        t.regexp,
        t.link,
        t.special(t.string),
      ],
      color: '#f9005a', // operators - magenta/pink
    },
    { tag: [t.meta, t.comment], color: '#75715e', fontStyle: 'italic' }, // comments - muted brown
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.link, color: '#0089b3', textDecoration: 'underline' }, // links - teal
    { tag: t.heading, fontWeight: 'bold', color: '#49483e' },
    { tag: [t.atom, t.bool, t.special(t.variableName)], color: '#684d99' }, // booleans - purple
    { tag: [t.processingInstruction, t.string, t.inserted], color: '#998f2f' }, // strings - olive
    { tag: t.invalid, color: '#ff3b30' }, // errors in bright red
  ])
)

/**
 * Complete Apple-style theme extension
 */
export const appleThemeExtension: Extension = [
  appleTheme,
  appleSyntaxHighlighting,
]
