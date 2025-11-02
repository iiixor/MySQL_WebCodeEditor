import { useState, useRef, useEffect } from "react";
import { Tab } from "../../types/tab";
import "./TabManager.css";

interface TabManagerProps {
  tabs: Tab[];
  activeTabId: string | null;
  onAddTab: () => void;
  onCloseTab: (id: string) => void;
  onSwitchTab: (id: string) => void;
  onRenameTab: (id: string, newTitle: string) => void;
}

export default function TabManager({
  tabs,
  activeTabId,
  onAddTab,
  onCloseTab,
  onSwitchTab,
  onRenameTab,
}: TabManagerProps) {
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when editing starts
  useEffect(() => {
    if (editingTabId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTabId]);

  const handleDoubleClick = (tab: Tab) => {
    setEditingTabId(tab.id);
    setEditingTitle(tab.title);
  };

  const handleRenameSubmit = (tabId: string) => {
    if (editingTitle.trim()) {
      onRenameTab(tabId, editingTitle.trim());
    }
    setEditingTabId(null);
    setEditingTitle("");
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, tabId: string) => {
    if (e.key === "Enter") {
      handleRenameSubmit(tabId);
    } else if (e.key === "Escape") {
      setEditingTabId(null);
      setEditingTitle("");
    }
  };

  return (
    <div className="tab-manager">
      <div className="tab-list">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`tab ${tab.id === activeTabId ? "tab--active" : ""} ${tab.isInit ? "tab--init" : ""}`}
            onClick={() => onSwitchTab(tab.id)}
          >
            {editingTabId === tab.id ? (
              <input
                ref={inputRef}
                type="text"
                className="tab__rename-input"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onBlur={() => handleRenameSubmit(tab.id)}
                onKeyDown={(e) => handleRenameKeyDown(e, tab.id)}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <>
                <span
                  className="tab__title"
                  onDoubleClick={() => handleDoubleClick(tab)}
                >
                  {tab.title}
                </span>
                {tab.isDirty && (
                  <span
                    className="tab__dirty-indicator"
                    title="Unsaved changes"
                  >
                    ⚹
                  </span>
                )}
                {!tab.isInit && tabs.length > 1 && (
                  <button
                    className="tab__close-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseTab(tab.id);
                    }}
                    title="Close tab"
                    aria-label="Close tab"
                  >
                    ×
                  </button>
                )}
              </>
            )}
          </div>
        ))}
        <button
          className="tab-add-btn"
          onClick={onAddTab}
          title="New tab"
          aria-label="New tab"
        >
          +
        </button>
      </div>
    </div>
  );
}
