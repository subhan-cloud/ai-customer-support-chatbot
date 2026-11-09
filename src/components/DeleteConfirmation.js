function DeleteConfirmation({ isOpen, onCancel, onConfirm }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50">
      <h2>Delete conversation?</h2>
      <p>
        Are you sure you want to delete this conversation? This action cannot be
        undone.
      </p>
      <button onClick={onCancel}>Cancel</button>
      <button onClick={onConfirm}>Delete</button>
    </div>
  );
}

export default DeleteConfirmation;