import React from 'react';
import { AppButton } from './ui/AppButton.jsx';
import { BadgePreview } from './BadgePreview.jsx';
import { formatDateTime } from '../lib/format.js';
import {
  buildEndBadge,
  badgeVersionKey,
  revisionToIndex,
  badgeTimestamp,
  normalizeRevision,
} from '../domain/badges.js';

function DetailItem({ label, value, mono }) {
  const text = String(value || '').trim();
  return (
    <div className="detail-item">
      <dt className="detail-item__label">{label}</dt>
      <dd className={'detail-item__value' + (mono ? ' mono' : '')}>{text || '—'}</dd>
    </div>
  );
}

function BadgeDetailsPage({ badge, end, onChangeEnd, onBack, onEdit, onExport, onView, settings, allBadges }) {
  const shown = buildEndBadge(badge, end);
  const channels = Array.isArray(shown.channels) && shown.channels.length
    ? shown.channels
    : [{ tx: shown.channelTx || '', rx: shown.channelRx || '', polarization: shown.polarization || '' }];
  const history = (Array.isArray(allBadges) ? allBadges : [])
    .filter((item) => badgeVersionKey(item) === badgeVersionKey(badge))
    .sort((a, b) => {
      const revDiff = revisionToIndex(b.revision) - revisionToIndex(a.revision);
      if (revDiff !== 0) return revDiff;
      return badgeTimestamp(b) - badgeTimestamp(a);
    });

  return (
    <main className="page details-page">
      <section className="page-heading">
        <div>
          <p className="page-eyebrow">Detalhes do crachá</p>
          <h1>{badge.site || 'Crachá sem site'}</h1>
          <p className="page-description">
            Visualização completa dos dados cadastrados para o enlace.
          </p>
        </div>
        <div className="details-page__actions">
          <AppButton kind="ghost" icon="back" onClick={onBack}>Voltar</AppButton>
          <AppButton kind="tertiary" icon="view" onClick={() => onView(badge)}>Visualizar / Imprimir</AppButton>
          <AppButton kind="tertiary" icon="edit" onClick={() => onEdit(badge)}>Editar</AppButton>
          <AppButton kind="primary" icon="download" onClick={() => onExport(badge, 'xlsx')}>Exportar Excel</AppButton>
        </div>
      </section>

      <section className="details-layout">
        <div className="details-main">
          <section className="settings-card">
            <h2 className="settings-card__title">Resumo</h2>
            <dl className="detail-grid">
              <DetailItem label="AFL Code" value={badge.aflCode} mono />
              <DetailItem label="Revisão" value={badge.revision} mono />
              <DetailItem label="Site / Estação" value={badge.site} />
              <DetailItem label="Equipamento" value={badge.equipment} />
              <DetailItem label="Fabricante" value={badge.manufacturer} />
              <DetailItem label="Integradora" value={badge.integrator} />
              <DetailItem label="Operadora" value={badge.operator} />
              <DetailItem label="Banda" value={badge.band} />
              <DetailItem label="Atualizado em" value={formatDateTime(badge.updatedAt)} />
            </dl>
          </section>

          <section className="settings-card">
            <h2 className="settings-card__title">Identificação e enlace</h2>
            <dl className="detail-grid">
              <DetailItem label="Direção" value={badge.direction} />
              <DetailItem label="Distância do enlace" value={badge.linkDistance} />
              <DetailItem label="Modulação" value={badge.modulation} />
              <DetailItem label="Polarização" value={badge.polarization} />
              <DetailItem label="TRIB" value={badge.trib} />
              <DetailItem label="Painel Ethernet" value={badge.panelEthernet} />
              <DetailItem label="Modelo da Antena A" value={badge.antennaModel} />
              <DetailItem label="Altura da Antena A" value={badge.antennaHeight} />
              <DetailItem label="Modelo da Antena B" value={badge.antennaModelB} />
              <DetailItem label="Altura da Antena B" value={badge.antennaHeightB} />
              <DetailItem label="Azimute A" value={badge.azimuth} />
              <DetailItem label="Azimute B" value={badge.azimuthB} />
              <DetailItem label="Gateway da Rede" value={badge.networkGateway} mono />
            </dl>
          </section>

          <section className="settings-card">
            <h2 className="settings-card__title">Canais</h2>
            <div className="table-scroll">
              <table className="cds--data-table">
                <thead>
                  <tr>
                    <th scope="col"><span className="cds--table-header-label">Canal</span></th>
                    <th scope="col"><span className="cds--table-header-label">TX (MHz)</span></th>
                    <th scope="col"><span className="cds--table-header-label">RX (MHz)</span></th>
                    <th scope="col"><span className="cds--table-header-label">Polarização</span></th>
                  </tr>
                </thead>
                <tbody>
                  {channels.map((channel, index) => (
                    <tr key={'detail-channel-' + index}>
                      <td>{'Canal ' + (index + 1)}</td>
                      <td className="mono">{channel.tx || '—'}</td>
                      <td className="mono">{channel.rx || '—'}</td>
                      <td>{channel.polarization || badge.polarization || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="settings-card">
            <h2 className="settings-card__title">Alimentação e rede</h2>
            <dl className="detail-grid">
              <DetailItem label="Alimentação A (Fonte)" value={badge.powerA} mono />
              <DetailItem label="Via A" value={badge.viaA} />
              <DetailItem label="Disjuntor A" value={badge.breakerA} />
              <DetailItem label="Alimentação B (Fonte)" value={badge.powerB} mono />
              <DetailItem label="Via B" value={badge.viaB} />
              <DetailItem label="Disjuntor B" value={badge.breakerB} />
              <DetailItem label="IP" value={badge.ip} mono />
              <DetailItem label="Gateway" value={badge.gateway} mono />
              <DetailItem label="Máscara" value={badge.netmask} mono />
            </dl>
          </section>

          <section className="settings-card">
            <h2 className="settings-card__title">Medições e controle</h2>
            <dl className="detail-grid">
              <DetailItem label="Potência TX (dBm)" value={badge.txPower} mono />
              <DetailItem label="Potência RX (dBm)" value={badge.rxPower} mono />
              <DetailItem label="Comprimento do Cabo" value={badge.cableLength} />
              <DetailItem label="OC" value={badge.oc} mono />
              <DetailItem label="CHAVE" value={badge.chave} mono />
              <DetailItem label="Criado em" value={formatDateTime(badge.createdAt)} />
            </dl>
            <div className="detail-notes">
              <p className="detail-item__label">Observações</p>
              <p className="detail-notes__value">{badge.notes || '—'}</p>
            </div>
          </section>

          <section className="settings-card">
            <h2 className="settings-card__title">Histórico de revisões</h2>
            <p className="settings-card__hint">Revisões registradas para este crachá. A tabela principal exibe apenas a última.</p>
            <div className="table-scroll">
              <table className="cds--data-table">
                <thead>
                  <tr>
                    <th scope="col"><span className="cds--table-header-label">Revisão</span></th>
                    <th scope="col"><span className="cds--table-header-label">Atualizado em</span></th>
                    <th scope="col"><span className="cds--table-header-label">Site</span></th>
                    <th scope="col"><span className="cds--table-header-label">Status</span></th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => {
                    const isCurrent = item.id === badge.id;
                    const isLatest = history[0] && item.id === history[0].id;
                    return (
                      <tr key={'rev-' + item.id}>
                        <td className="mono">{normalizeRevision(item.revision) || item.revision || '—'}</td>
                        <td>{formatDateTime(item.updatedAt)}</td>
                        <td>{item.site || '—'}</td>
                        <td>{isCurrent ? 'Selecionada' : (isLatest ? 'Última' : 'Histórico')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="details-aside">
          <section className="settings-card details-preview-card">
            <div className="details-preview-card__head">
              <div>
                <h2 className="settings-card__title">Prévia do crachá</h2>
                <p className="settings-card__hint">Visualização da ponta selecionada.</p>
              </div>
              <div className="end-switch" role="tablist" aria-label="Ponta do enlace">
                <button type="button" role="tab" aria-selected={end === 'A'} className={'end-switch__btn' + (end === 'A' ? ' is-active' : '')} onClick={() => onChangeEnd('A')}>Ponta A</button>
                <button type="button" role="tab" aria-selected={end === 'B'} className={'end-switch__btn' + (end === 'B' ? ' is-active' : '')} onClick={() => onChangeEnd('B')}>Ponta B</button>
              </div>
            </div>
            <div className="edit-preview__stage details-preview-stage">
              <div className="edit-preview__canvas">
                <BadgePreview badge={shown} id="badge-details-preview" settings={settings} />
              </div>
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}


export { BadgeDetailsPage };
