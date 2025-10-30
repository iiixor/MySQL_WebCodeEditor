import { useState, useEffect } from 'react'
import { ServerSettings, DEFAULT_SERVER_SETTINGS } from '../../types'
import './Settings.css'

interface SettingsProps {
  /** Whether the modal is open */
  isOpen: boolean
  /** Callback to close the modal */
  onClose: () => void
  /** Current settings */
  settings: ServerSettings
  /** Callback when settings are saved */
  onSave: (settings: ServerSettings) => void
}

/**
 * Settings modal for configuring MySQL API server connection
 */
export const Settings: React.FC<SettingsProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [formData, setFormData] = useState<ServerSettings>(settings)

  // Update form when settings change
  useEffect(() => {
    setFormData(settings)
  }, [settings])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onClose()
  }

  const handleReset = () => {
    setFormData(DEFAULT_SERVER_SETTINGS)
  }

  const handleChange = (field: keyof ServerSettings, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Server Settings</h2>
          <button
            type="button"
            className="close-button"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="apiUrl">
                API Server URL
                <span className="label-hint">Full URL to your MySQL API server</span>
              </label>
              <input
                type="url"
                id="apiUrl"
                value={formData.apiUrl}
                onChange={(e) => handleChange('apiUrl', e.target.value)}
                placeholder="http://localhost:8080"
                pattern="https?://.+"
                title="Must be a valid HTTP or HTTPS URL"
                required
              />
              <small className="field-help">
                Example: http://localhost:8080 or https://api.example.com
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="timeout">
                Request Timeout (ms)
                <span className="label-hint">Maximum query execution time</span>
              </label>
              <input
                type="number"
                id="timeout"
                value={formData.timeout || 30000}
                onChange={(e) => handleChange('timeout', parseInt(e.target.value))}
                placeholder="30000"
                min="1000"
                max="300000"
              />
            </div>

            <div className="info-box">
              <strong>Note:</strong> Settings are saved in your browser's local storage.
              Queries will be sent to: <code>{formData.apiUrl}/api/v1/execute</code>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
            >
              Reset to Defaults
            </button>
            <div className="footer-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
