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
  { key: 'serial', label: 'Serial Number', width: 160 },
  { key: 'manufacturer', label: 'Fabricante', width: 130 },
  { key: 'integrator', label: 'Integradora', width: 150 },
  { key: 'operator', label: 'Operadora', width: 120 },
  { key: 'powerA', label: 'Fonte A', width: 90 },
  { key: 'viaA', label: 'Via A', width: 90 },
  { key: 'breakerA', label: 'Disjuntor A', width: 110 },
  { key: 'powerB', label: 'Fonte B', width: 90 },
  { key: 'viaB', label: 'Via B', width: 90 },
  { key: 'breakerB', label: 'Disjuntor B', width: 110 },
  { key: 'ip', label: 'IP', width: 140 },
  { key: 'gateway', label: 'Gateway', width: 140 },
  { key: 'netmask', label: 'Máscara', width: 140 },
  { key: 'notes', label: 'Observações', width: 300 },
];

const REQUIRED_FIELDS = ['site'];

// ---------------------------------------------------------------------------
// Web app
// ---------------------------------------------------------------------------

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('Crachás · Microwave')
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
  const headers = FIELDS.map((field) => field.label);
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  const current = headerRange.getValues()[0];
  const isNew = headers.some((label, index) => String(current[index] || '').trim() !== label);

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
// Helpers
// ---------------------------------------------------------------------------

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
    badge[field.key] = value === null || value === undefined
      ? ''
      : value instanceof Date
        ? value.toISOString()
        : String(value);
  });
  return badge;
}

function badgeToRow_(badge) {
  return FIELDS.map((field) => badge[field.key] || '');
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
    serial: short(data.serial),
    manufacturer: short(data.manufacturer, 'Aviat'),
    integrator: short(data.integrator, 'AFL Engenharia'),
    operator: short(data.operator, 'Vivo'),
    powerA: short(data.powerA, 'DC-48'),
    viaA: short(data.viaA, 'VIA A'),
    breakerA: short(data.breakerA),
    powerB: short(data.powerB, 'DC-48'),
    viaB: short(data.viaB, 'VIA B'),
    breakerB: short(data.breakerB),
    ip: short(data.ip),
    gateway: short(data.gateway),
    netmask: short(data.netmask, '255.255.255.248'),
    notes: text(data.notes).slice(0, 2000),
  };

  REQUIRED_FIELDS.forEach((key) => {
    if (!badge[key]) {
      const field = FIELDS.find((item) => item.key === key);
      throw new Error('O campo "' + (field ? field.label : key) + '" é obrigatório.');
    }
  });

  ['ip', 'gateway', 'netmask'].forEach((key) => {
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
    site: 'SITE EXEMPLO',
    equipment: 'Microwave Aviat',
    serial: 'SN-000000',
    manufacturer: 'Aviat',
    integrator: 'AFL Engenharia',
    operator: 'Vivo',
    powerA: 'DC-48',
    viaA: 'VIA A',
    breakerA: 'DJC 01',
    powerB: 'DC-48',
    viaB: 'VIA B',
    breakerB: 'DJC 02',
    ip: '10.179.195.211',
    gateway: '10.179.195.210',
    netmask: '255.255.255.248',
    notes: 'Crachá de exemplo gerado pelo setup.',
  });
}
