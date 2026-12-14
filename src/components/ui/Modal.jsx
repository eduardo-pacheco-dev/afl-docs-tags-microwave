import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon.jsx';

function Modal({ open, title, label, onClose, children, footer, className = '' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="cds--modal is-visible"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={'cds--modal-container ' + className}>
        <div className="cds--modal-header">
          {label ? <p className="cds--modal-header__label">{label}</p> : null}
          <h2 className="cds--modal-header__heading">{title}</h2>
          <button type="button" className="cds--modal-close" aria-label="Fechar" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="cds--modal-content">{children}</div>
        {footer ? <div className="cds--modal-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}


export { Modal };
