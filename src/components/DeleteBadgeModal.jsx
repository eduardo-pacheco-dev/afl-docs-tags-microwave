import React from 'react';
import { Modal } from './ui/Modal.jsx';
import { Icon } from './ui/Icon.jsx';

export function DeleteBadgeModal({ badge, busy, onClose, onConfirm }) {
  return (
    <Modal
      open={Boolean(badge)}
      title="Excluir crachá?"
      label="Ação irreversível"
      onClose={onClose}
      footer={(
        <React.Fragment>
          <button
            type="button"
            className="cds--btn cds--btn--secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="cds--btn cds--btn--danger"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Excluindo…' : 'Excluir crachá'}
          </button>
        </React.Fragment>
      )}
    >
      <div className="confirm-body">
        <span className="confirm-body__icon"><Icon name="warning" size={24} /></span>
        <div>
          <p>
            O crachá <strong>{badge ? badge.site : ''}</strong> será removido
            permanentemente.
          </p>
          <p>Essa ação não poderá ser desfeita.</p>
        </div>
      </div>
    </Modal>
  );
}
