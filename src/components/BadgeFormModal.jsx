import React from 'react';
import { Modal } from './ui/Modal.jsx';
import { AppButton } from './ui/AppButton.jsx';
import { Field } from './ui/Field.jsx';
import { Icon } from './ui/Icon.jsx';
import { LogoInlinePicker } from './LogoPicker.jsx';
import { BadgePreview } from './BadgePreview.jsx';
import { nextRevisionValue } from '../domain/badges.js';

export function BadgeFormModal({
  open,
  editing,
  duplicating,
  form,
  formErrors,
  formAlert,
  saving,
  editEnd,
  editBadge,
  formLogoSettings,
  onClose,
  onSave,
  onFieldChange,
  onChannelChange,
  onAddChannel,
  onRemoveChannel,
  onSelectLogo,
  onChangeEnd,
  onPrint,
}) {
  return (
      <Modal
        open={open}
        title={editing ? 'Editar crachá (gera nova revisão)' : duplicating ? 'Duplicar crachá' : 'Novo crachá'}
        label="Identificação de campo"
        onClose={onClose}
        className="badge-form-modal"
        footer={
          <React.Fragment>
            <button type="button" className="cds--btn cds--btn--secondary" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="badge-form" className="cds--btn cds--btn--primary" disabled={saving}>
              {saving ? 'Salvando…' : editing ? 'Salvar como nova revisão' : duplicating ? 'Criar duplicata' : 'Criar crachá'}
            </button>
          </React.Fragment>
        }
      >
        <div className="edit-layout">
          <form id="badge-form" onSubmit={onSave} noValidate>
          {formAlert ? (
            <div className="cds--inline-notification cds--inline-notification--error form-alert" role="alert">
              <div className="cds--inline-notification__details">
                <div className="cds--inline-notification__text-wrapper">
                  <p className="cds--inline-notification__title">Não foi possível salvar</p>
                  <div className="cds--inline-notification__subtitle">{formAlert}</div>
                </div>
              </div>
            </div>
          ) : null}

          {duplicating ? (
            <div className="cds--inline-notification cds--inline-notification--info form-alert" role="status">
              <div className="cds--inline-notification__details">
                <div className="cds--inline-notification__text-wrapper">
                  <p className="cds--inline-notification__title">Duplicando crachá</p>
                  <div className="cds--inline-notification__subtitle">
                    Altere a banda para criar um novo crachá com o mesmo AFL Code.
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <section className="form-section">
            <h3 className="form-section__title">Identificação</h3>
            <div className="form-grid">
              <Field
                id="site"
                label="Site"
                required
                value={form.site}
                onChange={(value) => onFieldChange('site', value)}
                placeholder="Ex.: BRAVO ARM. GERAIS LTDA"
                error={formErrors.site}
                maxLength={200}
              />
              <Field
                id="equipment"
                label="Equipamento"
                value={form.equipment}
                onChange={(value) => onFieldChange('equipment', value)}
                placeholder="Ex.: iPASO 200 IHG 15G-28MBW"
                maxLength={200}
              />
              <Field
                id="operator"
                label="Operadora"
                value={form.operator}
                onChange={(value) => onFieldChange('operator', value)}
                placeholder="Ex.: Vivo"
                maxLength={200}
              />
              <Field
                id="manufacturer"
                label="Fabricante"
                value={form.manufacturer}
                onChange={(value) => onFieldChange('manufacturer', value)}
                placeholder="Ex.: Aviat Networks"
                maxLength={200}
              />
              <Field
                id="integrator"
                label="Integradora"
                value={form.integrator}
                onChange={(value) => onFieldChange('integrator', value)}
                placeholder="Ex.: AFL Engenharia"
                maxLength={200}
              />
            </div>

            <div className="logo-inline-pickers">
              <p className="logo-inline-pickers__title">Logos do crachá</p>
              <p className="logo-inline-pickers__hint">Selecione a logo de cada empresa para este crachá. Para adicionar novas imagens, use a página de Configurações.</p>
              <div className="logo-inline-pickers__grid">
                <LogoInlinePicker
                  label="Fabricante"
                  category="manufacturers"
                  nameKey="manufacturer"
                  logoKey="manufacturerLogo"
                  settings={formLogoSettings}
                  onSelect={onSelectLogo}
                />
                <LogoInlinePicker
                  label="Integradora"
                  category="integrators"
                  nameKey="integrator"
                  logoKey="integratorLogo"
                  settings={formLogoSettings}
                  onSelect={onSelectLogo}
                />
                <LogoInlinePicker
                  label="Operadora"
                  category="operators"
                  nameKey="operator"
                  logoKey="operatorLogo"
                  settings={formLogoSettings}
                  onSelect={onSelectLogo}
                />
              </div>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Controle interno</h3>
            <p className="form-section__hint">
              Identificações administrativas para controle e rastreio. Ao editar e salvar um crachá, a revisão é incrementada automaticamente (RevA, RevB, RevC...). O mesmo AFL Code pode ter vários crachás, desde que a banda seja diferente.
            </p>
            <div className="form-grid">
              <Field
                id="aflCode"
                label="AFL Code"
                mono
                value={form.aflCode}
                onChange={(value) => onFieldChange('aflCode', value)}
                placeholder="Ex.: AFL-0001"
                maxLength={100}
              />
              <div className="cds--form-item">
                <label className="cds--label" htmlFor="revision">Revisão</label>
                <div className="revision-field">
                  <input
                    id="revision"
                    className="cds--text-input mono-input"
                    value={form.revision}
                    onChange={(event) => onFieldChange('revision', event.target.value)}
                    placeholder="RevA"
                    maxLength={20}
                  />
                  <button
                    type="button"
                    className="cds--btn cds--btn--tertiary cds--btn--sm"
                    onClick={() => onFieldChange('revision', nextRevisionValue(form.revision || 'RevA'))}
                    title="Incrementar revisão"
                  >
                    Próxima
                  </button>
                </div>
                <div className="cds--form__helper-text">Use letras: RevA, RevB, RevC...</div>
              </div>
              <Field
                id="oc"
                label="OC"
                mono
                value={form.oc}
                onChange={(value) => onFieldChange('oc', value)}
                placeholder="Ex.: OC-12345"
                maxLength={100}
              />
              <Field
                id="chave"
                label="CHAVE"
                mono
                value={form.chave}
                onChange={(value) => onFieldChange('chave', value)}
                placeholder="Ex.: CHV-001"
                maxLength={100}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Alimentação redundante</h3>
            <p className="form-section__hint">
              Reproduz as duas entradas DC-48 do equipamento, com via e disjuntor correspondentes.
            </p>

            <div className="power-group">
              <div className="power-group__head">
                <span className="power-badge">A</span>
                Alimentação A
              </div>
              <div className="form-grid form-grid--3">
                <Field
                  id="powerA"
                  label="Fonte"
                  value={form.powerA}
                  onChange={(value) => onFieldChange('powerA', value)}
                  placeholder="DC -48"
                  maxLength={50}
                />
                <Field
                  id="viaA"
                  label="Via"
                  value={form.viaA}
                  onChange={(value) => onFieldChange('viaA', value)}
                  placeholder="VIA A"
                  maxLength={50}
                />
                <Field
                  id="breakerA"
                  label="Disjuntor"
                  value={form.breakerA}
                  onChange={(value) => onFieldChange('breakerA', value)}
                  placeholder="DJC 01"
                  maxLength={50}
                />
              </div>
            </div>

            <div className="power-group">
              <div className="power-group__head">
                <span className="power-badge">B</span>
                Alimentação B
              </div>
              <div className="form-grid form-grid--3">
                <Field
                  id="powerB"
                  label="Fonte"
                  value={form.powerB}
                  onChange={(value) => onFieldChange('powerB', value)}
                  placeholder="DC -48"
                  maxLength={50}
                />
                <Field
                  id="viaB"
                  label="Via"
                  value={form.viaB}
                  onChange={(value) => onFieldChange('viaB', value)}
                  placeholder="VIA B"
                  maxLength={50}
                />
                <Field
                  id="breakerB"
                  label="Disjuntor"
                  value={form.breakerB}
                  onChange={(value) => onFieldChange('breakerB', value)}
                  placeholder="DJC 02"
                  maxLength={50}
                />
              </div>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Enlace</h3>
            <p className="form-section__hint">
              Dados técnicos do radioenlace. Todos os campos são opcionais e aparecem no crachá e no Excel.
            </p>
            <div className="form-grid">
              <Field
                id="trib"
                label="TRIB"
                value={form.trib}
                onChange={(value) => onFieldChange('trib', value)}
                placeholder="Ex.: 12345"
                maxLength={50}
              />
              <Field
                id="panelEthernet"
                label="Painel Ethernet"
                value={form.panelEthernet}
                onChange={(value) => onFieldChange('panelEthernet', value)}
                placeholder="Ex.: Painel 01"
                maxLength={100}
              />
              <Field
                id="direction"
                label="Direção"
                value={form.direction}
                onChange={(value) => onFieldChange('direction', value)}
                placeholder="Ex.: ROPSP"
                maxLength={100}
              />
              <Field
                id="modulation"
                label="Modulação"
                value={form.modulation}
                onChange={(value) => onFieldChange('modulation', value)}
                placeholder="Ex.: 1024QAM"
                maxLength={50}
              />
              <Field
                id="linkDistance"
                label="Distância do Enlace"
                value={form.linkDistance}
                onChange={(value) => onFieldChange('linkDistance', value)}
                placeholder="Ex.: 6.84 Km"
                maxLength={50}
              />
              <Field
                id="band"
                label="Banda utilizada"
                value={form.band}
                onChange={(value) => onFieldChange('band', value)}
                placeholder="Ex.: 15 GHz"
                error={formErrors && formErrors.band}
                help={duplicating ? 'Obrigatório informar uma banda diferente da original.' : undefined}
                maxLength={50}
              />
              <Field
                id="polarization"
                label="Polarização"
                value={form.polarization}
                onChange={(value) => onFieldChange('polarization', value)}
                placeholder="Ex.: VERTICAL"
                maxLength={50}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Canais</h3>
            <p className="form-section__hint">
              Adicione um ou mais canais. Cada canal tem TX, RX e polarização próprios.
            </p>
            <div className="channel-list">
              {form.channels.map((channel, index) => (
                <div className="channel-row" key={index}>
                  <span className="channel-row__name">Canal {index + 1}</span>
                  <Field
                    id={'channel-tx-' + index}
                    label="TX (MHz)"
                    mono
                    value={channel.tx}
                    onChange={(value) => onChannelChange(index, 'tx', value)}
                    placeholder="Ex.: 23065.00"
                    maxLength={30}
                  />
                  <Field
                    id={'channel-rx-' + index}
                    label="RX (MHz)"
                    mono
                    value={channel.rx}
                    onChange={(value) => onChannelChange(index, 'rx', value)}
                    placeholder="Ex.: 21833.00"
                    maxLength={30}
                  />
                  <Field
                    id={'channel-pol-' + index}
                    label="Polarização"
                    value={channel.polarization}
                    onChange={(value) => onChannelChange(index, 'polarization', value)}
                    placeholder="V ou H"
                    maxLength={20}
                  />
                  <button
                    type="button"
                    className="cds--btn cds--btn--ghost channel-row__remove"
                    title={'Remover canal ' + (index + 1)}
                    aria-label={'Remover canal ' + (index + 1)}
                    onClick={() => onRemoveChannel(index)}
                    disabled={form.channels.length <= 1}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </div>
              ))}
            </div>
            <div className="channel-actions">
              <AppButton kind="ghost" icon="add" onClick={onAddChannel}>Adicionar canal</AppButton>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Antena e potência</h3>
            <div className="form-grid">
              <Field
                id="antennaHeight"
                label="Altura da Antena"
                value={form.antennaHeight}
                onChange={(value) => onFieldChange('antennaHeight', value)}
                placeholder="Ex.: 12,50m"
                maxLength={50}
              />
              <Field
                id="txPower"
                label="Potência TX (dBm)"
                mono
                value={form.txPower}
                onChange={(value) => onFieldChange('txPower', value)}
                placeholder="Ex.: 19.00"
                maxLength={30}
              />
              <Field
                id="cableLength"
                label="Comprimento do Cabo"
                value={form.cableLength}
                onChange={(value) => onFieldChange('cableLength', value)}
                placeholder="Ex.: 70m"
                maxLength={50}
              />
              <Field
                id="rxPower"
                label="Potência RX (dBm)"
                mono
                value={form.rxPower}
                onChange={(value) => onFieldChange('rxPower', value)}
                placeholder="Ex.: -38.12"
                maxLength={30}
              />
              <Field
                id="antennaModel"
                label="Modelo da Antena"
                value={form.antennaModel}
                onChange={(value) => onFieldChange('antennaModel', value)}
                placeholder="Ex.: PS-23000-41-06-DP-UHP"
                maxLength={120}
              />
              <Field
                id="azimuth"
                label="Azimute"
                mono
                value={form.azimuth}
                onChange={(value) => onFieldChange('azimuth', value)}
                placeholder="Ex.: 340.24"
                maxLength={30}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Ponta B — antena e azimute</h3>
            <p className="form-section__hint">
              Preencha somente se a antena ou o azimute da Ponta B forem diferentes. Em branco, o crachá da Ponta B usa os dados da Ponta A.
            </p>
            <div className="form-grid">
              <Field
                id="antennaHeightB"
                label="Altura da Antena (Ponta B)"
                value={form.antennaHeightB}
                onChange={(value) => onFieldChange('antennaHeightB', value)}
                placeholder="Ex.: 15,00m"
                maxLength={50}
              />
              <Field
                id="antennaModelB"
                label="Modelo da Antena (Ponta B)"
                value={form.antennaModelB}
                onChange={(value) => onFieldChange('antennaModelB', value)}
                placeholder="Ex.: PS-23000-41-06-DP-UHP"
                maxLength={120}
              />
              <Field
                id="azimuthB"
                label="Azimute (Ponta B)"
                mono
                value={form.azimuthB}
                onChange={(value) => onFieldChange('azimuthB', value)}
                placeholder="Ex.: 160.24"
                maxLength={30}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Rede</h3>
            <div className="form-grid">
              <Field
                id="ip"
                label="IP Local"
                mono
                value={form.ip}
                onChange={(value) => onFieldChange('ip', value)}
                placeholder="10.179.195.211"
                error={formErrors.ip}
                maxLength={15}
              />
              <Field
                id="gateway"
                label="IP Remoto"
                mono
                value={form.gateway}
                onChange={(value) => onFieldChange('gateway', value)}
                placeholder="10.179.195.210"
                error={formErrors.gateway}
                maxLength={15}
              />
              <Field
                id="netmask"
                label="Máscara"
                mono
                value={form.netmask}
                onChange={(value) => onFieldChange('netmask', value)}
                placeholder="255.255.255.248"
                error={formErrors.netmask}
                maxLength={15}
              />
              <Field
                id="networkGateway"
                label="Gateway"
                mono
                value={form.networkGateway}
                onChange={(value) => onFieldChange('networkGateway', value)}
                placeholder="10.179.195.209"
                error={formErrors.networkGateway}
                maxLength={15}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Observações</h3>
            <div className="form-grid">
              <div className="cds--form-item field-full">
                <div className="cds--text-area__wrapper">
                  <textarea
                    id="notes"
                    className="cds--text-area"
                    rows="3"
                    maxLength="2000"
                    aria-label="Observações"
                    value={form.notes}
                    onChange={(event) => onFieldChange('notes', event.target.value)}
                    placeholder="Informações adicionais do link, contato, rack, etc."
                  />
                </div>
              </div>
            </div>
          </section>
        </form>

          <aside className="edit-preview">
            <div className="edit-preview__head">
              <span className="edit-preview__title">Prévia de impressão</span>
              <button
                type="button"
                className="cds--btn cds--btn--tertiary"
                onClick={onPrint}
              >
                Imprimir
              </button>
            </div>
            <div className="end-switch" role="tablist" aria-label="Ponta do enlace">
              <button
                type="button"
                role="tab"
                aria-selected={editEnd === 'A'}
                className={'end-switch__btn' + (editEnd === 'A' ? ' is-active' : '')}
                onClick={() => onChangeEnd('A')}
              >
                Ponta A
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editEnd === 'B'}
                className={'end-switch__btn' + (editEnd === 'B' ? ' is-active' : '')}
                onClick={() => onChangeEnd('B')}
              >
                Ponta B
              </button>
            </div>
            <div className="edit-preview__stage">
              <div className="edit-preview__canvas">
                <BadgePreview badge={editBadge} id="badge-live-preview" settings={formLogoSettings} />
              </div>
            </div>
            <p className="edit-preview__hint">
              A prévia reflete os dados ainda não salvos. Ajuste os campos e confira antes de imprimir.
            </p>
          </aside>
        </div>
      </Modal>
  );
}
