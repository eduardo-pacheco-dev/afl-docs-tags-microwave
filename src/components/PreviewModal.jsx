import React from 'react';
import { Modal } from './ui/Modal.jsx';
import { AppButton } from './ui/AppButton.jsx';
import { BadgePreview } from './BadgePreview.jsx';

export function PreviewModal({
  preview,
  previewBadge,
  previewBadgeA,
  previewBadgeB,
  previewEnd,
  settings,
  onClose,
  onChangeEnd,
  onEdit,
  onExport,
  onPrint,
  onPrintBoth,
}) {
  const label = previewBadge ? `${previewBadge.endLabel} · ${previewBadge.site}` : '';

  function handleEdit() {
    onClose();
    onEdit(preview);
  }

  return (
    <Modal
      open={Boolean(preview)}
      title="Pré-visualização do crachá"
      label={label}
      onClose={onClose}
      className="badge-preview-modal"
      footer={(
        <React.Fragment>
          <button type="button" className="cds--btn cds--btn--secondary" onClick={onClose}>
            Fechar
          </button>
          <button type="button" className="cds--btn cds--btn--tertiary" onClick={handleEdit}>
            Editar
          </button>
          <button type="button" className="cds--btn cds--btn--tertiary" onClick={() => onExport(preview)}>
            Exportar Excel
          </button>
          <button type="button" className="cds--btn cds--btn--primary" onClick={() => onPrint(previewBadge)}>
            Imprimir
          </button>
        </React.Fragment>
      )}
    >
      {preview ? (
        <React.Fragment>
          <div className="preview-toolbar">
            <p className="preview-toolbar__hint">
              Layout pronto para impressão em A4 paisagem. Confira os dados antes de imprimir.
            </p>
            <div className="preview-actions">
              <div className="end-switch" role="tablist" aria-label="Ponta do enlace">
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewEnd === 'A'}
                  className={'end-switch__btn' + (previewEnd === 'A' ? ' is-active' : '')}
                  onClick={() => onChangeEnd('A')}
                >
                  Ponta A
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewEnd === 'B'}
                  className={'end-switch__btn' + (previewEnd === 'B' ? ' is-active' : '')}
                  onClick={() => onChangeEnd('B')}
                >
                  Ponta B
                </button>
              </div>
              <AppButton kind="ghost" onClick={onPrintBoth}>Imprimir A e B</AppButton>
            </div>
          </div>
          <div className="badge-stage">
            <BadgePreview badge={previewBadge} id="badge-print" settings={settings} />
          </div>
          <div className="print-pair" aria-hidden="true">
            {previewBadgeA ? <BadgePreview badge={previewBadgeA} id="badge-print-a" settings={settings} /> : null}
            {previewBadgeB ? <BadgePreview badge={previewBadgeB} id="badge-print-b" settings={settings} /> : null}
          </div>
        </React.Fragment>
      ) : null}
    </Modal>
  );
}
