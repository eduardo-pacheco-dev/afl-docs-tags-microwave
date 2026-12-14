import React from 'react';
import { Icon } from './ui/Icon.jsx';

export function AppHeader({ view, onToggleSettings }) {
  const isSettings = view === 'settings';

  return (
    <header className="cds--header app-header">
      <a
        className="cds--header__name"
        href="#"
        onClick={(event) => event.preventDefault()}
        aria-label="AFL Engenharia"
      >
        <span>AFL Engenharia</span>
      </a>
      <nav className="app-header__nav" aria-label="Links úteis">
        <button
          type="button"
          className={'app-header__link app-header__button' + (isSettings ? ' is-active' : '')}
          onClick={onToggleSettings}
        >
          <Icon name={isSettings ? 'back' : 'settings'} size={14} />
          <span>{isSettings ? 'Crachás' : 'Configurações'}</span>
        </button>
      </nav>
    </header>
  );
}
