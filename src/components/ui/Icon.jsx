import React from 'react';

const ICONS = {
  add: <path d="M17 15V8h-2v7H8v2h7v7h2v-7h7v-2z" />,
  close: <path d="M24 9.321 22.679 8 16 14.679 9.321 8 8 9.321 14.679 16 8 22.679 9.321 24 16 17.321 22.679 24 24 22.679 17.321 16z" />,
  search: <path d="M29 27.586l-7.552-7.552a11.018 11.018 0 1 0-1.414 1.414L27.586 29zM4 13a9 9 0 1 1 9 9 9.01 9.01 0 0 1-9-9z" />,
  edit: <path d="M2 26h28v2H2zM25.4 9c.8-.8.8-2 0-2.8l-3.6-3.6c-.8-.8-2-.8-2.8 0l-15 15V24h6.4l15-15zm-5-5L24 7.6l-3 3L17.4 7l3-3zM6 22v-3.6l10-10 3.6 3.6-10 10H6z" />,
  trash: (
    <g>
      <path d="M12 12h2v12h-2zM18 12h2v12h-2z" />
      <path d="M4 6v2h2v20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8h2V6zm4 22V8h16v20z" />
      <path d="M16 2h-4a2 2 0 0 0-2 2v2h2V4h4v2h2V4a2 2 0 0 0-2-2z" />
    </g>
  ),
  view: (
    <g>
      <path d="M30.94 15.66A16.69 16.69 0 0 0 16 5 16.69 16.69 0 0 0 1.06 15.66a1 1 0 0 0 0 .68A16.69 16.69 0 0 0 16 27a16.69 16.69 0 0 0 14.94-10.66 1 1 0 0 0 0-.68zM16 25c-5.3 0-10.9-3.93-12.93-9C5.1 10.93 10.7 7 16 7s10.9 3.93 12.93 9C26.9 21.07 21.3 25 16 25z" />
      <path d="M16 10a6 6 0 1 0 6 6 6 6 0 0 0-6-6zm0 10a4 4 0 1 1 4-4 4 4 0 0 1-4 4z" />
    </g>
  ),
  warning: (
    <g>
      <path d="M16 2a14 14 0 1 0 14 14A14 14 0 0 0 16 2zm0 26a12 12 0 1 1 12-12 12 12 0 0 1-12 12z" />
      <path d="M15 9h2v10h-2zM15 21h2v2h-2z" />
    </g>
  ),
  check: (
    <g>
      <path d="M16 2a14 14 0 1 0 14 14A14 14 0 0 0 16 2zm0 26a12 12 0 1 1 12-12 12 12 0 0 1-12 12z" />
      <path d="M13 20.6l-4.3-4.3-1.4 1.4 5.7 5.7 12-12-1.4-1.4z" />
    </g>
  ),
  broadcast: (
    <g>
      <circle cx="16" cy="24" r="2" />
      <path d="M16 20a4 4 0 0 1 4 4h2a6 6 0 0 0-6-6z" />
      <path d="M16 14a10 10 0 0 1 10 10h2A12 12 0 0 0 16 12z" />
      <path d="M16 8A16 16 0 0 1 32 24h-2A14 14 0 0 0 16 10z" />
    </g>
  ),
  arrowUpRight: (
    <g>
      <path d="M10 6v2h12.59L6 24.59 7.41 26 24 9.41V22h2V6H10z" />
    </g>
  ),
  download: (
    <g>
      <path d="M17 4h-2v15.17l-5.59-5.58L8 15l8 8 8-8-1.41-1.41L17 19.17V4z" />
      <path d="M4 26h24v2H4z" />
    </g>
  ),
  refresh: (
    <g transform="translate(4 4)">
      <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
    </g>
  ),
  renew: (
    <g>
      <path d="M12 10H6.78A11 11 0 0127 16h-2A9 9 0 008.32 12H12zM20 22h5.22A11 11 0 015 16h2a9 9 0 0016.68 4H20z" />
      <path d="M11 6v8H3V12h6V6zM29 20v2h-6v6h-2v-8z" />
    </g>
  ),
  details: (
    <g>
      <path d="M16 4H6v24h20V14zm0 2.83L23.17 14H16zM8 26V6h6v10h10v10z" />
      <path d="M11 18h10v2H11zM11 22h7v2h-7z" />
    </g>
  ),
  overflow: (
    <g>
      <circle cx="16" cy="8" r="2" />
      <circle cx="16" cy="16" r="2" />
      <circle cx="16" cy="24" r="2" />
    </g>
  ),
  settings: (
    <g>
      <path d="M4 9h9v2H4zM19 9h9v2h-9z" />
      <circle cx="16" cy="10" r="3" />
      <path d="M4 21h9v2H4zM19 21h9v2h-9z" />
      <circle cx="10" cy="22" r="3" />
    </g>
  ),
  back: <path d="M10 6l-6 6 6 6 1.41-1.41L7.83 13H26v-2H7.83l3.58-3.59z" />,
};

function Icon({ name, size = 20, className = '' }) {
  return (
    <svg
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {ICONS[name] || null}
    </svg>
  );
}


export { Icon };
