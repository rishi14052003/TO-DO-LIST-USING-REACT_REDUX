import React, { useEffect, useRef } from 'react';

export default function DeleteConfirmModal({ onConfirm, onCancel }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={dialogRef} className="delete-dialog" aria-labelledby="delete-question" onCancel={onCancel}>
      <p id="delete-question">Are you sure you want to delete this task?</p>
      <div className="dialog-actions">
        <button onClick={onCancel} autoFocus>No</button>
        <button onClick={onConfirm}>Yes</button>
      </div>
    </dialog>
  );
}
