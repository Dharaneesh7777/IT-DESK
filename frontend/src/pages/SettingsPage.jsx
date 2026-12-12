import { Activity, Globe, RefreshCw, Database } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

export default function SettingsPage({
  backendStatus,
  healthData,
  onCheckHealth,
  isCheckingHealth,
}) {
  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">
            Backend API connectivity and IT DESK environment diagnostics.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCheckHealth}
            disabled={isCheckingHealth}
          >
            <RefreshCw size={16} className={isCheckingHealth ? 'spin' : ''} />
            Test Connection
          </button>
        </div>
      </div>

      <div className="settings-grid">
        <div className="card settings-card">
          <div className="settings-card-header">
            <Globe size={18} />
            <h2 className="card-title">API Configuration</h2>
          </div>
          <dl className="settings-list">
            <div className="settings-row">
              <dt>API Base URL</dt>
              <dd>
                <code>{API_BASE_URL}</code>
              </dd>
            </div>
            <div className="settings-row">
              <dt>Connection Status</dt>
              <dd>
                <span
                  className={`badge ${
                    backendStatus === 'connected' ? 'badge-status-resolved' : 'badge-priority-critical'
                  }`}
                >
                  {backendStatus === 'connected' ? 'Connected' : 'Disconnected'}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="card settings-card">
          <div className="settings-card-header">
            <Activity size={18} />
            <h2 className="card-title">Backend Health</h2>
          </div>
          <dl className="settings-list">
            <div className="settings-row">
              <dt>Service Name</dt>
              <dd>{healthData?.service || 'Unavailable'}</dd>
            </div>
            <div className="settings-row">
              <dt>Health Status</dt>
              <dd>{healthData?.status || 'Unavailable'}</dd>
            </div>
            <div className="settings-row">
              <dt>Database</dt>
              <dd className="inline-icon-text">
                <Database size={14} />
                <span>{healthData?.database || 'Disconnected'} (SQLite)</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
