import { buildEndBadge } from '../domain/badges.js';
import { fileSlug, polarizationShort } from './format.js';

// ---------------------------------------------------------------------------
// Exportação Excel (.xlsx via SheetJS)
// ---------------------------------------------------------------------------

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

async function logoToPng(dataUrl) {
  if (!dataUrl) return null;
  try {
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const width = image.naturalWidth || 440;
    const height = image.naturalHeight || 140;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(image, 0, 0, width, height);
    return {
      png: canvas.toDataURL('image/png'),
      width,
      height,
    };
  } catch (error) {
    return null;
  }
}

async function prepareLogoImages(settings) {
  return {
    manufacturer: await logoToPng(settings && settings.manufacturerLogo),
    integrator: await logoToPng(settings && settings.integratorLogo),
    operator: await logoToPng(settings && settings.operatorLogo),
  };
}

const BADGE_COLUMN_WIDTHS = [24, 22, 16, 20, 16, 19];
const LOGO_LAYOUT = [
  { key: 'manufacturer', column: 0, maxWidth: 155 },
  { key: 'integrator', column: 2, maxWidth: 145 },
  { key: 'operator', column: 4, maxWidth: 120 },
];

function columnPixelWidth(charWidth) {
  return Math.round(charWidth * 7);
}

const EMU_PER_PX = 9525;

function addBadgeBlock(worksheet, badge, startRow, workbook, logoImages) {
  const channels = Array.isArray(badge.channels) && badge.channels.length
    ? badge.channels
    : [{ tx: badge.channelTx || '', rx: badge.channelRx || '', polarization: badge.polarization || '' }];

  const topRow = startRow;

  // Linha de logos: usa as mesmas imagens da pré-visualização/impressão.
  worksheet.mergeCells(topRow, 1, topRow, 2);
  worksheet.mergeCells(topRow, 3, topRow, 4);
  worksheet.mergeCells(topRow, 5, topRow, 6);

  const hasLogo = (key) => Boolean(logoImages && logoImages[key] && logoImages[key].png);
  if (!hasLogo('manufacturer')) worksheet.getCell(topRow, 1).value = badge.manufacturer || 'Aviat';
  if (!hasLogo('integrator')) worksheet.getCell(topRow, 3).value = badge.integrator || 'AFL Engenharia';
  if (!hasLogo('operator')) worksheet.getCell(topRow, 5).value = badge.operator || 'Vivo';

  worksheet.getCell(topRow, 1).font = { name: 'Arial', size: 15, bold: true, color: { argb: 'FF5C9E31' } };
  worksheet.getCell(topRow, 3).font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FF0F3B66' } };
  worksheet.getCell(topRow, 5).font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FF660099' } };
  [1, 3, 5].forEach((column) => {
    worksheet.getCell(topRow, column).alignment = { vertical: 'middle', horizontal: 'center' };
  });

  for (let column = 1; column <= 6; column += 1) {
    worksheet.getCell(topRow, column).border = excelBorder();
  }

  worksheet.getRow(topRow).height = 42;

  if (workbook && logoImages) {
    LOGO_LAYOUT.forEach((logo) => {
      const info = logoImages[logo.key];
      if (!info || !info.png) return;

      const firstColumnPx = columnPixelWidth(BADGE_COLUMN_WIDTHS[logo.column]);
      const mergedWidthPx = firstColumnPx + columnPixelWidth(BADGE_COLUMN_WIDTHS[logo.column + 1]);
      const rowHeightPx = 56; // 42 pt

      let width = Math.min(logo.maxWidth, mergedWidthPx);
      let height = width * (info.height / info.width);
      if (height > rowHeightPx - 4) {
        height = rowHeightPx - 4;
        width = height * (info.width / info.height);
      }

      const imageId = workbook.addImage({
        base64: info.png.split(',')[1],
        extension: 'png',
      });
      worksheet.addImage(imageId, {
        tl: {
          nativeCol: logo.column,
          nativeColOff: Math.round(((mergedWidthPx - width) / 2) * EMU_PER_PX),
          nativeRow: startRow - 1,
          nativeRowOff: Math.round(((rowHeightPx - height) / 2) * EMU_PER_PX),
        },
        ext: { width, height },
      });
    });
  }

  let currentRow = startRow + 1;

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
    { value: badge.integrator || 'AFL ENGENHARIA', span: 3, kind: 'footer' },
    { value: (badge.endLabel ? badge.endLabel + ' · ' : '') + (badge.site || 'MICROWAVE'), span: 3, kind: 'footer' },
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

async function exportBadgeExcel(badge, settings) {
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

  const badgeWidthCm = Math.min(13, Math.max(5, Number(settings && settings.badgeWidthCm) || 10));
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

  worksheet.columns = BADGE_COLUMN_WIDTHS.map((width) => ({ width }));

  const logoImages = await prepareLogoImages(settings);

  const lastA = addBadgeBlock(worksheet, endA, 1, workbook, logoImages);
  worksheet.getRow(lastA + 1).height = 8;
  worksheet.getRow(lastA + 2).height = 8;
  const lastB = addBadgeBlock(worksheet, endB, lastA + 3, workbook, logoImages);
  worksheet.pageSetup.printArea = 'A1:F' + lastB;

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(new Blob([buffer], { type: EXCEL_MIME }), filename);
  return 'xlsx';
}


export { exportBadgeExcel };
