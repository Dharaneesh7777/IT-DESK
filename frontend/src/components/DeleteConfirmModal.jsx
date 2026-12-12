import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function DeleteConfirmModal({
  isOpen,
  itemLabel = 'Item',
  itemName = '',
  onClose,
  onConfirm,
  isDeleting = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <div className="delete-header-title">
            <div className="delete-icon-wrap">
              <AlertTriangle size={20} />
            </div>
            <h2 id="delete-modal-title" className="modal-title">
              Delete {itemLabel}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p className="delete-message">
            Are you sure you want to permanently delete {itemLabel.toLowerCase()}{' '}
            <strong>&ldquo;{itemName}&rdquo;</strong>? This action cannot be undone.
          </p>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 size={16} className="spin" />}
            Delete {itemLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
