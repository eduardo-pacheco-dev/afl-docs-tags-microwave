import React from 'react';
import { AppButton } from './ui/AppButton.jsx';
import { Field } from './ui/Field.jsx';
import { LogoPicker } from './LogoPicker.jsx';

function SettingsPage({ draft, onChange, onSave, onReset, saving, onBack, onUploadLogo, onRemoveCustomLogo }) {
  return (
    <main className="page settings-page">
      <section className="page-heading">
        <div>
          <p className="page-eyebrow">Administração</p>
          <h1>Configurações</h1>
          <p className="page-description">
            Defina os padrões usados em novos crachás e ajuste a largura da prévia,
            da impressão e do Excel.
          </p>
        </div>
        <AppButton kind="ghost" icon="back" onClick={onBack}>Voltar aos crachás</AppButton>
      </section>

      <form onSubmit={onSave}>
        <section className="settings-card">
          <h2 className="settings-card__title">Empresas padrão</h2>
          <p className="settings-card__hint">
            Esses valores são preenchidos automaticamente ao criar um novo crachá.
          </p>
          <div className="form-grid form-grid--3">
            <Field
              id="settings-manufacturer"
              label="Fabricante"
              value={draft.manufacturer}
              onChange={(value) => onChange('manufacturer', value)}
              placeholder="Ex.: Aviat Networks"
              maxLength={120}
            />
            <Field
              id="settings-integrator"
              label="Integradora"
              value={draft.integrator}
              onChange={(value) => onChange('integrator', value)}
              placeholder="Ex.: AFL Engenharia"
              maxLength={120}
            />
            <Field
              id="settings-operator"
              label="Operadora"
              value={draft.operator}
              onChange={(value) => onChange('operator', value)}
              placeholder="Ex.: Vivo"
              maxLength={80}
            />
          </div>
        </section>

        <section className="settings-card">
          <h2 className="settings-card__title">Logos do crachá</h2>
          <p className="settings-card__hint">
            Escolha uma logo pré-definida ou adicione uma imagem. A logo selecionada aparece no topo do crachá, na prévia e na impressão.
          </p>

          <LogoPicker
            title="Fabricantes disponíveis"
            hint="Logo exibida na primeira posição do crachá."
            category="manufacturers"
            nameKey="manufacturer"
            logoKey="manufacturerLogo"
            draft={draft}
            onChange={onChange}
            onUpload={onUploadLogo}
            onRemoveCustom={onRemoveCustomLogo}
          />

          <div className="logo-picker-divider" role="separator" />

          <LogoPicker
            title="Integradoras disponíveis"
            hint="Logo exibida na posição central do crachá."
            category="integrators"
            nameKey="integrator"
            logoKey="integratorLogo"
            draft={draft}
            onChange={onChange}
            onUpload={onUploadLogo}
            onRemoveCustom={onRemoveCustomLogo}
          />

          <div className="logo-picker-divider" role="separator" />

          <LogoPicker
            title="Operadoras disponíveis"
            hint="Logo exibida na última posição do crachá."
            category="operators"
            nameKey="operator"
            logoKey="operatorLogo"
            draft={draft}
            onChange={onChange}
            onUpload={onUploadLogo}
            onRemoveCustom={onRemoveCustomLogo}
          />
        </section>

        <section className="settings-card">
          <h2 className="settings-card__title">Padrões do enlace</h2>
          <p className="settings-card__hint">
            Aplicados ao primeiro canal e aos campos do enlace em novos cadastros.
          </p>
          <div className="form-grid">
            <Field
              id="settings-band"
              label="Banda padrão"
              value={draft.defaultBand}
              onChange={(value) => onChange('defaultBand', value)}
              placeholder="Ex.: 15 GHz"
              maxLength={50}
            />
            <Field
              id="settings-polarization"
              label="Polarização padrão"
              value={draft.defaultPolarization}
              onChange={(value) => onChange('defaultPolarization', value)}
              placeholder="Ex.: VERTICAL"
              maxLength={50}
            />
          </div>
        </section>

        <section className="settings-card">
          <h2 className="settings-card__title">Crachá e impressão</h2>
          <div className="form-grid">
            <Field
              id="settings-width"
              label="Largura do crachá (cm)"
              type="number"
              inputMode="decimal"
              min="5"
              max="13"
              step="0.5"
              value={draft.badgeWidthCm}
              onChange={(value) => onChange('badgeWidthCm', value)}
              maxLength={4}
              help="Entre 5 e 13 cm. A largura é aplicada na prévia, impressão e Excel."
            />
          </div>
        </section>

        <div className="settings-actions">
          <button
            type="button"
            className="cds--btn cds--btn--secondary"
            onClick={onReset}
            disabled={saving}
          >
            Restaurar padrões
          </button>
          <button type="submit" className="cds--btn cds--btn--primary" disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar configurações'}
          </button>
        </div>
      </form>
    </main>
  );
}


export { SettingsPage };
