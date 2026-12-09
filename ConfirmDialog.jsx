import React, { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useApp } from "../../context/AppContext";

export function ConfirmDialog() {
  const { confirmState, closeConfirmation } = useApp();
  const confirmBtnRef = useRef(null);

  useEffect(() => {
    if (!confirmState) return undefined;
    confirmBtnRef.current?.focus();
    const onKey = e => {
      if (e.key === "Escape") closeConfirmation();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmState, closeConfirmation]);

  if (!confirmState) return null;

  return (
    <div className="modal-backdrop" role="presentation" onClick={closeConfirmation}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-wrap">
            <AlertTriangle size={18} className="modal-icon" />
            <h3 id="confirm-dialog-title">{confirmState.title}</h3>
          </div>
          <button className="b icon-button" aria-label="Close" onClick={closeConfirmation}>
            <X size={16} />
          </button>
        </div>
        <p className="modal-body">{confirmState.message}</p>
        <div className="modal-actions">
          <button className="b" onClick={closeConfirmation}>
            {confirmState.cancelLabel || "Cancel"}
          </button>
          <button
            ref={confirmBtnRef}
            className={`b ${confirmState.tone === "dg" ? "danger-btn" : "p"}`}
            onClick={() => {
              confirmState.onConfirm?.();
              closeConfirmation();
            }}
          >
            {confirmState.confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
