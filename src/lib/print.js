function printBadge(badge, settings, elementId = 'badge-print') {
  const node = document.getElementById(elementId);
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

  const badgeWidth = (Number(settings && settings.badgeWidthCm) || 10) + 'cm';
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
    '@media print{html,body{visibility:visible!important}body *{visibility:visible!important}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}' +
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

function printBothBadges(settings) {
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

  const badgeWidth = (Number(settings && settings.badgeWidthCm) || 10) + 'cm';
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
    '@media print{html,body{visibility:visible!important}body *{visibility:visible!important}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}' +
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


export { printBadge, printBothBadges };
