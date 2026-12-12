import { useState } from 'react';
import { X, Loader2, User } from 'lucide-react';

const CATEGORIES = ['Hardware', 'Software', 'Network', 'Access & Security', 'Email & Collaboration', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

export default function TicketFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialTicket = null,
  itStaff = [],
  isSubmitting = false,
}) {
  const isEditing = Boolean(initialTicket);

  const [title, setTitle] = useState(initialTicket?.title || '');
  const [description, setDescription] = useState(initialTicket?.description || '');
  const [category, setCategory] = useState(initialTicket?.category || 'Network');
  const [priority, setPriority] = useState(initialTicket?.priority || 'Medium');
  const [status, setStatus] = useState(initialTicket?.status || 'Open');
  const [assignedTo, setAssignedTo] = useState(initialTicket?.assigned_to || '');
  const [itNotes, setItNotes] = useState(initialTicket?.it_notes || '');
  const [validationError, setValidationError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!title.trim()) {
      setValidationError('Please enter a ticket title.');
      return;
    }
    if (title.trim().length > 200) {
      setValidationError('Title cannot exceed 200 characters.');
      return;
    }
    if (!description.trim()) {
      setValidationError('Please enter a ticket description.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      priority,
      ...(isEditing
        ? {
            status,
            assigned_to: assignedTo,
            it_notes: itNotes.trim(),
          }
        : {}),
    };

    await onSubmit(payload);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="ticket-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="ticket-modal-title" className="modal-title">
              {isEditing ? 'Manage Support Ticket' : 'Create New Ticket'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update status, priority, IT specialist assignment, and team updates.'
                : 'Log a new IT incident or service request.'}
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

          {isEditing && initialTicket?.created_by_name && (
            <div className="ticket-submitter-banner">
              <User size={15} />
              <span>
                Submitted by <strong>{initialTicket.created_by_name}</strong> (
                {initialTicket.created_by_email}) · {initialTicket.created_by_department}
              </span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="ticket-title" className="form-label">
              Title <span className="required-mark">*</span>
            </label>
            <input
              id="ticket-title"
              type="text"
              className="form-input"
              placeholder="e.g., VPN disconnects every 10 minutes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ticket-category" className="form-label">
                Category <span className="required-mark">*</span>
              </label>
              <select
                id="ticket-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isSubmitting}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ticket-priority" className="form-label">
                Priority <span className="required-mark">*</span>
              </label>
              <select
                id="ticket-priority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={isSubmitting}
              >
                {PRIORITIES.map((prio) => (
                  <option key={prio} value={prio}>
                    {prio}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isEditing && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="ticket-status" className="form-label">
                  Status
                </label>
                <select
                  id="ticket-status"
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={isSubmitting}
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="ticket-assigned" className="form-label">
                  Assign to IT Member
                </label>
                <select
                  id="ticket-assigned"
                  className="form-select"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Unassigned</option>
                  {itStaff.map((member) => (
                    <option key={member.id} value={member.name}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="ticket-description" className="form-label">
              Description <span className="required-mark">*</span>
            </label>
            <textarea
              id="ticket-description"
              className="form-textarea"
              rows={3}
              placeholder="Describe the issue..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          {isEditing && (
            <div className="form-group">
              <label htmlFor="ticket-it-notes" className="form-label">
                IT Team Updates (Visible to Employee)
              </label>
              <textarea
                id="ticket-it-notes"
                className="form-textarea"
                rows={3}
                placeholder="Share troubleshooting progress or resolution notes..."
                value={itNotes}
                onChange={(e) => setItNotes(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          )}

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
              {isEditing ? 'Save Changes' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
