import React from 'react';
import { DEFAULT_SETTINGS } from '../domain/settings.js';
import { polarizationShort } from '../lib/format.js';

// ---------------------------------------------------------------------------
// Crachá
// ---------------------------------------------------------------------------

function LogoSlot({ image, name, fallback, className }) {
  return (
    <div className={'logo-slot ' + (className || '')}>
      {image ? (
        <img src={image} alt={name || 'Logo'} className="logo-slot__image" />
      ) : (
        fallback
      )}
    </div>
  );
}

function BrandLogos({ settings }) {
  const cfg = settings || DEFAULT_SETTINGS;
  return (
    <div className="badge-logos">
      <LogoSlot
        className="logo-slot--manufacturer"
        image={cfg.manufacturerLogo}
        name={cfg.manufacturer || 'Fabricante'}
        fallback={(
          <div className="logo logo-aviat">
            <svg className="aviat-mark" viewBox="0 0 40 40" aria-hidden="true">
              <path d="M8 30C10 18 18 8 33 5c-1 12-9 22-22 26 8-4 14-11 18-20-8 6-14 14-17 23z" fill="#7ac143" />
              <path d="M4 33c8-2 15-1 22 3-8 2-15 1-22-3z" fill="#4e9a2f" />
            </svg>
            <span className="aviat-word">Aviat</span>
          </div>
        )}
      />

      <LogoSlot
        className="logo-slot--integrator"
        image={cfg.integratorLogo}
        name={cfg.integrator || 'Integradora'}
        fallback={(
          <div className="logo logo-afl">
            <b>AFL</b>
            <small>ENGENHARIA</small>
          </div>
        )}
      />

      <LogoSlot
        className="logo-slot--operator"
        image={cfg.operatorLogo}
        name={cfg.operator || 'Operadora'}
        fallback={(
          <div className="logo logo-vivo">
            <span>vivo</span>
            <span className="vivo-star">✳</span>
          </div>
        )}
      />
    </div>
  );
}

function BadgePreview({ badge, id, settings }) {
  const value = (key) => badge[key] || '';
  const channels = Array.isArray(badge.channels) && badge.channels.length
    ? badge.channels
    : [{ tx: badge.channelTx || '', rx: badge.channelRx || '', polarization: badge.polarization || '' }];
  const logoSettings = settings || DEFAULT_SETTINGS;

  return (
    <div className="badge-canvas badge-canvas--technical" id={id || 'badge-print'}>
      <BrandLogos settings={logoSettings} />



      <table className="badge-tech">
        <colgroup>
          <col className="tech-col-label" />
          <col className="tech-col-value" />
          <col className="tech-col-unit" />
          <col className="tech-col-label" />
          <col className="tech-col-value" />
          <col className="tech-col-value" />
        </colgroup>
        <tbody>
          <tr>
            <th>EQUIP:</th>
            <td colSpan={2}>{value('equipment')}</td>
            <th>TRIB:</th>
            <td colSpan={2}>{value('trib')}</td>
          </tr>
          <tr>
            <th>ESTAÇÃO:</th>
            <td colSpan={2}>{value('site')}</td>
            <th>Painel Ethernet</th>
            <td colSpan={2}>{value('panelEthernet')}</td>
          </tr>
          <tr>
            <th>DIREÇÃO:</th>
            <td colSpan={2}>{value('direction')}</td>
            <th>MODULAÇÃO:</th>
            <td colSpan={2}>{value('modulation')}</td>
          </tr>
          <tr>
            <th>DISTÂNCIA ENLACE:</th>
            <td>{value('linkDistance')}</td>
            <td />
            <th>Polariz.</th>
            <td colSpan={2}>{value('polarization')}</td>
          </tr>
          <tr>
            <th colSpan={6} className="tech-section">
              {'CANAIS' + (badge.band ? ' · BANDA ' + badge.band : '')}
            </th>
          </tr>
          {channels.map((channel, index) => {
            const channelPolarization = polarizationShort(channel.polarization || badge.polarization);
            return (
              <tr key={'channel-' + index}>
                <th>{'CANAL ' + (index + 1) + ' TX (MHz):'}</th>
                <td className="tech-mono">{channel.tx || ''}</td>
                <td className="tech-unit">{channelPolarization}</td>
                <th>{'CANAL ' + (index + 1) + ' RX (MHz):'}</th>
                <td className="tech-mono">{channel.rx || ''}</td>
                <td className="tech-unit">{channelPolarization}</td>
              </tr>
            );
          })}
          <tr>
            <th colSpan={6} className="tech-section">ALIMENTAÇÃO REDUNDANTE</th>
          </tr>
          <tr>
            <th>ALIMENTAÇÃO A:</th>
            <td className="tech-mono">{value('powerA')}</td>
            <td className="tech-unit">{value('viaA')}</td>
            <th>DISJUNTOR A:</th>
            <td colSpan={2}>{value('breakerA')}</td>
          </tr>
          <tr>
            <th>ALIMENTAÇÃO B:</th>
            <td className="tech-mono">{value('powerB')}</td>
            <td className="tech-unit">{value('viaB')}</td>
            <th>DISJUNTOR B:</th>
            <td colSpan={2}>{value('breakerB')}</td>
          </tr>
          <tr>
            <th>ALTURA DA ANTENA:</th>
            <td>{value('antennaHeight')}</td>
            <td />
            <th>POTÊNCIA TX (dBm):</th>
            <td colSpan={2}>{value('txPower')}</td>
          </tr>
          <tr>
            <th>COMP. DO CABO:</th>
            <td>{value('cableLength')}</td>
            <td />
            <th>POTÊNCIA RX (dBm):</th>
            <td colSpan={2}>{value('rxPower')}</td>
          </tr>
          <tr>
            <th>IP LOCAL:</th>
            <td colSpan={2} className="tech-mono">{value('ip')}</td>
            <th>ANTENA:</th>
            <td colSpan={2}>{value('antennaModel')}</td>
          </tr>
          <tr>
            <th>IP REMOTO:</th>
            <td colSpan={2} className="tech-mono">{value('gateway')}</td>
            <th>AZIMUTE:</th>
            <td colSpan={2}>{value('azimuth')}</td>
          </tr>
          <tr>
            <th>MASK:</th>
            <td colSpan={2} className="tech-mono">{value('netmask')}</td>
            <th>Gateway:</th>
            <td colSpan={2} className="tech-mono">{value('networkGateway')}</td>
          </tr>
        </tbody>
      </table>

      {badge.notes ? (
        <div className="badge-notes-block">
          <span className="company-label">Observações</span>
          <p>{badge.notes}</p>
        </div>
      ) : null}

      <div className="badge-footer">
        <span>{value('integrator')}</span>
        <span>{badge.endLabel ? badge.endLabel + ' · ' : ''}{value('site') || 'Estação'}</span>
      </div>
    </div>
  );
}


export { BadgePreview };
