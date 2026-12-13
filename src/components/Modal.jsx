import React, { useEffect, useRef } from 'react';

/**
 * Reusable accessible Modal component matching AETHER dark-glass fantasy theme.
 * Supports ESC key dismissal, backdrop click dismissal, and initial focus management via useRef.
 */
export const Modal = ({ isOpen, onClose, title, icon = '🔮', children, footer }) => {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    if (closeBtnRef.current) {
      closeBtnRef.current.focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="aether-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aether-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="aether-modal-card">
        <div className="aether-modal-header">
          <h3 id="aether-modal-title" className="aether-modal-title">
            <span>{icon}</span> {title}
          </h3>
          <button
            ref={closeBtnRef}
            type="button"
            className="aether-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="aether-modal-body">{children}</div>

        {footer && <div className="aether-modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;
