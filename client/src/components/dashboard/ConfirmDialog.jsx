export default function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="dash-dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <div className="dash-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="dash-dialog-icon">!</div>
        <h3 id="confirm-title">{title}</h3>
        <p>{message}</p>
        <div className="dash-dialog-actions">
          <button type="button" className="dash-btn dash-btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="dash-btn dash-btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
