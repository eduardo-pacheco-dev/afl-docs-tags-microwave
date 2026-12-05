/**
 * Microwave Badge Manager — backend (Google Apps Script)
 *
 * Persistência: Google Sheets.
 * A planilha é criada automaticamente no primeiro acesso e o ID fica salvo
 * nas Script Properties do projeto.
 *
 * Funções públicas chamadas pelo front-end via google.script.run:
 *   listBadges()
 *   createBadge(data)
 *   updateBadge(id, data)
 *   deleteBadge(id)
 *   getAppInfo()
 */

const CONFIG = {
  sheetName: 'Crachas',
  spreadsheetTitle: 'Microwave · Crachás',
  propertyKey: 'MICROWAVE_BADGE_SPREADSHEET_ID',
  settingsKey: 'MICROWAVE_BADGE_SETTINGS',
};

const DEFAULT_SETTINGS = {
  manufacturer: 'Aviat Networks',
  integrator: 'AFL Engenharia',
  operator: 'Vivo',
  manufacturerLogo: '',
  integratorLogo: '',
  operatorLogo: '',
  customLogos: { manufacturers: [], integrators: [], operators: [] },
  defaultBand: '',
  defaultPolarization: 'VERTICAL',
  badgeWidthCm: 10,
};

/**
 * Ordem oficial das colunas. O cabeçalho da planilha usa os labels e o
 * front-end usa as keys.
 */
const FIELDS = [
  { key: 'id', label: 'ID', width: 150 },
  { key: 'createdAt', label: 'Criado em', width: 170 },
  { key: 'updatedAt', label: 'Atualizado em', width: 170 },
  { key: 'site', label: 'Site', width: 220 },
  { key: 'equipment', label: 'Equipamento', width: 190 },
  { key: 'manufacturer', label: 'Fabricante', width: 130 },
  { key: 'integrator', label: 'Integradora', width: 150 },
  { key: 'operator', label: 'Operadora', width: 120 },
  { key: 'powerA', label: 'Fonte A', width: 90 },
  { key: 'viaA', label: 'Via A', width: 90 },
  { key: 'breakerA', label: 'Disjuntor A', width: 110 },
  { key: 'powerB', label: 'Fonte B', width: 90 },
  { key: 'viaB', label: 'Via B', width: 90 },
  { key: 'breakerB', label: 'Disjuntor B', width: 110 },
  { key: 'ip', label: 'IP Local', width: 140 },
  { key: 'gateway', label: 'IP Remoto', width: 140 },
  { key: 'netmask', label: 'Máscara', width: 140 },
  { key: 'notes', label: 'Observações', width: 300 },
  { key: 'trib', label: 'TRIB', width: 130 },
  { key: 'panelEthernet', label: 'Painel Ethernet', width: 160 },
  { key: 'direction', label: 'Direção', width: 140 },
  { key: 'modulation', label: 'Modulação', width: 130 },
  { key: 'linkDistance', label: 'Distância do Enlace', width: 150 },
  { key: 'polarization', label: 'Polarização', width: 130 },
  { key: 'channelTx', label: 'Canal 1 TX (MHz)', width: 150 },
  { key: 'channelRx', label: 'Canal 1 RX (MHz)', width: 150 },
  { key: 'antennaHeight', label: 'Altura da Antena', width: 140 },
  { key: 'txPower', label: 'Potência TX (dBm)', width: 150 },
  { key: 'cableLength', label: 'Comprimento do Cabo', width: 160 },
  { key: 'rxPower', label: 'Potência RX (dBm)', width: 150 },
  { key: 'antennaModel', label: 'Modelo da Antena', width: 210 },
  { key: 'azimuth', label: 'Azimute', width: 110 },
  { key: 'networkGateway', label: 'Gateway', width: 140 },
  { key: 'channels', label: 'Canais (JSON)', width: 300 },
  { key: 'band', label: 'Banda', width: 120 },
  { key: 'oc', label: 'OC', width: 140 },
  { key: 'chave', label: 'CHAVE', width: 140 },
  { key: 'aflCode', label: 'AFL Code', width: 160 },
  { key: 'revision', label: 'Revisão', width: 100 },
  { key: 'antennaHeightB', label: 'Altura da Antena B', width: 150 },
  { key: 'antennaModelB', label: 'Modelo da Antena B', width: 210 },
];

const REQUIRED_FIELDS = ['site'];

// ---------------------------------------------------------------------------
// Web app
// ---------------------------------------------------------------------------

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('AFL Engenharia - Crachás · Microwave')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Helper usado pelos templates HTML: <?!= include('app') ?>
 *
 * Usa getRawContent() para não submeter os parciais (JSX e CSS) à validação
 * de HTML do HtmlService. createHtmlOutputFromFile() tenta interpretar o
 * arquivo como um documento HTML e rejeita o JSX com "Conteúdo HTML inválido".
 */
function include(filename) {
  return HtmlService.createTemplateFromFile(filename).getRawContent();
}

// ---------------------------------------------------------------------------
// Configuração da planilha
// ---------------------------------------------------------------------------

/**
 * Executa uma vez pelo editor do Apps Script (ou automaticamente no primeiro
 * acesso) e devolve a URL da planilha configurada.
 */
function setup() {
  const sheet = getSheet_();
  return 'Planilha pronta: ' + sheet.getParent().getUrl();
}

/**
 * Permite apontar o app para uma planilha já existente.
 * Execute no editor: setSpreadsheetId('ID_DA_PLANILHA')
 */
function setSpreadsheetId(spreadsheetId) {
  const id = String(spreadsheetId || '').trim();
  if (!id) throw new Error('Informe o ID da planilha.');
  const spreadsheet = SpreadsheetApp.openById(id);
  PropertiesService.getScriptProperties().setProperty(CONFIG.propertyKey, spreadsheet.getId());
  getSheet_();
  return 'Planilha configurada: ' + spreadsheet.getUrl();
}

function getSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  const storedId = props.getProperty(CONFIG.propertyKey);

  if (storedId) {
    try {
      return SpreadsheetApp.openById(storedId);
    } catch (err) {
      // ID inválido ou sem permissão: cai no fluxo de criação/planilha ativa.
      console.warn('Planilha configurada indisponível: ' + err.message);
    }
  }

  const bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) {
    props.setProperty(CONFIG.propertyKey, bound.getId());
    return bound;
  }

  const created = SpreadsheetApp.create(CONFIG.spreadsheetTitle);
  props.setProperty(CONFIG.propertyKey, created.getId());
  return created;
}

function getSheet_() {
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(CONFIG.sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(CONFIG.sheetName);
  }
  ensureSheet_(sheet);
  return sheet;
}

function ensureSheet_(sheet) {
  const serialRemoved = removeLegacySerialColumn_(sheet);

  const headers = FIELDS.map((field) => field.label);
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  const current = headerRange.getValues()[0];
  const isNew = serialRemoved || headers.some((label, index) => String(current[index] || '').trim() !== label);

  if (isNew) {
    headerRange.setValues([headers]);
    headerRange
      .setFontWeight('bold')
      .setBackground('#e8e8e8')
      .setFontColor('#161616')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 32);
    sheet.setFrozenRows(1);

    // Mantém todos os dados como texto (evita fórmulas e datas "mágicas").
    const maxRows = Math.max(sheet.getMaxRows() - 1, 1);
    sheet.getRange(2, 1, maxRows, headers.length).setNumberFormat('@');

    FIELDS.forEach((field, index) => {
      sheet.setColumnWidth(index + 1, field.width);
    });

    try {
      const existingFilter = sheet.getFilter();
      if (existingFilter) existingFilter.remove();
      sheet.getRange(1, 1, 1, headers.length).createFilter();
    } catch (err) {
      // Filtro é opcional; algumas contas/planilhas podem bloquear.
    }
  }

  // Garante o formato de texto também em linhas adicionadas depois.
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    sheet.getRange(2, 1, lastRow - 1, headers.length).setNumberFormat('@');
  }
}

// ---------------------------------------------------------------------------
// CRUD
// ---------------------------------------------------------------------------

function listBadges() {
  const sheet = getSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const values = sheet.getRange(2, 1, lastRow - 1, FIELDS.length).getValues();
  return values
    .map(rowToBadge_)
    .filter((badge) => badge.id)
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

function createBadge(input) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getSheet_();
    const now = new Date().toISOString();
    const badge = normalizeBadge_(input);
    badge.id = Utilities.getUuid();
    badge.createdAt = now;
    badge.updatedAt = now;

    sheet.appendRow(badgeToRow_(badge));
    return badge;
  } finally {
    lock.releaseLock();
  }
}

function updateBadge(id, input) {
  const badgeId = String(id || '').trim();
  if (!badgeId) throw new Error('Registro inválido.');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getSheet_();
    const rowIndex = findRowById_(sheet, badgeId);
    if (!rowIndex) throw new Error('Crachá não encontrado. Ele pode ter sido excluído.');

    const existing = rowToBadge_(sheet.getRange(rowIndex, 1, 1, FIELDS.length).getValues()[0]);
    const badge = normalizeBadge_(input);
    badge.id = badgeId;
    badge.createdAt = existing.createdAt || new Date().toISOString();
    badge.updatedAt = new Date().toISOString();

    sheet.getRange(rowIndex, 1, 1, FIELDS.length).setValues([badgeToRow_(badge)]);
    return badge;
  } finally {
    lock.releaseLock();
  }
}

function deleteBadge(id) {
  const badgeId = String(id || '').trim();
  if (!badgeId) throw new Error('Registro inválido.');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getSheet_();
    const rowIndex = findRowById_(sheet, badgeId);
    if (!rowIndex) throw new Error('Crachá não encontrado. Ele pode ter sido excluído.');

    sheet.deleteRow(rowIndex);
    return { id: badgeId, deleted: true };
  } finally {
    lock.releaseLock();
  }
}

function getAppInfo() {
  const spreadsheet = getSpreadsheet_();
  const sheet = getSheet_();
  return {
    spreadsheetId: spreadsheet.getId(),
    spreadsheetUrl: spreadsheet.getUrl(),
    sheetName: CONFIG.sheetName,
    count: Math.max(sheet.getLastRow() - 1, 0),
  };
}

// ---------------------------------------------------------------------------
// Configurações
// ---------------------------------------------------------------------------

function getSettings() {
  const raw = PropertiesService.getScriptProperties().getProperty(CONFIG.settingsKey);
  let stored = {};
  try {
    stored = raw ? JSON.parse(raw) : {};
  } catch (err) {
    stored = {};
  }
  return normalizeSettings_(stored);
}

function saveSettings(input) {
  const settings = normalizeSettings_(input);
  PropertiesService.getScriptProperties().setProperty(CONFIG.settingsKey, JSON.stringify(settings));
  return settings;
}

function normalizeCustomLogos_(input) {
  const src = input && typeof input === 'object' ? input : {};
  function pick(key) {
    const list = Array.isArray(src[key]) ? src[key] : [];
    const out = [];
    for (let i = 0; i < list.length && out.length < 8; i += 1) {
      const item = list[i] && typeof list[i] === 'object' ? list[i] : {};
      const name = String(item.name || 'Logo personalizada').slice(0, 60);
      const image = String(item.image || '');
      if (image && image.indexOf('data:image/') === 0 && image.length <= 250000) {
        out.push({ name: name, image: image });
      }
    }
    return out;
  }
  return {
    manufacturers: pick('manufacturers'),
    integrators: pick('integrators'),
    operators: pick('operators'),
  };
}

function normalizeSettings_(input) {
  const data = input || {};
  const text = (value, fallback, maxLength) => {
    const stringValue = value === null || value === undefined ? '' : String(value).trim();
    return (stringValue || fallback || '').slice(0, maxLength);
  };
  const width = Number(data.badgeWidthCm);
  const badgeWidthCm = Number.isFinite(width) && width >= 5 && width <= 13
    ? Math.round(width * 10) / 10
    : DEFAULT_SETTINGS.badgeWidthCm;

  return {
    manufacturer: text(data.manufacturer, DEFAULT_SETTINGS.manufacturer, 120),
    integrator: text(data.integrator, DEFAULT_SETTINGS.integrator, 120),
    operator: text(data.operator, DEFAULT_SETTINGS.operator, 80),
    manufacturerLogo: text(data.manufacturerLogo, DEFAULT_SETTINGS.manufacturerLogo, 250000),
    integratorLogo: text(data.integratorLogo, DEFAULT_SETTINGS.integratorLogo, 250000),
    operatorLogo: text(data.operatorLogo, DEFAULT_SETTINGS.operatorLogo, 250000),
    customLogos: normalizeCustomLogos_(data.customLogos),
    defaultBand: text(data.defaultBand, DEFAULT_SETTINGS.defaultBand, 50),
    defaultPolarization: text(data.defaultPolarization, DEFAULT_SETTINGS.defaultPolarization, 50),
    badgeWidthCm: badgeWidthCm,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Migração: remove a antiga coluna "Serial Number" da planilha.
 * O campo foi retirado do CRUD; os demais dados são preservados.
 */
function removeLegacySerialColumn_(sheet) {
  const lastColumn = sheet.getLastColumn();
  if (!lastColumn) return false;

  const headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  const serialIndex = headers.findIndex((label) => String(label).trim() === 'Serial Number');
  if (serialIndex >= 0) {
    sheet.deleteColumn(serialIndex + 1);
    return true;
  }
  return false;
}

function findRowById_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i += 1) {
    if (String(ids[i][0]).trim() === id) return i + 2;
  }
  return 0;
}

function rowToBadge_(row) {
  const badge = {};
  FIELDS.forEach((field, index) => {
    const value = row[index];
    if (field.key === 'channels') {
      let parsed = [];
      try {
        const decoded = JSON.parse(String(value || '[]'));
        if (Array.isArray(decoded)) parsed = decoded;
      } catch (err) {
        parsed = [];
      }
      badge.channels = parsed;
      return;
    }
    badge[field.key] = value === null || value === undefined
      ? ''
      : value instanceof Date
        ? value.toISOString()
        : String(value);
  });

  if (!Array.isArray(badge.channels) || !badge.channels.length) {
    badge.channels = [{
      tx: badge.channelTx || '',
      rx: badge.channelRx || '',
      polarization: badge.polarization || '',
    }];
  }

  return badge;
}

function badgeToRow_(badge) {
  return FIELDS.map((field) => {
    if (field.key === 'channels') {
      return JSON.stringify(Array.isArray(badge.channels) ? badge.channels : []);
    }
    return badge[field.key] || '';
  });
}

function normalizeChannels_(input, legacy) {
  const source = Array.isArray(input) ? input : [];
  const channels = source
    .map((channel) => ({
      tx: String(channel && channel.tx !== undefined ? channel.tx : '').trim().slice(0, 30),
      rx: String(channel && channel.rx !== undefined ? channel.rx : '').trim().slice(0, 30),
      polarization: String(channel && channel.polarization !== undefined ? channel.polarization : '').trim().slice(0, 20),
    }))
    .filter((channel) => channel.tx || channel.rx || channel.polarization);

  if (!channels.length && (legacy.channelTx || legacy.channelRx || legacy.polarization)) {
    channels.push({
      tx: legacy.channelTx || '',
      rx: legacy.channelRx || '',
      polarization: legacy.polarization || '',
    });
  }

  if (!channels.length) {
    channels.push({ tx: '', rx: '', polarization: legacy.polarization || '' });
  }

  return channels;
}

function normalizeBadge_(input) {
  const data = input || {};

  const text = (value, fallback) => {
    const str = value === null || value === undefined ? '' : String(value).trim();
    return str || fallback || '';
  };
  const short = (value, fallback) => text(value, fallback).slice(0, 200);

  const badge = {
    site: short(data.site),
    equipment: short(data.equipment, 'Microwave'),
    manufacturer: short(data.manufacturer, 'Aviat Networks'),
    integrator: short(data.integrator, 'AFL Engenharia'),
    operator: short(data.operator, 'Vivo'),
    powerA: short(data.powerA, 'DC -48'),
    viaA: short(data.viaA, 'VIA A'),
    breakerA: short(data.breakerA),
    powerB: short(data.powerB, 'DC -48'),
    viaB: short(data.viaB, 'VIA B'),
    breakerB: short(data.breakerB),
    ip: short(data.ip),
    gateway: short(data.gateway),
    netmask: short(data.netmask, '255.255.255.248'),
    notes: text(data.notes).slice(0, 2000),
    trib: short(data.trib),
    panelEthernet: short(data.panelEthernet),
    direction: short(data.direction),
    modulation: short(data.modulation),
    linkDistance: short(data.linkDistance),
    polarization: short(data.polarization),
    channelTx: short(data.channelTx),
    channelRx: short(data.channelRx),
    antennaHeight: short(data.antennaHeight),
    txPower: short(data.txPower),
    cableLength: short(data.cableLength),
    rxPower: short(data.rxPower),
    antennaModel: short(data.antennaModel),
    azimuth: short(data.azimuth),
    networkGateway: short(data.networkGateway),
    band: short(data.band),
    oc: short(data.oc),
    chave: short(data.chave),
    aflCode: short(data.aflCode),
    revision: short(data.revision),
    antennaHeightB: short(data.antennaHeightB),
    antennaModelB: short(data.antennaModelB),
  };

  badge.channels = normalizeChannels_(data.channels, badge);
  badge.channelTx = badge.channels[0].tx;
  badge.channelRx = badge.channels[0].rx;

  REQUIRED_FIELDS.forEach((key) => {
    if (!badge[key]) {
      const field = FIELDS.find((item) => item.key === key);
      throw new Error('O campo "' + (field ? field.label : key) + '" é obrigatório.');
    }
  });

  ['ip', 'gateway', 'netmask', 'networkGateway'].forEach((key) => {
    if (badge[key] && !isIPv4_(badge[key])) {
      const field = FIELDS.find((item) => item.key === key);
      throw new Error('O campo "' + field.label + '" deve conter um IPv4 válido.');
    }
  });

  return badge;
}

function isIPv4_(value) {
  const parts = String(value).split('.');
  return parts.length === 4 && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255);
}

/**
 * Opcional: cadastra um crachá de exemplo para validar a planilha.
 * Execute uma vez pelo editor do Apps Script.
 */
function seedExample() {
  if (listBadges().length) {
    return 'Já existem crachás cadastrados; exemplo não foi criado.';
  }
  return createBadge({
    site: 'BRAVO ARM. GERAIS LTDA',
    equipment: 'iPASO 200 IHG 15G-28MBW',
    manufacturer: 'Aviat Networks',
    integrator: 'AFL Engenharia',
    operator: 'Vivo',
    powerA: 'DC -48',
    viaA: 'VIA A',
    breakerA: 'DJC 01',
    powerB: 'DC -48',
    viaB: 'VIA B',
    breakerB: 'DJC 02',
    ip: '10.179.195.211',
    gateway: '10.179.195.210',
    netmask: '255.255.255.248',
    notes: 'Crachá de exemplo gerado pelo setup.',
    trib: '',
    panelEthernet: '',
    direction: 'ROPSP',
    modulation: '1024QAM',
    linkDistance: '6.84 Km',
    band: '15 GHz',
    polarization: 'VERTICAL',
    channelTx: '23065.00',
    channelRx: '21833.00',
    channels: [
      { tx: '23065.00', rx: '21833.00', polarization: 'VERTICAL' },
    ],
    antennaHeight: '12,50m',
    txPower: '19.00',
    cableLength: '70m',
    rxPower: '-38.12',
    antennaModel: 'PS-23000-41-06-DP-UHP',
    azimuth: '340.24',
    networkGateway: '10.179.195.209',
  });
}
