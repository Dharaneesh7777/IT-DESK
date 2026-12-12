import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

const CATEGORIES = [
  'Hardware',
  'Software',
  'Network',
  'Access & Security',
  'Email & Collaboration',
  'Other',
];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function UserCreateTicketPage({ onSubmit, isSubmitting, onCancel }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Hardware');
  const [priority, setPriority] = useState('Medium');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!title.trim()) {
      setValidationError('Please enter a subject for your support ticket.');
      return;
    }
    if (!description.trim()) {
      setValidationError('Please describe the issue you are experiencing.');
      return;
    }

    const ok = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
    });

    if (ok) {
      setTitle('');
      setDescription('');
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Create Support Ticket</h1>
          <p className="page-subtitle">
            Submit a new request to the IT Service Desk. Our team will review and respond promptly.
          </p>
        </div>
      </div>

      <div className="card user-form-card">
        <form onSubmit={handleSubmit} className="modal-form">
          {validationError && (
            <div className="form-error-banner" role="alert">
              {validationError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="user-ticket-subject" className="form-label">
              Subject <span className="required-mark">*</span>
            </label>
            <input
              id="user-ticket-subject"
              type="text"
              className="form-input"
              placeholder="e.g., Unable to connect to corporate VPN"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="user-ticket-category" className="form-label">
                Category <span className="required-mark">*</span>
              </label>
              <select
                id="user-ticket-category"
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
              <label htmlFor="user-ticket-priority" className="form-label">
                Priority <span className="required-mark">*</span>
              </label>
              <select
                id="user-ticket-priority"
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

          <div className="form-group">
            <label htmlFor="user-ticket-desc" className="form-label">
              Description <span className="required-mark">*</span>
            </label>
            <textarea
              id="user-ticket-desc"
              className="form-textarea"
              rows={5}
              placeholder="Include any error messages, affected software/device, and when the issue started..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
              Submit Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
