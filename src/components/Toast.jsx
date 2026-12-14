import React from 'react';
import { Icon } from './ui/Icon.jsx';

export function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.kind === 'error';

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      <div className={'toast' + (isError ? ' toast--error' : '')}>
        <span className="toast__icon">
          <Icon name={isError ? 'warning' : 'check'} size={20} />
        </span>
        <div className="toast__content">
          <p className="toast__title">{toast.title}</p>
          {toast.message ? <p className="toast__message">{toast.message}</p> : null}
        </div>
        <button type="button" className="toast__close" onClick={onClose} aria-label="Fechar aviso">
          <Icon name="close" size={16} />
        </button>
      </div>
    </div>
  );
}
