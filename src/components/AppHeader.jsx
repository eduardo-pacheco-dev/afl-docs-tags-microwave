import React from 'react';

export function AppHeader() {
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
    </header>
  );
}
