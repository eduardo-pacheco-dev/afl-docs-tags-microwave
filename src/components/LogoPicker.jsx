import React from 'react';
import { Icon } from './ui/Icon.jsx';
import { PREDEFINED_LOGOS, logoOptionsFor } from '../domain/settings.js';

// ---------------------------------------------------------------------------
// Configurações
// ---------------------------------------------------------------------------

function LogoInlinePicker({ label, category, nameKey, logoKey, settings, onSelect }) {
  const options = logoOptionsFor(category, settings);
  const selected = settings[logoKey] || '';
  return (
    <div className="logo-inline-picker">
      <div className="logo-inline-picker__label">{label}</div>
      <div className="logo-inline-picker__options">
        {options.map((option, index) => {
          const isSelected = selected === option.image;
          return (
            <button
              key={category + '-inline-' + index}
              type="button"
              className={'logo-inline-option' + (isSelected ? ' is-selected' : '')}
              onClick={() => onSelect(logoKey, option.image, nameKey, option.name)}
              aria-pressed={isSelected}
              title={option.name}
            >
              <span className="logo-inline-option__thumb">
                <img src={option.image} alt={option.name} className="logo-inline-option__image" />
              </span>
              <span className="logo-inline-option__name">{option.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LogoPicker({ title, hint, category, nameKey, logoKey, draft, onChange, onUpload, onRemoveCustom }) {
  const options = logoOptionsFor(category, draft);
  const selected = draft[logoKey] || '';
  return (
    <div className="logo-picker">
      <div className="logo-picker__head">
        <div>
          <p className="logo-picker__title">{title}</p>
          {hint ? <p className="logo-picker__hint">{hint}</p> : null}
        </div>
        <label className="cds--btn cds--btn--tertiary cds--btn--sm logo-picker__upload">
          <input
            type="file"
            accept="image/*"
            className="logo-picker__file"
            onChange={(event) => {
              const file = event.target.files && event.target.files[0];
              if (file) onUpload(category, nameKey, logoKey, file);
              event.target.value = '';
            }}
          />
          <Icon name="add" size={16} />
          <span>Adicionar imagem</span>
        </label>
      </div>

      <div className="logo-picker__grid" role="radiogroup" aria-label={title}>
        {options.map((option, index) => {
          const isSelected = selected === option.image;
          const isCustom = index >= (PREDEFINED_LOGOS[category] || []).length;
          return (
            <div key={category + '-' + index + '-' + option.name} className={'logo-choice' + (isSelected ? ' is-selected' : '')}>
              <button
                type="button"
                className="logo-choice__button"
                onClick={() => {
                  onChange(logoKey, option.image);
                  if (option.name && !String(draft[nameKey] || '').trim()) onChange(nameKey, option.name);
                }}
                aria-pressed={isSelected}
                aria-label={'Selecionar logo ' + option.name}
                title={option.name}
              >
                <span className="logo-choice__thumb">
                  <img src={option.image} alt={option.name} className="logo-choice__image" />
                </span>
                <span className="logo-choice__name">{option.name}</span>
              </button>
              {isCustom ? (
                <button
                  type="button"
                  className="logo-choice__remove"
                  aria-label={'Remover logo ' + option.name}
                  title="Remover"
                  onClick={() => onRemoveCustom(category, option.image, logoKey)}
                >
                  <Icon name="close" size={14} />
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="logo-picker__footer">
        <span className="logo-picker__meta">{options.length} opção(ões) disponível(is)</span>
        {selected ? (
          <button type="button" className="cds--btn cds--btn--ghost cds--btn--sm" onClick={() => onChange(logoKey, '')}>
            Remover seleção
          </button>
        ) : null}
      </div>
    </div>
  );
}


export { LogoInlinePicker, LogoPicker };
