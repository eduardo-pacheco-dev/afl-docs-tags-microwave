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


export {
  PREDEFINED_LOGOS,
  DEFAULT_SETTINGS,
  normalizeCustomLogos,
  normalizeSettings,
  readImageAsDataUrl,
  logoOptionsFor,
  loadLocalLogoSettings,
  saveLocalLogoSettings,
  mergeSettingsWithLocalLogos,
};
