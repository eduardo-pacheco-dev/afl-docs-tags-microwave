import React from 'react';
import * as ReactDOM from 'react-dom';

const { useEffect, useMemo, useRef, useState } = React;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const EMPTY_BADGE = {
  site: '',
  equipment: 'Microwave',
  manufacturer: 'Aviat Networks',
  integrator: 'AFL Engenharia',
  operator: 'Vivo',
  powerA: 'DC -48',
  viaA: 'VIA A',
  breakerA: 'DJC 01',
  powerB: 'DC -48',
  viaB: 'VIA B',
  breakerB: 'DJC 02',
  ip: '',
  gateway: '',
  netmask: '255.255.255.248',
  notes: '',
  trib: '',
  panelEthernet: '',
  direction: '',
  modulation: '',
  linkDistance: '',
  band: '',
  polarization: '',
  channelTx: '',
  channelRx: '',
  antennaHeight: '',
  txPower: '',
  cableLength: '',
  rxPower: '',
  antennaModel: '',
  azimuth: '',
  networkGateway: '',
  oc: '',
  chave: '',
  aflCode: '',
  revision: '',
  antennaHeightB: '',
  antennaModelB: '',
  channels: [{ tx: '', rx: '', polarization: '' }],
};

const BADGE_FIELDS = [
  'site', 'equipment', 'manufacturer', 'integrator', 'operator',
  'powerA', 'viaA', 'breakerA', 'powerB', 'viaB', 'breakerB',
  'ip', 'gateway', 'netmask', 'notes',
  'trib', 'panelEthernet', 'direction', 'modulation', 'linkDistance', 'band',
  'polarization', 'channelTx', 'channelRx', 'antennaHeight', 'txPower',
  'cableLength', 'rxPower', 'antennaModel', 'azimuth', 'networkGateway',
  'oc', 'chave', 'aflCode', 'revision', 'antennaHeightB', 'antennaModelB',
];

const PREDEFINED_LOGOS = {
  manufacturers: [
    { name: 'Aviat Networks', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><path d="M52 52C58 28 82 10 124 4c-2 24-18 44-44 52 16-8 28-22 36-40-16 12-28 28-34 46z" fill="#7ac143"/><path d="M44 58c16-4 30-2 44 6-16 4-30 2-44-6z" fill="#4e9a2f"/><text x="88" y="48" font-family="Arial Black,Arial,sans-serif" font-size="38" font-style="italic" font-weight="700" fill="#6f8f3a">Aviat</text></svg>') },
    { name: 'Ericsson', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="10" y="45" font-family="Arial Black,Arial,sans-serif" font-size="40" font-weight="700" fill="#002561">ERICSSON</text></svg>') },
    { name: 'Nokia', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="28" y="46" font-family="Arial Black,Arial,sans-serif" font-size="44" font-weight="700" fill="#124191">NOKIA</text></svg>') },
    { name: 'Huawei', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="18" y="46" font-family="Arial Black,Arial,sans-serif" font-size="42" font-weight="700" fill="#cf0a2c">HUAWEI</text></svg>') },
    { name: 'NEC', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="58" y="48" font-family="Arial Black,Arial,sans-serif" font-size="48" font-weight="700" fill="#1414a0">NEC</text></svg>') },
    { name: 'Ceragon', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="10" y="45" font-family="Arial Black,Arial,sans-serif" font-size="38" font-weight="700" fill="#4a4a4a">Ceragon</text></svg>') },
  ],
  integrators: [
    { name: 'AFL Engenharia', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><rect x="48" y="8" width="124" height="44" rx="2" fill="none" stroke="#0f3b66" stroke-width="4"/><text x="72" y="40" font-family="Arial Black,Arial,sans-serif" font-size="30" font-weight="700" fill="#0f3b66">AFL</text><text x="52" y="64" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="4" fill="#0f3b66">ENGENHARIA</text></svg>') },
  ],
  operators: [
    { name: 'Vivo', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="46" y="48" font-family="Arial Black,Arial,sans-serif" font-size="48" font-weight="700" fill="#660099">vivo</text><text x="150" y="30" font-family="Arial,sans-serif" font-size="28" fill="#660099">✳</text></svg>') },
    { name: 'TIM', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="60" y="48" font-family="Arial Black,Arial,sans-serif" font-size="48" font-weight="700" fill="#002776">TIM</text></svg>') },
    { name: 'Claro', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="40" y="48" font-family="Arial Black,Arial,sans-serif" font-size="46" font-weight="700" fill="#da291c">Claro</text></svg>') },
    { name: 'Oi', image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><text x="82" y="50" font-family="Arial Black,Arial,sans-serif" font-size="52" font-weight="700" fill="#f5a800">Oi</text></svg>') },
  ],
};

const DEFAULT_SETTINGS = {
  manufacturer: 'Aviat Networks',
  integrator: 'AFL Engenharia',
  operator: 'Vivo',
  manufacturerLogo: PREDEFINED_LOGOS.manufacturers[0].image,
  integratorLogo: PREDEFINED_LOGOS.integrators[0].image,
  operatorLogo: PREDEFINED_LOGOS.operators[0].image,
  customLogos: { manufacturers: [], integrators: [], operators: [] },
  defaultBand: '',
  defaultPolarization: 'VERTICAL',
  badgeWidthCm: 10,
};

let currentSettings = { ...DEFAULT_SETTINGS };

const IPV4_PATTERN = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

function gsRun(fn, ...args) {
  return new Promise((resolve, reject) => {
    if (!window.google || !google.script || !google.script.run) {
      reject(new Error('API do Apps Script indisponível. Abra o app pela URL publicada.'));
      return;
    }
    google.script.run
      .withSuccessHandler(resolve)
      .withFailureHandler((error) => reject(new Error(cleanError(error))))
      [fn](...args);
  });
}

function cleanError(error) {
  const message = error && error.message ? error.message : String(error || 'Erro inesperado.');
  return message.replace(/^Exception:\s*/i, '');
}

function normalizeCustomLogos(input) {
  const src = input && typeof input === 'object' ? input : {};
  const pick = (key) => (Array.isArray(src[key]) ? src[key] : [])
    .map((item) => {
      const name = item && item.name ? String(item.name).slice(0, 60) : 'Logo personalizada';
      const image = item && item.image ? String(item.image) : '';
      return image ? { name, image } : null;
    })
    .filter(Boolean)
    .slice(0, 8);
  return {
    manufacturers: pick('manufacturers'),
    integrators: pick('integrators'),
    operators: pick('operators'),
  };
}

function normalizeSettings(input) {
  const data = input && typeof input === 'object' ? input : {};
  const text = (value, fallback, max) => {
    const raw = value === null || value === undefined ? '' : String(value).trim();
    return (raw || fallback || '').slice(0, max);
  };
  const width = Number(data.badgeWidthCm);
  return {
    manufacturer: text(data.manufacturer, DEFAULT_SETTINGS.manufacturer, 120),
    integrator: text(data.integrator, DEFAULT_SETTINGS.integrator, 120),
    operator: text(data.operator, DEFAULT_SETTINGS.operator, 80),
    manufacturerLogo: text(data.manufacturerLogo, DEFAULT_SETTINGS.manufacturerLogo, 250000),
    integratorLogo: text(data.integratorLogo, DEFAULT_SETTINGS.integratorLogo, 250000),
    operatorLogo: text(data.operatorLogo, DEFAULT_SETTINGS.operatorLogo, 250000),
    customLogos: normalizeCustomLogos(data.customLogos),
    defaultBand: text(data.defaultBand, DEFAULT_SETTINGS.defaultBand, 50),
    defaultPolarization: text(data.defaultPolarization, DEFAULT_SETTINGS.defaultPolarization, 50),
    badgeWidthCm: Number.isFinite(width) && width >= 5 && width <= 13 ? Math.round(width * 10) / 10 : 10,
  };
}

function readImageAsDataUrl(file, maxSize) {
  const limit = maxSize || 900;
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Nenhum arquivo selecionado.'));
      return;
    }
    if (!/^image\//.test(file.type || '')) {
      reject(new Error('Selecione um arquivo de imagem.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida.'));
      img.onload = () => {
        const ratio = Math.min(1, limit / Math.max(img.width, img.height, 1));
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        let dataUrl = canvas.toDataURL('image/png');
        // fallback to jpeg if png is huge
        if (dataUrl.length > 180000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function logoOptionsFor(category, settings) {
  const predefined = PREDEFINED_LOGOS[category] || [];
  const custom = (settings && settings.customLogos && settings.customLogos[category]) || [];
  return predefined.concat(custom);
}

function normalizeRevision(value) {
  const raw = String(value || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!raw) return '';
  const m = raw.match(/^REV([A-Z]+)$/) || raw.match(/^([A-Z]+)$/);
  if (!m) return String(value || '').trim();
  return 'Rev' + m[1];
}

function revisionToIndex(revision) {
  const norm = normalizeRevision(revision);
  const m = norm.match(/^Rev([A-Z]+)$/);
  if (!m) return 0;
  const letters = m[1];
  let n = 0;
  for (let i = 0; i < letters.length; i += 1) {
    n = n * 26 + (letters.charCodeAt(i) - 64);
  }
  return n;
}

function indexToRevision(index) {
  let n = Math.max(1, Number(index) || 1);
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return 'Rev' + letters;
}

function nextRevisionValue(current) {
  const idx = revisionToIndex(current);
  return indexToRevision((idx || 0) + 1);
}

function badgeVersionKey(badge) {
  const code = String((badge && badge.aflCode) || '').trim().toLowerCase();
  if (code) return 'code:' + code;
  const site = String((badge && badge.site) || '').trim().toLowerCase();
  const equipment = String((badge && badge.equipment) || '').trim().toLowerCase();
  const operator = String((badge && badge.operator) || '').trim().toLowerCase();
  const fallback = [site, equipment, operator].join('|');
  if (fallback.replace(/\|/g, '').trim()) return 'fallback:' + fallback;
  return 'id:' + String((badge && badge.id) || '');
}

function getNextRevisionForBadge(badges, badge) {
  const key = badgeVersionKey(badge);
  let max = 0;
  (Array.isArray(badges) ? badges : []).forEach((item) => {
    if (badgeVersionKey(item) !== key) return;
    max = Math.max(max, revisionToIndex(item.revision));
  });
  const current = revisionToIndex(badge && badge.revision);
  const base = Math.max(max, current);
  return indexToRevision((base || 0) + 1);
}

function badgeTimestamp(badge) {
  const value = Date.parse((badge && (badge.updatedAt || badge.createdAt)) || '');
  return Number.isNaN(value) ? 0 : value;
}

function getLatestBadges(list) {
  const grouped = new Map();
  (Array.isArray(list) ? list : []).forEach((badge) => {
    const key = badgeVersionKey(badge);
    const current = grouped.get(key);
    if (!current) {
      grouped.set(key, badge);
      return;
    }
    const revDiff = revisionToIndex(badge.revision) - revisionToIndex(current.revision);
    if (revDiff > 0 || (revDiff === 0 && badgeTimestamp(badge) >= badgeTimestamp(current))) {
      grouped.set(key, badge);
    }
  });

  return Array.from(grouped.values()).sort((a, b) => {
    const timeDiff = badgeTimestamp(b) - badgeTimestamp(a);
    if (timeDiff !== 0) return timeDiff;
    return String(b.id || '').localeCompare(String(a.id || ''));
  });
}

function compareBadges(a, b, key) {
  const text = (value) => String(value || '').trim();
  const lower = (value) => text(value).toLowerCase();
  const byText = (left, right) => lower(left).localeCompare(lower(right), 'pt-BR', { numeric: true, sensitivity: 'base' });

  switch (key) {
    case 'aflCode':
      return byText(a.aflCode, b.aflCode);
    case 'site': {
      const site = byText(a.site, b.site);
      if (site !== 0) return site;
      return byText(a.equipment, b.equipment);
    }
    case 'manufacturer':
      return byText(a.manufacturer, b.manufacturer);
    case 'operator':
      return byText(a.operator, b.operator);
    case 'band':
      return byText(a.band, b.band);
    case 'revision':
      return revisionToIndex(a.revision) - revisionToIndex(b.revision);
    case 'updatedAt':
      return badgeTimestamp(a) - badgeTimestamp(b);
    default:
      return 0;
  }
}

const LOGO_STORAGE_KEY = 'microwave.badge.logos.v1';

function loadLocalLogoSettings() {
  try {
    const raw = window.localStorage.getItem(LOGO_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function saveLocalLogoSettings(settings) {
  try {
    const payload = {
      manufacturerLogo: settings.manufacturerLogo || '',
      integratorLogo: settings.integratorLogo || '',
      operatorLogo: settings.operatorLogo || '',
      customLogos: normalizeCustomLogos(settings.customLogos),
    };
    window.localStorage.setItem(LOGO_STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    // ignore quota/storage errors; selection will still work in-memory
  }
}

function mergeSettingsWithLocalLogos(settings) {
  const local = loadLocalLogoSettings();
  if (!local) return settings;
  return normalizeSettings({
    ...settings,
    manufacturerLogo: local.manufacturerLogo || settings.manufacturerLogo || '',
    integratorLogo: local.integratorLogo || settings.integratorLogo || '',
    operatorLogo: local.operatorLogo || settings.operatorLogo || '',
    customLogos: local.customLogos || settings.customLogos,
  });
}

function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function polarizationShort(value) {
  const text = String(value || '').trim().toUpperCase();
  if (!text) return '';
  if (text.startsWith('V')) return 'V';
  if (text.startsWith('H')) return 'H';
  return text.charAt(0);
}

function formChannelsFromBadge(badge) {
  const source = badge && Array.isArray(badge.channels) ? badge.channels : [];
  const channels = source
    .map((channel) => ({
      tx: channel && channel.tx ? String(channel.tx) : '',
      rx: channel && channel.rx ? String(channel.rx) : '',
      polarization: channel && channel.polarization ? String(channel.polarization) : '',
    }))
    .filter((channel) => channel.tx || channel.rx || channel.polarization);

  if (channels.length) return channels;

  if (badge && (badge.channelTx || badge.channelRx)) {
    return [{
      tx: badge.channelTx || '',
      rx: badge.channelRx || '',
      polarization: badge.polarization || '',
    }];
  }

  return [{ tx: '', rx: '', polarization: badge && badge.polarization ? badge.polarization : '' }];
}

function toFormValues(badge) {
  const values = { ...EMPTY_BADGE };
  BADGE_FIELDS.forEach((key) => {
    values[key] = badge && badge[key] ? String(badge[key]) : '';
  });
  values.channels = formChannelsFromBadge(badge);
  return values;
}

function buildEndBadge(badge, end) {
  const source = badge || {};
  const channels = Array.isArray(source.channels) && source.channels.length
    ? source.channels.map((channel) => ({ ...channel }))
    : [{ tx: source.channelTx || '', rx: source.channelRx || '', polarization: source.polarization || '' }];

  if (end === 'B') {
    return {
      ...source,
      site: source.direction || '',
      direction: source.site || '',
      ip: source.gateway || '',
      gateway: source.ip || '',
      antennaHeight: source.antennaHeightB || source.antennaHeight || '',
      antennaModel: source.antennaModelB || source.antennaModel || '',
      channels: channels.map((channel) => ({
        ...channel,
        tx: channel.rx || '',
        rx: channel.tx || '',
      })),
      endLabel: 'Ponta B',
    };
  }

  return { ...source, channels, endLabel: 'Ponta A' };
}

function validateForm(form) {
  const errors = {};
  if (!form.site.trim()) errors.site = 'Informe o site do equipamento.';

  [
    ['ip', 'Informe um IPv4 válido (ex.: 10.179.195.211).'],
    ['gateway', 'Informe um IPv4 válido (ex.: 10.179.195.210).'],
    ['netmask', 'Informe uma máscara IPv4 válida (ex.: 255.255.255.248).'],
    ['networkGateway', 'Informe um IPv4 válido (ex.: 10.179.195.209).'],
  ].forEach(([key, message]) => {
    if (form[key].trim() && !IPV4_PATTERN.test(form[key].trim())) {
      errors[key] = message;
    }
  });

  return errors;
}

// ---------------------------------------------------------------------------
// Exportação Excel (.xlsx via SheetJS)
// ---------------------------------------------------------------------------

function fileSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 60);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  setTimeout(() => {
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, 1000);
}

function downloadCsv(rows, filename) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? '' : String(cell);
          return /[";\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;
        })
        .join(';')
    )
    .join('\r\n');
  downloadBlob(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }), filename.replace(/\.xlsx$/i, '.csv'));
}

const EXCEL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function excelBorder(argb) {
  const side = () => ({ style: 'thin', color: { argb: argb || 'FF595959' } });
  return { top: side(), left: side(), bottom: side(), right: side() };
}

function excelLabelStyle(cell) {
  cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF333333' } };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDEDED' } };
  cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true, indent: 1 };
}

function excelValueStyle(cell) {
  cell.font = { name: 'Arial', size: 10, color: { argb: 'FF161616' } };
  cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true, indent: 1 };
}

function addBadgeBlock(worksheet, badge, startRow) {
  const channels = Array.isArray(badge.channels) && badge.channels.length
    ? badge.channels
    : [{ tx: badge.channelTx || '', rx: badge.channelRx || '', polarization: badge.polarization || '' }];

  const topRow = startRow;
  const companyRow = startRow + 1;

  // Linha de logos.
  worksheet.getCell(topRow, 1).value = 'Aviat';
  worksheet.getCell(topRow, 3).value = 'AFL ENGENHARIA';
  worksheet.getCell(topRow, 5).value = 'vivo';
  worksheet.mergeCells(topRow, 1, topRow, 2);
  worksheet.mergeCells(topRow, 3, topRow, 4);
  worksheet.mergeCells(topRow, 5, topRow, 6);

  worksheet.getCell(topRow, 1).font = { name: 'Arial', size: 16, bold: true, italic: true, color: { argb: 'FF5C9E31' } };
  worksheet.getCell(topRow, 3).font = { name: 'Arial', size: 13, bold: true, color: { argb: 'FF0F3B66' } };
  worksheet.getCell(topRow, 5).font = { name: 'Arial', size: 18, bold: true, italic: true, color: { argb: 'FF660099' } };
  [1, 3, 5].forEach((column) => {
    worksheet.getCell(topRow, column).alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Linha de empresas.
  worksheet.getCell(companyRow, 1).value = 'Fabricante: ' + (badge.manufacturer || '—') + '   ·   Integradora: ' + (badge.integrator || '—');
  worksheet.getCell(companyRow, 4).value = 'Operadora: ' + (badge.operator || '—') +
    (badge.endLabel ? '   ·   ' + badge.endLabel : '');
  worksheet.mergeCells(companyRow, 1, companyRow, 3);
  worksheet.mergeCells(companyRow, 4, companyRow, 6);

  for (let column = 1; column <= 6; column += 1) {
    worksheet.getCell(topRow, column).border = excelBorder();
    worksheet.getCell(companyRow, column).border = excelBorder();
  }

  for (let column = 1; column <= 6; column += 1) {
    const cell = worksheet.getCell(companyRow, column);
    cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF555555' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF7F7F7' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  }

  worksheet.getRow(topRow).height = 42;
  worksheet.getRow(companyRow).height = 22;

  let currentRow = startRow + 2;

  const addRow = (cells, height) => {
    const rowNumber = currentRow;
    currentRow += 1;
    let column = 1;

    cells.forEach((item) => {
      const span = item.span || 1;
      const cell = worksheet.getCell(rowNumber, column);
      const kind = item.kind || 'value';
      cell.value = item.value === undefined || item.value === null ? '' : item.value;

      if (kind === 'label') {
        excelLabelStyle(cell);
      } else if (kind === 'value') {
        excelValueStyle(cell);
      } else if (kind === 'mono') {
        cell.font = { name: 'Consolas', size: 9, color: { argb: 'FF161616' } };
        cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true, indent: 1 };
      } else if (kind === 'unit') {
        cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF161616' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      } else if (kind === 'section') {
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF333333' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCDCDC' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (kind === 'footer') {
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF555555' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }

      if (span > 1) {
        worksheet.mergeCells(rowNumber, column, rowNumber, column + span - 1);
      }
      for (let col = column; col < column + span; col += 1) {
        worksheet.getCell(rowNumber, col).border = excelBorder();
      }
      column += span;
    });

    worksheet.getRow(rowNumber).height = height || 22;
    return rowNumber;
  };

  addRow([
    { value: 'EQUIP:', kind: 'label' }, { value: badge.equipment || '', span: 2 },
    { value: 'TRIB:', kind: 'label' }, { value: badge.trib || '', span: 2 },
  ]);
  addRow([
    { value: 'ESTAÇÃO:', kind: 'label' }, { value: badge.site || '', span: 2 },
    { value: 'Painel Ethernet', kind: 'label' }, { value: badge.panelEthernet || '', span: 2 },
  ]);
  addRow([
    { value: 'DIREÇÃO:', kind: 'label' }, { value: badge.direction || '', span: 2 },
    { value: 'MODULAÇÃO:', kind: 'label' }, { value: badge.modulation || '', span: 2 },
  ]);
  addRow([
    { value: 'DISTÂNCIA ENLACE:', kind: 'label' }, { value: badge.linkDistance || '' },
    { value: '' },
    { value: 'Polariz.', kind: 'label' }, { value: badge.polarization || '', span: 2 },
  ]);

  addRow([{ value: 'CANAIS' + (badge.band ? ' · BANDA ' + badge.band : ''), span: 6, kind: 'section' }], 20);
  channels.forEach((channel, index) => {
    const polarization = polarizationShort(channel.polarization || badge.polarization);
    addRow([
      { value: 'CANAL ' + (index + 1) + ' TX (MHz):', kind: 'label' },
      { value: channel.tx || '', kind: 'mono' },
      { value: polarization, kind: 'unit' },
      { value: 'CANAL ' + (index + 1) + ' RX (MHz):', kind: 'label' },
      { value: channel.rx || '', kind: 'mono' },
      { value: polarization, kind: 'unit' },
    ]);
  });

  addRow([{ value: 'ALIMENTAÇÃO REDUNDANTE', span: 6, kind: 'section' }], 20);
  addRow([
    { value: 'ALIMENTAÇÃO A:', kind: 'label' }, { value: badge.powerA || '' },
    { value: badge.viaA || '', kind: 'unit' }, { value: 'DISJUNTOR A:', kind: 'label' },
    { value: badge.breakerA || '', span: 2 },
  ]);
  addRow([
    { value: 'ALIMENTAÇÃO B:', kind: 'label' }, { value: badge.powerB || '' },
    { value: badge.viaB || '', kind: 'unit' }, { value: 'DISJUNTOR B:', kind: 'label' },
    { value: badge.breakerB || '', span: 2 },
  ]);

  addRow([
    { value: 'ALTURA DA ANTENA:', kind: 'label' }, { value: badge.antennaHeight || '' }, { value: '' },
    { value: 'POTÊNCIA TX (dBm):', kind: 'label' }, { value: badge.txPower || '', span: 2 },
  ]);
  addRow([
    { value: 'COMP. DO CABO:', kind: 'label' }, { value: badge.cableLength || '' }, { value: '' },
    { value: 'POTÊNCIA RX (dBm):', kind: 'label' }, { value: badge.rxPower || '', span: 2 },
  ]);
  addRow([
    { value: 'IP LOCAL:', kind: 'label' }, { value: badge.ip || '', span: 2, kind: 'mono' },
    { value: 'ANTENA:', kind: 'label' }, { value: badge.antennaModel || '', span: 2 },
  ]);
  addRow([
    { value: 'IP REMOTO:', kind: 'label' }, { value: badge.gateway || '', span: 2, kind: 'mono' },
    { value: 'AZIMUTE:', kind: 'label' }, { value: badge.azimuth || '', span: 2 },
  ]);
  addRow([
    { value: 'MASK:', kind: 'label' }, { value: badge.netmask || '', span: 2, kind: 'mono' },
    { value: 'Gateway:', kind: 'label' }, { value: badge.networkGateway || '', span: 2, kind: 'mono' },
  ]);

  addRow([{ value: 'OBSERVAÇÕES', span: 6, kind: 'section' }], 20);
  const notesRow = addRow([{ value: badge.notes || '', span: 6 }], 48);
  worksheet.getCell(notesRow, 1).alignment = {
    vertical: 'top', horizontal: 'left', wrapText: true, indent: 1,
  };

  const spacerRow = currentRow;
  currentRow += 1;
  worksheet.getRow(spacerRow).height = 8;

  addRow([
    { value: 'AFL ENGENHARIA', span: 3, kind: 'footer' },
    { value: (badge.endLabel ? badge.endLabel + ' · ' : '') + 'AVIAT', span: 3, kind: 'footer' },
  ]);

  // Contorno externo contínuo (linha de corte do crachá).
  const lastRow = currentRow - 1;
  const cutBorder = { style: 'medium', color: { argb: 'FF000000' } };
  for (let row = startRow; row <= lastRow; row += 1) {
    const leftCell = worksheet.getCell(row, 1);
    const rightCell = worksheet.getCell(row, 6);
    leftCell.border = { ...leftCell.border, left: cutBorder };
    rightCell.border = { ...rightCell.border, right: cutBorder };
  }
  for (let col = 1; col <= 6; col += 1) {
    const topCell = worksheet.getCell(startRow, col);
    const bottomCell = worksheet.getCell(lastRow, col);
    topCell.border = { ...topCell.border, top: cutBorder };
    bottomCell.border = { ...bottomCell.border, bottom: cutBorder };
  }

  return lastRow;
}

async function exportBadgeExcel(badge) {
  const endA = buildEndBadge(badge, 'A');
  const endB = buildEndBadge(badge, 'B');
  const filenameBase = ['cracha', fileSlug(badge.site)]
    .filter(Boolean)
    .join('-') || 'cracha-microwave';
  const filename = filenameBase + '.xlsx';

  if (typeof ExcelJS === 'undefined') {
    const csvRows = [['Ponta', 'Campo', 'Valor']];
    [endA, endB].forEach((end) => {
      csvRows.push([end.endLabel]);
      csvRows.push(['Site', end.site || '']);
      csvRows.push(['Equipamento', end.equipment || '']);
      csvRows.push(['Direção', end.direction || '']);
      (end.channels || []).forEach((channel, index) => {
        csvRows.push(['Canal ' + (index + 1), 'TX ' + (channel.tx || '') + ' / RX ' + (channel.rx || '')]);
      });
      csvRows.push(['IP Local', end.ip || '']);
      csvRows.push(['IP Remoto', end.gateway || '']);
      csvRows.push([]);
    });
    downloadCsv(csvRows, filename);
    return 'csv';
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Microwave Tags';
  workbook.created = new Date();

  const badgeWidthCm = Math.min(13, Math.max(5, Number(currentSettings.badgeWidthCm) || 10));
  const sideMarginIn = ((21 - badgeWidthCm) / 2) / 2.54;

  const worksheet = workbook.addWorksheet('Ponta A e B', {
    views: [{ showGridLines: false }],
    pageSetup: {
      paperSize: 9,
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalCentered: true,
      // A4 retrato (21 cm) com margens laterais iguais para obter a largura configurada.
      margins: { left: sideMarginIn, right: sideMarginIn, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 },
    },
  });

  worksheet.columns = [
    { width: 24 }, { width: 22 }, { width: 16 }, { width: 20 }, { width: 16 }, { width: 19 },
  ];

  const lastA = addBadgeBlock(worksheet, endA, 1);
  worksheet.getRow(lastA + 1).height = 8;
  worksheet.getRow(lastA + 2).height = 8;
  const lastB = addBadgeBlock(worksheet, endB, lastA + 3);
  worksheet.pageSetup.printArea = 'A1:F' + lastB;

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(new Blob([buffer], { type: EXCEL_MIME }), filename);
  return 'xlsx';
}

// ---------------------------------------------------------------------------
// Ícones (Carbon inline, 32x32)
// ---------------------------------------------------------------------------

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

function AppButton({ kind = 'tertiary', icon, children, className = '', ...props }) {
  return (
    <button type="button" className={'cds--btn cds--btn--' + kind + ' app-btn ' + className} {...props}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <span>{children}</span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Componentes de formulário
// ---------------------------------------------------------------------------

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

function Modal({ open, title, label, onClose, children, footer, className = '' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return ReactDOM.createPortal(
    <div
      className="cds--modal is-visible"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={'cds--modal-container ' + className}>
        <div className="cds--modal-header">
          {label ? <p className="cds--modal-header__label">{label}</p> : null}
          <h2 className="cds--modal-header__heading">{title}</h2>
          <button type="button" className="cds--modal-close" aria-label="Fechar" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="cds--modal-content">{children}</div>
        {footer ? <div className="cds--modal-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}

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
  const cfg = settings || currentSettings || DEFAULT_SETTINGS;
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
  const logoSettings = settings || currentSettings;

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

function printBadge(badge, elementId) {
  const node = document.getElementById(elementId || 'badge-print');
  if (!node) return;

  let popup = null;
  try {
    popup = window.open('', '_blank');
  } catch (error) {
    popup = null;
  }

  if (!popup) {
    window.print();
    return;
  }

  const badgeWidth = (Number(currentSettings.badgeWidthCm) || 10) + 'cm';
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((element) => element.outerHTML)
    .join('\n');

  popup.document.open();
  popup.document.write(
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Crachá</title>' +
    styles +
    '<style>' +
    'html,body{margin:0;background:#fff}' +
    'body{padding:0;font-family:"IBM Plex Sans",sans-serif}' +
    '.badge-canvas{max-width:' + badgeWidth + ';width:' + badgeWidth + ';border:1px solid #000}' +
    '@page{size:A4 landscape;margin:10mm}' +
    '</style></head><body>' +
    node.outerHTML +
    '</body></html>'
  );
  popup.document.close();
  popup.document.title = 'Crachá · ' +
    (badge && badge.endLabel ? badge.endLabel + ' · ' : '') +
    (badge && badge.site ? badge.site : 'Microwave');

  setTimeout(() => {
    try {
      popup.focus();
      popup.print();
    } catch (error) {
      window.print();
    }
  }, 700);
}

function printBothBadges() {
  const nodes = ['badge-print-a', 'badge-print-b']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (nodes.length < 2) return;

  let popup = null;
  try {
    popup = window.open('', '_blank');
  } catch (error) {
    popup = null;
  }

  if (!popup) {
    window.print();
    return;
  }

  const badgeWidth = (Number(currentSettings.badgeWidthCm) || 10) + 'cm';
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((element) => element.outerHTML)
    .join('\n');

  popup.document.open();
  popup.document.write(
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Crachás</title>' +
    styles +
    '<style>' +
    'html,body{margin:0;background:#fff}' +
    'body{font-family:"IBM Plex Sans",sans-serif}' +
    '.badges-row{display:flex;gap:1cm;align-items:flex-start}' +
    '.badge-canvas{max-width:' + badgeWidth + ';width:' + badgeWidth + ';border:1px solid #000}' +
    '@page{size:A4 landscape;margin:10mm}' +
    '</style></head><body><div class="badges-row">' +
    nodes.map((node) => node.outerHTML).join('') +
    '</div></body></html>'
  );
  popup.document.close();
  popup.document.title = 'Crachás · Ponta A e Ponta B';

  setTimeout(() => {
    try {
      popup.focus();
      popup.print();
    } catch (error) {
      window.print();
    }
  }, 700);
}

// ---------------------------------------------------------------------------
// Ações da linha (menu suspenso)
// ---------------------------------------------------------------------------

function RowActions({ badge, onView, onDetails, onEdit, onExport, onDelete }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (menuRef.current && menuRef.current.contains(event.target)) return;
      if (triggerRef.current && triggerRef.current.contains(event.target)) return;
      setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        if (triggerRef.current) triggerRef.current.focus();
      }
    };
    const closeMenu = () => setOpen(false);

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', closeMenu);
    window.addEventListener('scroll', closeMenu, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
    };
  }, [open]);

  function toggleMenu() {
    if (open) {
      setOpen(false);
      return;
    }

    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 232;
    const menuHeight = 200;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top = spaceBelow >= menuHeight + 8
      ? rect.bottom + 4
      : Math.max(8, rect.top - menuHeight - 4);
    const left = Math.min(
      window.innerWidth - menuWidth - 8,
      Math.max(8, rect.right - menuWidth)
    );

    setPosition({ top, left });
    setOpen(true);
  }

  function run(action) {
    setOpen(false);
    action();
  }

  return (
    <div className="row-actions">
      <button
        ref={triggerRef}
        type="button"
        className="cds--btn cds--btn--ghost row-actions__trigger"
        title="Ações"
        aria-label={'Ações do crachá de ' + (badge.site || '')}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggleMenu}
      >
        <Icon name="overflow" size={18} />
      </button>

      {open ? ReactDOM.createPortal(
        <div
          ref={menuRef}
          className="row-menu"
          role="menu"
          aria-label={'Ações do crachá de ' + (badge.site || '')}
          style={{ top: position.top, left: position.left }}
        >
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onView(badge))}>
            <Icon name="view" size={16} />
            <span>Visualizar / Imprimir</span>
          </button>
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onDetails(badge))}>
            <Icon name="details" size={16} />
            <span>Detalhes</span>
          </button>
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onEdit(badge))}>
            <Icon name="edit" size={16} />
            <span>Editar</span>
          </button>
          <button type="button" role="menuitem" className="row-menu__item" onClick={() => run(() => onExport(badge))}>
            <Icon name="download" size={16} />
            <span>Exportar Excel</span>
          </button>
          <div className="row-menu__sep" role="separator" />
          <button
            type="button"
            role="menuitem"
            className="row-menu__item row-menu__item--danger"
            onClick={() => run(() => onDelete(badge))}
          >
            <Icon name="trash" size={16} />
            <span>Excluir</span>
          </button>
        </div>,
        document.body
      ) : null}
    </div>
  );
}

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
              <DetailItem label="Azimute" value={badge.azimuth} />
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

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

function App() {
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');

  const [view, setView] = useState('badges');
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });
  const [settingsDraft, setSettingsDraft] = useState({ ...DEFAULT_SETTINGS });
  const [settingsSaving, setSettingsSaving] = useState(false);

  const [sortKey, setSortKey] = useState('updatedAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(() => ({
    ...EMPTY_BADGE,
    channels: [{ tx: '', rx: '', polarization: '' }],
  }));
  const [formLogos, setFormLogos] = useState(() => ({
    manufacturerLogo: DEFAULT_SETTINGS.manufacturerLogo,
    integratorLogo: DEFAULT_SETTINGS.integratorLogo,
    operatorLogo: DEFAULT_SETTINGS.operatorLogo,
  }));
  const [formErrors, setFormErrors] = useState({});
  const [formAlert, setFormAlert] = useState('');
  const [saving, setSaving] = useState(false);

  const [preview, setPreview] = useState(null);
  const [previewEnd, setPreviewEnd] = useState('A');
  const [editEnd, setEditEnd] = useState('A');
  const [detailsBadge, setDetailsBadge] = useState(null);
  const [detailsEnd, setDetailsEnd] = useState('A');
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [toast, setToast] = useState(null);

  function applySettings(next) {
    const normalized = normalizeSettings(next);
    currentSettings = normalized;
    setSettings(normalized);
    setSettingsDraft(normalized);
    document.documentElement.style.setProperty('--badge-width', normalized.badgeWidthCm + 'cm');
  }

  async function loadSettings() {
    try {
      const stored = await gsRun('getSettings');
      applySettings(mergeSettingsWithLocalLogos(stored));
    } catch (error) {
      applySettings(mergeSettingsWithLocalLogos(DEFAULT_SETTINGS));
    }
  }

  async function loadBadges(silent) {
    if (!silent) setLoading(true);
    setLoadError('');
    try {
      const rows = await gsRun('listBadges');
      setBadges(Array.isArray(rows) ? rows : []);
    } catch (error) {
      setLoadError(cleanError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBadges();
    loadSettings();
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const latestBadges = useMemo(() => getLatestBadges(badges), [badges]);

  const filteredBadges = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return latestBadges;
    return latestBadges.filter((badge) =>
      [
        badge.aflCode, badge.revision, badge.site, badge.equipment, badge.manufacturer,
        badge.operator, badge.band, badge.ip, badge.gateway, badge.oc, badge.chave,
        badge.direction, badge.notes,
      ].some((value) => String(value || '').toLowerCase().includes(term))
    );
  }, [latestBadges, query]);

  const sortedBadges = useMemo(() => {
    const list = filteredBadges.slice();
    list.sort((a, b) => {
      const cmp = compareBadges(a, b, sortKey);
      if (cmp !== 0) return sortDir === 'asc' ? cmp : -cmp;
      // desempate estável e útil
      const bySite = String(a.site || '').localeCompare(String(b.site || ''), 'pt-BR', { sensitivity: 'base' });
      if (bySite !== 0) return bySite;
      return String(b.id || '').localeCompare(String(a.id || ''));
    });
    return list;
  }, [filteredBadges, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedBadges.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const pagedBadges = sortedBadges.slice(pageStart, pageStart + pageSize);

  useEffect(() => {
    setPage(1);
  }, [query, sortKey, sortDir, pageSize]);

  useEffect(() => {
    if (page !== currentPage) setPage(currentPage);
  }, [page, currentPage]);

  const sitesCount = useMemo(
    () => new Set(latestBadges.map((badge) => (badge.site || '').trim()).filter(Boolean)).size,
    [latestBadges]
  );

  const lastUpdate = latestBadges.length ? latestBadges[0].updatedAt : '';

  function openCreate() {
    setEditing(null);
    setEditEnd('A');
    setForm({
      ...EMPTY_BADGE,
      manufacturer: settings.manufacturer || DEFAULT_SETTINGS.manufacturer,
      integrator: settings.integrator || DEFAULT_SETTINGS.integrator,
      operator: settings.operator || DEFAULT_SETTINGS.operator,
      band: settings.defaultBand || '',
      polarization: settings.defaultPolarization || '',
      revision: 'RevA',
      channels: [{
        tx: '',
        rx: '',
        polarization: settings.defaultPolarization || '',
      }],
    });
    setFormLogos({
      manufacturerLogo: settings.manufacturerLogo || DEFAULT_SETTINGS.manufacturerLogo,
      integratorLogo: settings.integratorLogo || DEFAULT_SETTINGS.integratorLogo,
      operatorLogo: settings.operatorLogo || DEFAULT_SETTINGS.operatorLogo,
    });
    setFormErrors({});
    setFormAlert('');
    setFormOpen(true);
  }

  function openEdit(badge) {
    setEditing(badge);
    setEditEnd('A');
    const nextForm = toFormValues(badge);
    // A revisão exibida é a atual; ao salvar, o sistema gera automaticamente a próxima.
    nextForm.revision = normalizeRevision(badge.revision) || 'RevA';
    setForm(nextForm);
    setFormLogos({
      manufacturerLogo: settings.manufacturerLogo || DEFAULT_SETTINGS.manufacturerLogo,
      integratorLogo: settings.integratorLogo || DEFAULT_SETTINGS.integratorLogo,
      operatorLogo: settings.operatorLogo || DEFAULT_SETTINGS.operatorLogo,
    });
    setFormErrors({});
    setFormAlert('');
    setFormOpen(true);
  }

  function openPreview(badge) {
    setPreviewEnd('A');
    setPreview(badge);
  }

  function openDetails(badge) {
    setDetailsBadge(badge);
    setDetailsEnd('A');
    setView('details');
  }

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'updatedAt' || key === 'revision' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  function updateSetting(key, value) {
    setSettingsDraft((current) => ({ ...current, [key]: value }));
  }

  function selectFormLogo(logoKey, image, nameKey, name) {
    setFormLogos((current) => ({ ...current, [logoKey]: image }));
    if (nameKey && name) {
      setField(nameKey, name);
    }
    // Aplica a seleção globalmente para o crachá/preview/impressão.
    const next = normalizeSettings({ ...currentSettings, [logoKey]: image });
    if (nameKey && name && !String(next[nameKey] || '').trim()) next[nameKey] = name;
    currentSettings = next;
    setSettings(next);
    setSettingsDraft((current) => ({ ...current, [logoKey]: image, ...(nameKey && name && !String(current[nameKey] || '').trim() ? { [nameKey]: name } : {}) }));
    saveLocalLogoSettings(next);
  }

  const formLogoSettings = useMemo(() => normalizeSettings({
    ...settings,
    manufacturerLogo: formLogos.manufacturerLogo || settings.manufacturerLogo || '',
    integratorLogo: formLogos.integratorLogo || settings.integratorLogo || '',
    operatorLogo: formLogos.operatorLogo || settings.operatorLogo || '',
  }), [settings, formLogos]);

  async function handleSaveSettings(event) {
    if (event) event.preventDefault();

    const width = Number(settingsDraft.badgeWidthCm);
    if (!Number.isFinite(width) || width < 5 || width > 13) {
      setToast({
        kind: 'error',
        title: 'Largura inválida',
        message: 'Informe uma largura entre 5 e 13 cm.',
      });
      return;
    }

    setSettingsSaving(true);
    try {
      const payload = normalizeSettings({
        ...settingsDraft,
        badgeWidthCm: Math.round(width * 10) / 10,
      });

      // Logos (principalmente imagens enviadas) podem exceder o limite do
      // PropertiesService. Persistimos logos localmente e salvamos no backend
      // apenas as configurações textuais/numéricas.
      const backendPayload = {
        manufacturer: payload.manufacturer,
        integrator: payload.integrator,
        operator: payload.operator,
        defaultBand: payload.defaultBand,
        defaultPolarization: payload.defaultPolarization,
        badgeWidthCm: payload.badgeWidthCm,
      };

      let savedBase = backendPayload;
      try {
        savedBase = await gsRun('saveSettings', backendPayload);
      } catch (error) {
        // Mantém funcionamento offline/local mesmo sem backend.
        savedBase = backendPayload;
      }

      const merged = normalizeSettings({
        ...savedBase,
        manufacturerLogo: payload.manufacturerLogo,
        integratorLogo: payload.integratorLogo,
        operatorLogo: payload.operatorLogo,
        customLogos: payload.customLogos,
      });
      saveLocalLogoSettings(merged);
      applySettings(merged);
      setToast({
        kind: 'success',
        title: 'Configurações salvas',
        message: 'Os padrões, logos e a largura do crachá foram atualizados.',
      });
    } catch (error) {
      setToast({
        kind: 'error',
        title: 'Não foi possível salvar',
        message: cleanError(error),
      });
    } finally {
      setSettingsSaving(false);
    }
  }

  async function handleUploadLogo(category, nameKey, logoKey, file) {
    try {
      const image = await readImageAsDataUrl(file, 900);
      const baseName = String(file.name || 'Logo').replace(/\.[^.]+$/, '').trim() || 'Logo personalizada';
      setSettingsDraft((current) => {
        const next = normalizeSettings(current);
        const custom = normalizeCustomLogos(next.customLogos);
        const list = custom[category] || [];
        const withoutDup = list.filter((item) => item.image !== image);
        custom[category] = withoutDup.concat([{ name: baseName.slice(0, 60), image }]).slice(-8);
        next.customLogos = custom;
        next[logoKey] = image;
        if (!String(next[nameKey] || '').trim()) next[nameKey] = baseName.slice(0, 60);
        return next;
      });
      setToast({ kind: 'success', title: 'Logo adicionada', message: 'Imagem carregada. Clique em “Salvar configurações” para aplicar.' });
    } catch (error) {
      setToast({ kind: 'error', title: 'Não foi possível carregar a imagem', message: cleanError(error) });
    }
  }

  function handleRemoveCustomLogo(category, image, logoKey) {
    setSettingsDraft((current) => {
      const next = normalizeSettings(current);
      const custom = normalizeCustomLogos(next.customLogos);
      custom[category] = (custom[category] || []).filter((item) => item.image !== image);
      next.customLogos = custom;
      if (next[logoKey] === image) next[logoKey] = '';
      return next;
    });
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setFormAlert('');
  }

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function setChannelField(index, key, value) {
    setForm((current) => ({
      ...current,
      channels: current.channels.map((channel, channelIndex) => (
        channelIndex === index ? { ...channel, [key]: value } : channel
      )),
    }));
  }

  function addChannel() {
    setForm((current) => ({
      ...current,
      channels: current.channels.concat({
        tx: '',
        rx: '',
        polarization: current.polarization || '',
      }),
    }));
  }

  function removeChannel(index) {
    setForm((current) => {
      if (current.channels.length <= 1) return current;
      return {
        ...current,
        channels: current.channels.filter((_, channelIndex) => channelIndex !== index),
      };
    });
  }

  async function saveBadge(event) {
    if (event) event.preventDefault();
    const errors = validateForm(form);
    setFormErrors(errors);
    setFormAlert('');
    if (Object.keys(errors).length) return;

    setSaving(true);
    try {
      if (editing) {
        const nextRevision = getNextRevisionForBadge(badges, { ...editing, ...form });
        const newPayload = { ...form, revision: nextRevision };

        // Cria um novo registro como próxima revisão e preserva o registro anterior no histórico.
        await gsRun('createBadge', newPayload);

        setFormOpen(false);
        setToast({
          kind: 'success',
          title: 'Nova revisão gerada',
          message: (form.site || editing.site || 'Crachá') + ' foi salvo como ' + nextRevision + '.',
        });
      } else {
        const normalizedForm = { ...form, revision: normalizeRevision(form.revision) || 'RevA' };
        await gsRun('createBadge', normalizedForm);
        setFormOpen(false);
        setToast({
          kind: 'success',
          title: 'Crachá criado',
          message: normalizedForm.site.trim() + ' foi cadastrado com sucesso.',
        });
      }
      await loadBadges(true);
    } catch (error) {
      setFormAlert(cleanError(error));
    } finally {
      setSaving(false);
    }
  }


  async function confirmDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      const site = deleting.site;
      await gsRun('deleteBadge', deleting.id);
      setDeleting(null);
      setToast({ kind: 'success', title: 'Crachá excluído', message: site + ' foi removido da planilha.' });
      await loadBadges(true);
    } catch (error) {
      setToast({ kind: 'error', title: 'Não foi possível excluir', message: cleanError(error) });
    } finally {
      setDeletingBusy(false);
    }
  }

  function exportToast(format, message) {
    setToast({
      kind: 'success',
      title: format === 'xlsx' ? 'Arquivo Excel gerado' : 'Arquivo CSV gerado',
      message: format === 'xlsx'
        ? message
        : 'A biblioteca Excel não carregou; o download foi feito em CSV.',
    });
  }

  async function handleExportBadge(badge) {
    try {
      const format = await exportBadgeExcel(badge);
      exportToast(format, 'Crachá de ' + (badge.site || 'Microwave') + ' exportado em .xlsx.');
    } catch (error) {
      setToast({ kind: 'error', title: 'Falha ao exportar', message: cleanError(error) });
    }
  }

  const totalLabel = loading ? '…' : latestBadges.length;
  const sitesLabel = loading ? '…' : sitesCount;
  const editBadge = buildEndBadge(form, editEnd);
  const previewBadge = preview ? buildEndBadge(preview, previewEnd) : null;
  const previewBadgeA = preview ? buildEndBadge(preview, 'A') : null;
  const previewBadgeB = preview ? buildEndBadge(preview, 'B') : null;
  const detailsSource = detailsBadge ? (badges.find((item) => item.id === detailsBadge.id) || detailsBadge) : null;

  return (
    <React.Fragment>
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
            className={'app-header__link app-header__button' + (view === 'settings' ? ' is-active' : '')}
            onClick={() => setView(view === 'settings' ? 'badges' : 'settings')}
          >
            <Icon name={view === 'settings' ? 'back' : 'settings'} size={14} />
            <span>{view === 'settings' ? 'Crachás' : 'Configurações'}</span>
          </button>
        </nav>
      </header>

      {view === 'settings' ? (
        <SettingsPage
          draft={settingsDraft}
          onChange={updateSetting}
          onSave={handleSaveSettings}
          onReset={() => setSettingsDraft(normalizeSettings(DEFAULT_SETTINGS))}
          saving={settingsSaving}
          onBack={() => setView('badges')}
          onUploadLogo={handleUploadLogo}
          onRemoveCustomLogo={handleRemoveCustomLogo}
        />
      ) : view === 'details' && detailsSource ? (
        <BadgeDetailsPage
          badge={detailsSource}
          end={detailsEnd}
          onChangeEnd={setDetailsEnd}
          onBack={() => { setView('badges'); setDetailsBadge(null); }}
          onEdit={(badge) => { setView('badges'); openEdit(badge); }}
          onExport={handleExportBadge}
          onView={openPreview}
          settings={settings}
          allBadges={badges}
        />
      ) : view === 'details' ? (
        <main className="page">
          <section className="empty-state">
            <div className="empty-state__icon"><Icon name="warning" size={48} /></div>
            <h3>Crachá não encontrado</h3>
            <p>O registro pode ter sido removido ou ainda não foi carregado.</p>
            <AppButton kind="tertiary" onClick={() => setView('badges')}>Voltar à lista</AppButton>
          </section>
        </main>
      ) : (
      <main className="page">
        <section className="page-heading">
          <div>
            <h1>Crachás de identificação</h1>
            <p className="page-description">
              Cadastre, edite e imprima as tags dos enlaces de microwave. Os dados são
              persistidos automaticamente.
            </p>
          </div>
          <AppButton kind="primary" icon="add" onClick={openCreate}>Novo crachá</AppButton>
        </section>

        <section className="metrics" aria-label="Resumo">
          <div className="metric">
            <span className="metric__label">Crachás cadastrados</span>
            <span className="metric__value">{totalLabel}</span>
          </div>
          <div className="metric">
            <span className="metric__label">Sites únicos</span>
            <span className="metric__value">{sitesLabel}</span>
          </div>
          <div className="metric">
            <span className="metric__label">Última atualização</span>
            <span className="metric__value metric__value--small">
              {lastUpdate ? formatDateTime(lastUpdate) : '—'}
              <span className="metric__hint">Dados salvos na planilha</span>
            </span>
          </div>
        </section>

        {loadError ? (
          <div className="load-error" role="alert">
            <span className="load-error__icon"><Icon name="warning" size={20} /></span>
            <div className="load-error__content">
              <strong>Não foi possível carregar os crachás</strong>
              <p>{loadError}</p>
            </div>
            <button type="button" className="cds--btn cds--btn--tertiary" onClick={() => loadBadges()}>
              Tentar novamente
            </button>
          </div>
        ) : null}

        <section className="table-card" aria-label="Lista de crachás">
          <div className="table-toolbar">
            <div className="search-wrap">
              <div className="cds--search" role="search">
                <div className="cds--search-magnifier" aria-hidden="true">
                  <Icon name="search" size={16} />
                </div>
                <input
                  type="search"
                  className="cds--search-input"
                  placeholder="Buscar por AFL code, site, equipamento, fabricante, operadora ou banda"
                  aria-label="Buscar crachás"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query ? (
                  <button
                    type="button"
                    className="cds--search-close"
                    aria-label="Limpar busca"
                    onClick={() => setQuery('')}
                  >
                    <Icon name="close" size={16} />
                  </button>
                ) : null}
              </div>
            </div>
            <div className="toolbar-side">
              <span className="result-count">{sortedBadges.length} de {latestBadges.length} registros</span>
              <AppButton kind="ghost" icon="refresh" onClick={() => loadBadges()} disabled={loading}>
                Atualizar
              </AppButton>
            </div>
          </div>

          <div className="table-scroll">
            <table className="cds--data-table cds--data-table--zebra">
              <thead>
                <tr>
                  {[
                    { key: 'aflCode', label: 'AFL Code' },
                    { key: 'site', label: 'Site / Equipamento' },
                    { key: 'manufacturer', label: 'Fabricante' },
                    { key: 'operator', label: 'Operadora' },
                    { key: 'band', label: 'Banda' },
                    { key: 'revision', label: 'Revisão' },
                  ].map((col) => {
                    const active = sortKey === col.key;
                    const ariaSort = active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
                    return (
                      <th key={col.key} scope="col" aria-sort={ariaSort}>
                        <button
                          type="button"
                          className={'table-sort-btn' + (active ? ' is-active' : '')}
                          onClick={() => toggleSort(col.key)}
                          title={'Ordenar por ' + col.label}
                        >
                          <span className="cds--table-header-label">{col.label}</span>
                          <span className="table-sort-indicator" aria-hidden="true">
                            {active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                  <th scope="col" style={{ textAlign: 'right' }}>
                    <span className="cds--table-header-label">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr className="skeleton-row" key={'skeleton-' + index}>
                      {Array.from({ length: 7 }).map((__, cell) => (
                        <td key={cell}><div className="skeleton" style={{ width: cell === 1 ? '70%' : '55%' }} /></td>
                      ))}
                    </tr>
                  ))
                ) : null}

                {!loading && pagedBadges.map((badge) => (
                  <tr key={badge.id}>
                    <td>
                      <span className="mono">{badge.aflCode || '—'}</span>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <strong>{badge.site || '—'}</strong>
                        <span className="cell-muted">{badge.equipment || 'Microwave'}</span>
                      </div>
                    </td>
                    <td>
                      <span>{badge.manufacturer || '—'}</span>
                    </td>
                    <td>
                      <span>{badge.operator || '—'}</span>
                    </td>
                    <td>
                      <span>{badge.band || '—'}</span>
                    </td>
                    <td>
                      <span className="mono">{badge.revision || '—'}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <RowActions
                        badge={badge}
                        onView={openPreview}
                        onDetails={openDetails}
                        onEdit={openEdit}
                        onExport={handleExportBadge}
                        onDelete={setDeleting}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && sortedBadges.length > 0 ? (
            <div className="table-pagination" aria-label="Paginação da tabela">
              <div className="table-pagination__left">
                <label className="table-pagination__label" htmlFor="page-size">Itens por página</label>
                <select
                  id="page-size"
                  className="cds--select-input table-pagination__select"
                  value={pageSize}
                  onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}
                >
                  {[10, 20, 50].map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
                <span className="table-pagination__range">
                  {sortedBadges.length === 0 ? '0' : (pageStart + 1) + '–' + Math.min(pageStart + pageSize, sortedBadges.length)} de {sortedBadges.length}
                </span>
              </div>
              <div className="table-pagination__right">
                <button
                  type="button"
                  className="cds--btn cds--btn--ghost cds--btn--sm"
                  onClick={() => setPage(1)}
                  disabled={currentPage <= 1}
                >
                  Primeira
                </button>
                <button
                  type="button"
                  className="cds--btn cds--btn--ghost cds--btn--sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                >
                  Anterior
                </button>
                <span className="table-pagination__page">Página {currentPage} de {totalPages}</span>
                <button
                  type="button"
                  className="cds--btn cds--btn--ghost cds--btn--sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                >
                  Próxima
                </button>
                <button
                  type="button"
                  className="cds--btn cds--btn--ghost cds--btn--sm"
                  onClick={() => setPage(totalPages)}
                  disabled={currentPage >= totalPages}
                >
                  Última
                </button>
              </div>
            </div>
          ) : null}

          {!loading && latestBadges.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon"><Icon name="broadcast" size={56} /></div>
              <h3>Nenhum crachá cadastrado</h3>
              <p>
                Crie o primeiro crachá para identificar os equipamentos de microwave
                do site.
              </p>
              <AppButton kind="primary" icon="add" onClick={openCreate}>Criar primeiro crachá</AppButton>
            </div>
          ) : null}

          {!loading && badges.length > 0 && sortedBadges.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon"><Icon name="search" size={48} /></div>
              <h3>Nenhum resultado para “{query}”</h3>
              <p>Tente buscar por AFL code, site, equipamento, fabricante, operadora ou banda.</p>
              <AppButton kind="tertiary" onClick={() => setQuery('')}>Limpar busca</AppButton>
            </div>
          ) : null}
        </section>

        <footer className="page-footer">
          <span>Microwave Tags</span>
        </footer>
      </main>
      )}

      <Modal
        open={formOpen}
        title={editing ? 'Editar crachá (gera nova revisão)' : 'Novo crachá'}
        label="Identificação de campo"
        onClose={closeForm}
        className="badge-form-modal"
        footer={
          <React.Fragment>
            <button type="button" className="cds--btn cds--btn--secondary" onClick={closeForm} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="badge-form" className="cds--btn cds--btn--primary" disabled={saving}>
              {saving ? 'Salvando…' : editing ? 'Salvar como nova revisão' : 'Criar crachá'}
            </button>
          </React.Fragment>
        }
      >
        <div className="edit-layout">
          <form id="badge-form" onSubmit={saveBadge} noValidate>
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

          <section className="form-section">
            <h3 className="form-section__title">Identificação</h3>
            <div className="form-grid">
              <Field
                id="site"
                label="Site"
                required
                value={form.site}
                onChange={(value) => setField('site', value)}
                placeholder="Ex.: BRAVO ARM. GERAIS LTDA"
                error={formErrors.site}
                maxLength={200}
              />
              <Field
                id="equipment"
                label="Equipamento"
                value={form.equipment}
                onChange={(value) => setField('equipment', value)}
                placeholder="Ex.: iPASO 200 IHG 15G-28MBW"
                maxLength={200}
              />
              <Field
                id="operator"
                label="Operadora"
                value={form.operator}
                onChange={(value) => setField('operator', value)}
                placeholder="Ex.: Vivo"
                maxLength={200}
              />
              <Field
                id="manufacturer"
                label="Fabricante"
                value={form.manufacturer}
                onChange={(value) => setField('manufacturer', value)}
                placeholder="Ex.: Aviat Networks"
                maxLength={200}
              />
              <Field
                id="integrator"
                label="Integradora"
                value={form.integrator}
                onChange={(value) => setField('integrator', value)}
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
                  onSelect={selectFormLogo}
                />
                <LogoInlinePicker
                  label="Integradora"
                  category="integrators"
                  nameKey="integrator"
                  logoKey="integratorLogo"
                  settings={formLogoSettings}
                  onSelect={selectFormLogo}
                />
                <LogoInlinePicker
                  label="Operadora"
                  category="operators"
                  nameKey="operator"
                  logoKey="operatorLogo"
                  settings={formLogoSettings}
                  onSelect={selectFormLogo}
                />
              </div>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Controle interno</h3>
            <p className="form-section__hint">
              Identificações administrativas para controle e rastreio. Ao editar e salvar um crachá, a revisão é incrementada automaticamente (RevA, RevB, RevC...).
            </p>
            <div className="form-grid">
              <Field
                id="aflCode"
                label="AFL Code"
                mono
                value={form.aflCode}
                onChange={(value) => setField('aflCode', value)}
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
                    onChange={(event) => setField('revision', event.target.value)}
                    placeholder="RevA"
                    maxLength={20}
                  />
                  <button
                    type="button"
                    className="cds--btn cds--btn--tertiary cds--btn--sm"
                    onClick={() => setField('revision', nextRevisionValue(form.revision || 'RevA'))}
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
                onChange={(value) => setField('oc', value)}
                placeholder="Ex.: OC-12345"
                maxLength={100}
              />
              <Field
                id="chave"
                label="CHAVE"
                mono
                value={form.chave}
                onChange={(value) => setField('chave', value)}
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
                  onChange={(value) => setField('powerA', value)}
                  placeholder="DC -48"
                  maxLength={50}
                />
                <Field
                  id="viaA"
                  label="Via"
                  value={form.viaA}
                  onChange={(value) => setField('viaA', value)}
                  placeholder="VIA A"
                  maxLength={50}
                />
                <Field
                  id="breakerA"
                  label="Disjuntor"
                  value={form.breakerA}
                  onChange={(value) => setField('breakerA', value)}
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
                  onChange={(value) => setField('powerB', value)}
                  placeholder="DC -48"
                  maxLength={50}
                />
                <Field
                  id="viaB"
                  label="Via"
                  value={form.viaB}
                  onChange={(value) => setField('viaB', value)}
                  placeholder="VIA B"
                  maxLength={50}
                />
                <Field
                  id="breakerB"
                  label="Disjuntor"
                  value={form.breakerB}
                  onChange={(value) => setField('breakerB', value)}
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
                onChange={(value) => setField('trib', value)}
                placeholder="Ex.: 12345"
                maxLength={50}
              />
              <Field
                id="panelEthernet"
                label="Painel Ethernet"
                value={form.panelEthernet}
                onChange={(value) => setField('panelEthernet', value)}
                placeholder="Ex.: Painel 01"
                maxLength={100}
              />
              <Field
                id="direction"
                label="Direção"
                value={form.direction}
                onChange={(value) => setField('direction', value)}
                placeholder="Ex.: ROPSP"
                maxLength={100}
              />
              <Field
                id="modulation"
                label="Modulação"
                value={form.modulation}
                onChange={(value) => setField('modulation', value)}
                placeholder="Ex.: 1024QAM"
                maxLength={50}
              />
              <Field
                id="linkDistance"
                label="Distância do Enlace"
                value={form.linkDistance}
                onChange={(value) => setField('linkDistance', value)}
                placeholder="Ex.: 6.84 Km"
                maxLength={50}
              />
              <Field
                id="band"
                label="Banda utilizada"
                value={form.band}
                onChange={(value) => setField('band', value)}
                placeholder="Ex.: 15 GHz"
                maxLength={50}
              />
              <Field
                id="polarization"
                label="Polarização"
                value={form.polarization}
                onChange={(value) => setField('polarization', value)}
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
                    onChange={(value) => setChannelField(index, 'tx', value)}
                    placeholder="Ex.: 23065.00"
                    maxLength={30}
                  />
                  <Field
                    id={'channel-rx-' + index}
                    label="RX (MHz)"
                    mono
                    value={channel.rx}
                    onChange={(value) => setChannelField(index, 'rx', value)}
                    placeholder="Ex.: 21833.00"
                    maxLength={30}
                  />
                  <Field
                    id={'channel-pol-' + index}
                    label="Polarização"
                    value={channel.polarization}
                    onChange={(value) => setChannelField(index, 'polarization', value)}
                    placeholder="V ou H"
                    maxLength={20}
                  />
                  <button
                    type="button"
                    className="cds--btn cds--btn--ghost channel-row__remove"
                    title={'Remover canal ' + (index + 1)}
                    aria-label={'Remover canal ' + (index + 1)}
                    onClick={() => removeChannel(index)}
                    disabled={form.channels.length <= 1}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </div>
              ))}
            </div>
            <div className="channel-actions">
              <AppButton kind="ghost" icon="add" onClick={addChannel}>Adicionar canal</AppButton>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Antena e potência</h3>
            <div className="form-grid">
              <Field
                id="antennaHeight"
                label="Altura da Antena"
                value={form.antennaHeight}
                onChange={(value) => setField('antennaHeight', value)}
                placeholder="Ex.: 12,50m"
                maxLength={50}
              />
              <Field
                id="txPower"
                label="Potência TX (dBm)"
                mono
                value={form.txPower}
                onChange={(value) => setField('txPower', value)}
                placeholder="Ex.: 19.00"
                maxLength={30}
              />
              <Field
                id="cableLength"
                label="Comprimento do Cabo"
                value={form.cableLength}
                onChange={(value) => setField('cableLength', value)}
                placeholder="Ex.: 70m"
                maxLength={50}
              />
              <Field
                id="rxPower"
                label="Potência RX (dBm)"
                mono
                value={form.rxPower}
                onChange={(value) => setField('rxPower', value)}
                placeholder="Ex.: -38.12"
                maxLength={30}
              />
              <Field
                id="antennaModel"
                label="Modelo da Antena"
                value={form.antennaModel}
                onChange={(value) => setField('antennaModel', value)}
                placeholder="Ex.: PS-23000-41-06-DP-UHP"
                maxLength={120}
              />
              <Field
                id="azimuth"
                label="Azimute"
                mono
                value={form.azimuth}
                onChange={(value) => setField('azimuth', value)}
                placeholder="Ex.: 340.24"
                maxLength={30}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Ponta B — antena</h3>
            <p className="form-section__hint">
              Preencha somente se a antena da Ponta B for diferente. Em branco, o crachá da Ponta B usa os dados da Ponta A.
            </p>
            <div className="form-grid">
              <Field
                id="antennaHeightB"
                label="Altura da Antena (Ponta B)"
                value={form.antennaHeightB}
                onChange={(value) => setField('antennaHeightB', value)}
                placeholder="Ex.: 15,00m"
                maxLength={50}
              />
              <Field
                id="antennaModelB"
                label="Modelo da Antena (Ponta B)"
                value={form.antennaModelB}
                onChange={(value) => setField('antennaModelB', value)}
                placeholder="Ex.: PS-23000-41-06-DP-UHP"
                maxLength={120}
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
                onChange={(value) => setField('ip', value)}
                placeholder="10.179.195.211"
                error={formErrors.ip}
                maxLength={15}
              />
              <Field
                id="gateway"
                label="IP Remoto"
                mono
                value={form.gateway}
                onChange={(value) => setField('gateway', value)}
                placeholder="10.179.195.210"
                error={formErrors.gateway}
                maxLength={15}
              />
              <Field
                id="netmask"
                label="Máscara"
                mono
                value={form.netmask}
                onChange={(value) => setField('netmask', value)}
                placeholder="255.255.255.248"
                error={formErrors.netmask}
                maxLength={15}
              />
              <Field
                id="networkGateway"
                label="Gateway"
                mono
                value={form.networkGateway}
                onChange={(value) => setField('networkGateway', value)}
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
                    onChange={(event) => setField('notes', event.target.value)}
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
                onClick={() => printBadge(editBadge, 'badge-live-preview')}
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
                onClick={() => setEditEnd('A')}
              >
                Ponta A
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editEnd === 'B'}
                className={'end-switch__btn' + (editEnd === 'B' ? ' is-active' : '')}
                onClick={() => setEditEnd('B')}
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

      <Modal
        open={Boolean(preview)}
        title="Pré-visualização do crachá"
        label={previewBadge ? previewBadge.endLabel + ' · ' + previewBadge.site : ''}
        onClose={() => setPreview(null)}
        className="badge-preview-modal"
        footer={
          <React.Fragment>
            <button type="button" className="cds--btn cds--btn--secondary" onClick={() => setPreview(null)}>
              Fechar
            </button>
            <button
              type="button"
              className="cds--btn cds--btn--tertiary"
              onClick={() => {
                const badge = preview;
                setPreview(null);
                openEdit(badge);
              }}
            >
              Editar
            </button>
            <button
              type="button"
              className="cds--btn cds--btn--tertiary"
              onClick={() => handleExportBadge(preview)}
            >
              Exportar Excel
            </button>
            <button type="button" className="cds--btn cds--btn--primary" onClick={() => printBadge(previewBadge)}>
              Imprimir
            </button>
          </React.Fragment>
        }
      >
        {preview ? (
          <React.Fragment>
            <div className="preview-toolbar">
              <p className="preview-toolbar__hint">
                Layout pronto para impressão em A4 paisagem. Confira os dados antes de imprimir.
              </p>
              <div className="preview-actions">
                <div className="end-switch" role="tablist" aria-label="Ponta do enlace">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewEnd === 'A'}
                    className={'end-switch__btn' + (previewEnd === 'A' ? ' is-active' : '')}
                    onClick={() => setPreviewEnd('A')}
                  >
                    Ponta A
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewEnd === 'B'}
                    className={'end-switch__btn' + (previewEnd === 'B' ? ' is-active' : '')}
                    onClick={() => setPreviewEnd('B')}
                  >
                    Ponta B
                  </button>
                </div>
                <AppButton kind="ghost" onClick={printBothBadges}>Imprimir A e B</AppButton>
              </div>
            </div>
            <div className="badge-stage">
              <BadgePreview badge={previewBadge} id="badge-print" settings={settings} />
            </div>
            <div className="print-pair" aria-hidden="true">
              {previewBadgeA ? <BadgePreview badge={previewBadgeA} id="badge-print-a" settings={settings} /> : null}
              {previewBadgeB ? <BadgePreview badge={previewBadgeB} id="badge-print-b" settings={settings} /> : null}
            </div>
          </React.Fragment>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        title="Excluir crachá?"
        label="Ação irreversível"
        onClose={() => {
          if (!deletingBusy) setDeleting(null);
        }}
        footer={
          <React.Fragment>
            <button
              type="button"
              className="cds--btn cds--btn--secondary"
              onClick={() => setDeleting(null)}
              disabled={deletingBusy}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="cds--btn cds--btn--danger"
              onClick={confirmDelete}
              disabled={deletingBusy}
            >
              {deletingBusy ? 'Excluindo…' : 'Excluir crachá'}
            </button>
          </React.Fragment>
        }
      >
        <div className="confirm-body">
          <span className="confirm-body__icon"><Icon name="warning" size={24} /></span>
          <div>
            <p>
              O crachá <strong>{deleting ? deleting.site : ''}</strong> será removido
              permanentemente.
            </p>
            <p>Essa ação não poderá ser desfeita.</p>
          </div>
        </div>
      </Modal>

      {toast ? (
        <div className="toast-stack" role="status" aria-live="polite">
          <div className={'toast' + (toast.kind === 'error' ? ' toast--error' : '')}>
            <span className="toast__icon">
              <Icon name={toast.kind === 'error' ? 'warning' : 'check'} size={20} />
            </span>
            <div className="toast__content">
              <p className="toast__title">{toast.title}</p>
              {toast.message ? <p className="toast__message">{toast.message}</p> : null}
            </div>
            <button type="button" className="toast__close" onClick={() => setToast(null)} aria-label="Fechar aviso">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
      ) : null}
    </React.Fragment>
  );
}

export default App;
