import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';

const ASSET_TYPES = ['Laptop', 'Desktop', 'Monitor', 'Server', 'Network Device', 'Mobile Device', 'Peripheral', 'Software License'];
const DEPARTMENTS = ['Engineering', 'IT Operations', 'Finance', 'Human Resources', 'Sales', 'Marketing', 'Support', 'Executive'];
const ASSET_STATUSES = ['Available', 'Assigned', 'Maintenance', 'Retired'];

export default function AssetFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialAsset = null,
  isSubmitting = false,
}) {
  const isEditing = Boolean(initialAsset);

  const [assetName, setAssetName] = useState(initialAsset?.asset_name || '');
  const [assetType, setAssetType] = useState(initialAsset?.asset_type || 'Laptop');
  const [serialNumber, setSerialNumber] = useState(initialAsset?.serial_number || '');
  const [assignedTo, setAssignedTo] = useState(initialAsset?.assigned_to || '');
  const [department, setDepartment] = useState(initialAsset?.department || 'Engineering');
  const [status, setStatus] = useState(initialAsset?.status || 'Available');
  const [purchaseDate, setPurchaseDate] = useState(
    initialAsset?.purchase_date || new Date().toISOString().slice(0, 10)
  );
  const [validationError, setValidationError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!assetName.trim()) {
      setValidationError('Please enter an asset name.');
      return;
    }
    if (!serialNumber.trim()) {
      setValidationError('Please enter a serial number.');
      return;
    }
    if (!department.trim()) {
      setValidationError('Please select a department.');
      return;
    }
    if (!purchaseDate.trim()) {
      setValidationError('Please select a purchase date.');
      return;
    }

    const payload = {
      asset_name: assetName.trim(),
      asset_type: assetType,
      serial_number: serialNumber.trim(),
      assigned_to: assignedTo.trim(),
      department: department.trim(),
      status,
      purchase_date: purchaseDate,
    };

    await onSubmit(payload);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="asset-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="asset-modal-title" className="modal-title">
              {isEditing ? 'Edit IT Asset' : 'Add New IT Asset'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update hardware assignment, department, or lifecycle status.'
                : 'Register a new hardware or infrastructure asset in IT DESK.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {validationError && (
            <div className="form-error-banner" role="alert">
              {validationError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="asset-name" className="form-label">
              Asset Name <span className="required-mark">*</span>
            </label>
            <input
              id="asset-name"
              type="text"
              className="form-input"
              placeholder="e.g., MacBook Pro 16 M3"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              maxLength={150}
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="asset-type" className="form-label">
                Asset Type <span className="required-mark">*</span>
              </label>
              <select
                id="asset-type"
                className="form-select"
                value={assetType}
                onChange={(e) => setAssetType(e.target.value)}
                disabled={isSubmitting}
              >
                {ASSET_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="asset-serial" className="form-label">
                Serial Number <span className="required-mark">*</span>
              </label>
              <input
                id="asset-serial"
                type="text"
                className="form-input"
                placeholder="e.g., SN-MBP-84920"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="asset-assigned" className="form-label">
                Assigned To
              </label>
              <input
                id="asset-assigned"
                type="text"
                className="form-input"
                placeholder="Leave blank if unassigned"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="asset-department" className="form-label">
                Department <span className="required-mark">*</span>
              </label>
              <select
                id="asset-department"
                className="form-select"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                disabled={isSubmitting}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="asset-status" className="form-label">
                Status <span className="required-mark">*</span>
              </label>
              <select
                id="asset-status"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={isSubmitting}
              >
                {ASSET_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="asset-purchase-date" className="form-label">
                Purchase Date <span className="required-mark">*</span>
              </label>
              <input
                id="asset-purchase-date"
                type="date"
                className="form-input"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="spin" />}
              {isEditing ? 'Save Changes' : 'Add Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
