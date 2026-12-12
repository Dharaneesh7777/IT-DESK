import { Pencil, Trash2, HardDrive } from 'lucide-react';
import { AssetStatusBadge } from './StatusBadge';

export default function AssetTable({
  assets,
  onEdit,
  onDelete,
  emptyTitle = 'No assets found',
  emptySubtitle = 'Add a new IT asset or adjust your search filters.',
}) {
  if (!assets.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <HardDrive size={28} />
        </div>
        <h3 className="empty-state-title">{emptyTitle}</h3>
        <p className="empty-state-subtitle">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="tickets-table">
        <thead>
          <tr>
            <th>Asset</th>
            <th>Type</th>
            <th>Serial Number</th>
            <th>Assigned To</th>
            <th>Department</th>
            <th>Status</th>
            <th>Purchase Date</th>
            <th className="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>
                <div className="ticket-cell-main">
                  <span className="ticket-title">{asset.asset_name}</span>
                  <span className="ticket-id" title={asset.id}>
                    #{asset.id.slice(0, 8)}
                  </span>
                </div>
              </td>
              <td>
                <span className="category-chip">{asset.asset_type}</span>
              </td>
              <td>
                <code className="serial-code">{asset.serial_number}</code>
              </td>
              <td>{asset.assigned_to ? asset.assigned_to : <span className="muted-dash">Unassigned</span>}</td>
              <td>{asset.department}</td>
              <td>
                <AssetStatusBadge status={asset.status} />
              </td>
              <td className="td-date">{asset.purchase_date}</td>
              <td className="td-actions">
                <div className="action-buttons">
                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => onEdit(asset)}
                    title="Edit asset"
                    aria-label={`Edit ${asset.asset_name}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn icon-action-danger"
                    onClick={() => onDelete(asset)}
                    title="Delete asset"
                    aria-label={`Delete ${asset.asset_name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
