import React from 'react';
import { Icon } from './Icon.jsx';

function AppButton({ kind = 'tertiary', icon, children, className = '', ...props }) {
  return (
    <button type="button" className={'cds--btn cds--btn--' + kind + ' app-btn ' + className} {...props}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <span>{children}</span>
    </button>
  );
}


export { AppButton };
