import { useState, useRef, useEffect } from "react";
import { QueryResult } from "../../types";
import "./ResultsPanel.css";

interface ResultsPanelProps {
  /** Query result to display */
  result?: QueryResult | null;
  /** Loading state */
  isLoading?: boolean;
}

type ViewMode = "raw" | "table";

/**
 * Panel for displaying SQL query results with Raw/Table view toggle
 * Shows columns, rows, execution time, and handles empty/error states
 */
export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  result,
  isLoading = false,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [tableFontSize, setTableFontSize] = useState<number>(12);
  const rawContentRef = useRef<HTMLPreElement>(null);
  const tableRefsArray = useRef<(HTMLTableElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset viewMode to table when new result arrives
  useEffect(() => {
    if (result) {
      setViewMode("table");
    }
  }, [result]);

  // Calculate adaptive font size based on content width
  useEffect(() => {
    const calculateFontSize = () => {
      // Skip calculation for raw view (uses fixed 12px)
      if (viewMode === "raw") {
        return;
      }

      // Table view uses adaptive font sizing
      const container = containerRef.current;
      if (!container) return;

      // Get all valid table refs
      const tables = tableRefsArray.current.filter(
        (table): table is HTMLTableElement => table !== null,
      );
      if (tables.length === 0) return;

      // Font size range: min 4px, max 12px
      const MIN_FONT = 4;
      const MAX_FONT = 12;

      // Temporarily set white-space: nowrap for accurate width measurement
      tables.forEach((table) => {
        const cells = table.querySelectorAll("td, th");
        cells.forEach((cell) => {
          (cell as HTMLElement).style.whiteSpace = "nowrap";
        });
      });

      // Measure maximum scrollWidth across all tables
      const maxContentWidth = Math.max(
        ...tables.map((table) => table.scrollWidth),
      );
      const containerWidth = container.clientWidth;

      // Calculate optimal font size
      let newFontSize: number;
      if (maxContentWidth <= containerWidth) {
        // Content fits, use maximum font size
        newFontSize = MAX_FONT;
      } else {
        // Content doesn't fit, scale down proportionally
        const ratio = containerWidth / maxContentWidth;
        const calculatedSize = MAX_FONT * ratio;
        // Round to whole pixels and clamp to min/max range
        newFontSize = Math.round(
          Math.max(MIN_FONT, Math.min(MAX_FONT, calculatedSize)),
        );
      }

      // Apply the calculated font size
      setTableFontSize(newFontSize);

      // Restore white-space: normal for word wrapping
      tables.forEach((table) => {
        const cells = table.querySelectorAll("td, th");
        cells.forEach((cell) => {
          (cell as HTMLElement).style.whiteSpace = "normal";
        });
      });
    };

    // Delay calculation to allow DOM to render
    const timeoutId = setTimeout(calculateFontSize, 150);

    // Recalculate on window resize
    const handleResize = () => calculateFontSize();
    window.addEventListener("resize", handleResize);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", handleResize);
    };
  }, [result, viewMode]);

  // Loading state
  if (isLoading) {
    return (
      <div className="results-panel">
        <div className="results-empty">
          <div className="loading-spinner" />
          <p>Executing query...</p>
        </div>
      </div>
    );
  }

  // No results yet
  if (!result) {
    return (
      <div className="results-panel">
        <div className="results-empty">
          <p className="empty-text">No results yet</p>
          <p className="empty-hint">Execute a query to see results here</p>
        </div>
      </div>
    );
  }

  // Error state
  if (result.error) {
    return (
      <div className="results-panel">
        <div className="results-header">
          <div className="results-info">
            {result.executionTime !== undefined && (
              <span className="info-item">
                <strong>{result.executionTime}ms</strong> execution time
              </span>
            )}
          </div>
        </div>
        <div className="results-error">
          <div className="error-icon">⚠</div>
          <h3>Query Error</h3>
          <pre className="error-message">{result.error}</pre>
          {result.rawOutput && (
            <details className="error-details">
              <summary>Server Output</summary>
              <pre className="raw-output">{result.rawOutput}</pre>
            </details>
          )}
        </div>
      </div>
    );
  }

  // Success state with data
  const tablesCount = result.tables?.length || 0;
  const hasRawOutput = !!result.rawOutput;

  return (
    <div className="results-panel">
      <div className="results-header">
        <div className="results-info">
          {tablesCount > 0 && (
            <span className="info-item">
              <strong>{tablesCount}</strong>{" "}
              {tablesCount === 1 ? "result" : "results"}
            </span>
          )}
          {result.executionTime !== undefined && (
            <span className="info-item">
              <strong>{result.executionTime}ms</strong> execution time
            </span>
          )}
        </div>
        {hasRawOutput && (
          <button
            className="btn view-mode-toggle"
            onClick={() => setViewMode(viewMode === "raw" ? "table" : "raw")}
          >
            {viewMode === "raw" ? "Table View" : "Raw View"}
          </button>
        )}
      </div>

      {viewMode === "raw" ? (
        // Raw View - показываем сырой вывод как есть
        <div className="results-text-output" ref={containerRef}>
          {hasRawOutput ? (
            <pre className="raw-output" ref={rawContentRef}>
              {result.rawOutput}
            </pre>
          ) : (
            <>
              <p className="empty-text">Query executed successfully</p>
              <p className="empty-hint">No output</p>
            </>
          )}
        </div>
      ) : (
        // Table View - рендерим все таблицы
        <div className="results-tables-container" ref={containerRef}>
          {result.tables && result.tables.length > 0 ? (
            result.tables.map((block, blockIndex) => (
              <div key={blockIndex} className="result-block">
                {blockIndex > 0 && <hr className="table-separator" />}

                {block.type === "table" && block.columns && block.rows ? (
                  <div className="results-table-wrapper">
                    <table
                      className="results-table"
                      ref={(el) => {
                        tableRefsArray.current[blockIndex] = el;
                      }}
                      style={{
                        fontSize: `${tableFontSize}px`,
                      }}
                    >
                      <thead>
                        <tr>
                          <th className="row-number-header">#</th>
                          {block.columns.map((column, colIndex) => (
                            <th key={colIndex}>
                              <div className="column-header">
                                <span className="column-name">
                                  {column.name}
                                </span>
                                {column.type && (
                                  <span className="column-type">
                                    {column.type}
                                  </span>
                                )}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {block.rows.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            <td className="row-number">{rowIndex + 1}</td>
                            {block.columns!.map((column, colIndex) => (
                              <td key={colIndex}>
                                {formatCellValue(row[column.name])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="table-info">
                      {block.rows.length}{" "}
                      {block.rows.length === 1 ? "row" : "rows"}
                    </div>
                  </div>
                ) : (
                  <pre className="text-block">{block.text}</pre>
                )}
              </div>
            ))
          ) : (
            <div className="results-empty">
              <p className="empty-text">No results</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Format cell value for display
 */
function formatCellValue(value: unknown): string {
  if (value === null) return "NULL";
  if (value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
