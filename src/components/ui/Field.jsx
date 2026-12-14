import React from 'react';

function Field({
  id, label, value, onChange, placeholder, required, error, mono, maxLength, help,
  type = 'text', min, max, step, inputMode,
}) {
  return (
    <div className="cds--form-item">
      <label htmlFor={id} className="cds--label">
        {label}
        {required ? <span className="req"> *</span> : null}
      </label>
      <div className="cds--text-input__field-outer-wrapper">
        <div className="cds--text-input__field-wrapper">
          <input
            id={id}
            type={type}
            inputMode={inputMode}
            min={min}
            max={max}
            step={step}
            className={'cds--text-input' + (mono ? ' mono-input' : '') + (error ? ' cds--text-input--invalid' : '')}
            value={value === undefined || value === null ? '' : value}
            placeholder={placeholder}
            maxLength={maxLength || 200}
            onChange={(event) => onChange(event.target.value)}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? id + '-error' : undefined}
          />
        </div>
      </div>
      {error ? <div className="form-error" id={id + '-error'}>{error}</div> : null}
      {!error && help ? <div className="field-help">{help}</div> : null}
    </div>
  );
}


export { Field };
