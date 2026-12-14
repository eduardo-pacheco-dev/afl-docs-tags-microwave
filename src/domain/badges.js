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
  azimuthB: '',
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
  'oc', 'chave', 'aflCode', 'revision', 'antennaHeightB', 'antennaModelB', 'azimuthB',
];


const IPV4_PATTERN = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;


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
  const band = String((badge && badge.band) || '').trim().toLowerCase();

  // O mesmo AFL Code pode originar crachás diferentes desde que a banda mude.
  if (code) return 'code:' + code + '|band:' + band;

  const site = String((badge && badge.site) || '').trim().toLowerCase();
  const equipment = String((badge && badge.equipment) || '').trim().toLowerCase();
  const operator = String((badge && badge.operator) || '').trim().toLowerCase();
  const fallback = [site, equipment, operator, band].join('|');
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
      azimuth: source.azimuthB || source.azimuth || '',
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


export {
  EMPTY_BADGE,
  BADGE_FIELDS,
  IPV4_PATTERN,
  normalizeRevision,
  revisionToIndex,
  indexToRevision,
  nextRevisionValue,
  badgeVersionKey,
  getNextRevisionForBadge,
  badgeTimestamp,
  getLatestBadges,
  compareBadges,
  formChannelsFromBadge,
  toFormValues,
  buildEndBadge,
  validateForm,
};
