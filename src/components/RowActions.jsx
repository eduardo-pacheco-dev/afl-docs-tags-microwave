import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './ui/Icon.jsx';

// ---------------------------------------------------------------------------
// Ações da linha (menu suspenso)
// ---------------------------------------------------------------------------

function RowActions({ badge, onView, onDetails, onEdit, onDuplicate, onExport, onDelete }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (menuRef.current && menuRef.current.contains(event.target)) return;
      if (triggerRef.current && triggerRef.current.contains(event.target)) return;
      setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        if (triggerRef.current) triggerRef.current.focus();
      }
    };
    const closeMenu = () => setOpen(false);

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', closeMenu);
    window.addEventListener('scroll', closeMenu, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
    };
  }, [open]);

  function toggleMenu() {
    if (open) {
      setOpen(false);
      return;
    }

    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 232;
    const menuHeight = 200;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top = spaceBelow >= menuHeight + 8
      ? rect.bottom + 4
      : Math.max(8, rect.top - menuHeight - 4);
    const left = Math.min(
      window.innerWidth - menuWidth - 8,
      Math.max(8, rect.right - menuWidth)
    );

    setPosition({ top, left });
    setOpen(true);
  }

  function run(action) {
    setOpen(false);
    action();
  }

  return (
    <div className="row-actions">
      <button
        ref={triggerRef}
        type="button"
        className="cds--btn cds--btn--ghost row-actions__trigger"
        title="Ações"
        aria-label={'Ações do crachá de ' + (badge.site || '')}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggleMenu}
      >
        <Icon name="overflow" size={18} />
      </button>

      {open ? createPortal(
        <div
          ref={menuRef}
          className="row-menu"
          role="menu"
          aria-label={'Ações do crachá de ' + (badge.site || '')}
          style={{ top: position.top, left: position.left }}
        >
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onView(badge))}>
            <Icon name="view" size={16} />
            <span>Visualizar / Imprimir</span>
          </button>
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onDetails(badge))}>
            <Icon name="details" size={16} />
            <span>Detalhes</span>
          </button>
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onEdit(badge))}>
            <Icon name="edit" size={16} />
            <span>Editar</span>
          </button>
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onDuplicate(badge))}>
            <Icon name="copy" size={16} />
            <span>Duplicar</span>
          </button>
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onExport(badge))}>
            <Icon name="download" size={16} />
            <span>Exportar Excel</span>
          </button>
          <div className="row-menu__sep" role="separator" />
          <button
            type="button"
            role="menuitem"
            className="row-menu__item row-menu__item--danger"
            onClick={() => run(() => onDelete(badge))}
          >
            <Icon name="trash" size={16} />
            <span>Excluir</span>
          </button>
        </div>,
        document.body
      ) : null}
    </div>
  );
}


export { RowActions };
