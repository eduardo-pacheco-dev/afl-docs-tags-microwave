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


function fileSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 60);
}

export { formatDateTime, polarizationShort, fileSlug };
