const PRIORITY_CLASS = {
  Low: 'badge-priority-low',
  Medium: 'badge-priority-medium',
  High: 'badge-priority-high',
  Critical: 'badge-priority-critical',
};

const STATUS_CLASS = {
  Open: 'badge-status-open',
  'In Progress': 'badge-status-progress',
  Resolved: 'badge-status-resolved',
  Closed: 'badge-status-closed',
};

const ASSET_STATUS_CLASS = {
  Available: 'badge-asset-available',
  Assigned: 'badge-asset-assigned',
  Maintenance: 'badge-asset-maintenance',
  Retired: 'badge-asset-retired',
};

export function PriorityBadge({ priority }) {
  const cls = PRIORITY_CLASS[priority] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{priority}</span>;
}

export function StatusBadge({ status }) {
  const cls = STATUS_CLASS[status] || 'badge-neutral';
  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}

export function AssetStatusBadge({ status }) {
  const cls = ASSET_STATUS_CLASS[status] || 'badge-neutral';
  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}
