import React from 'react';

import { gsRun, cleanError } from './lib/api.js';
import { formatDateTime } from './lib/format.js';
import { exportBadgeExcel } from './lib/excel.js';
import { printBadge, printBothBadges } from './lib/print.js';
import {
  EMPTY_BADGE,
  normalizeRevision,
  nextRevisionValue,
  getNextRevisionForBadge,
  getLatestBadges,
  compareBadges,
  toFormValues,
  buildEndBadge,
  validateForm,
} from './domain/badges.js';
import {
  DEFAULT_SETTINGS,
  normalizeCustomLogos,
  normalizeSettings,
  readImageAsDataUrl,
  saveLocalLogoSettings,
  mergeSettingsWithLocalLogos,
} from './domain/settings.js';
import { Icon } from './components/ui/Icon.jsx';
import { AppButton } from './components/ui/AppButton.jsx';
import { Modal } from './components/ui/Modal.jsx';
import { Field } from './components/ui/Field.jsx';
import { BadgePreview } from './components/BadgePreview.jsx';
import { RowActions } from './components/RowActions.jsx';
import { LogoInlinePicker } from './components/LogoPicker.jsx';
import { BadgeDetailsPage } from './components/BadgeDetailsPage.jsx';
import { SettingsPage } from './components/SettingsPage.jsx';
import { BadgeFormModal } from './components/BadgeFormModal.jsx';
import { PreviewModal } from './components/PreviewModal.jsx';
import { DeleteBadgeModal } from './components/DeleteBadgeModal.jsx';
import { Toast } from './components/Toast.jsx';

const { useEffect, useMemo, useState } = React;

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
  const [duplicateSource, setDuplicateSource] = useState(null);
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
    setDuplicateSource(null);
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
    setDuplicateSource(null);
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

  function openDuplicate(badge) {
    setEditing(null);
    setDuplicateSource(badge);
    setEditEnd('A');

    const copied = toFormValues(badge);
    copied.band = '';
    copied.revision = 'RevA';
    setForm(copied);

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
    const next = normalizeSettings({ ...settings, [logoKey]: image });
    if (nameKey && name && !String(next[nameKey] || '').trim()) next[nameKey] = name;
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
    setDuplicateSource(null);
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

    if (duplicateSource) {
      const sourceBand = String(duplicateSource.band || '').trim().toLowerCase();
      const band = String(form.band || '').trim();
      if (!band) {
        errors.band = 'Informe a banda da duplicata.';
      } else if (band.toLowerCase() === sourceBand) {
        errors.band = 'A banda deve ser diferente da original.';
      }
    }

    setFormErrors(errors);
    setFormAlert('');
    if (Object.keys(errors).length) return;

    setSaving(true);
    try {
      if (duplicateSource) {
        await gsRun('createBadge', { ...form, revision: 'RevA' });
        setFormOpen(false);
        setDuplicateSource(null);
        setToast({
          kind: 'success',
          title: 'Crachá duplicado',
          message: (form.aflCode || form.site || 'Crachá') + ' criado com a banda ' + form.band + '.',
        });
      } else if (editing) {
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
      const format = await exportBadgeExcel(badge, settings);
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
            <div className="page-title-row">
              <h1>Crachás de identificação</h1>
              <button
                type="button"
                className="page-title__settings"
                title="Configurações"
                aria-label="Abrir configurações"
                onClick={() => setView('settings')}
              >
                <Icon name="gear" size={24} />
              </button>
            </div>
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
                        onDuplicate={openDuplicate}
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

      <BadgeFormModal
        open={formOpen}
        editing={editing}
        duplicating={Boolean(duplicateSource)}
        form={form}
        formErrors={formErrors}
        formAlert={formAlert}
        saving={saving}
        editEnd={editEnd}
        editBadge={editBadge}
        formLogoSettings={formLogoSettings}
        onClose={closeForm}
        onSave={saveBadge}
        onFieldChange={setField}
        onChannelChange={setChannelField}
        onAddChannel={addChannel}
        onRemoveChannel={removeChannel}
        onSelectLogo={selectFormLogo}
        onChangeEnd={setEditEnd}
        onPrint={() => printBadge(editBadge, settings, 'badge-live-preview')}
      />



      <PreviewModal
        preview={preview}
        previewBadge={previewBadge}
        previewBadgeA={previewBadgeA}
        previewBadgeB={previewBadgeB}
        previewEnd={previewEnd}
        settings={settings}
        onClose={() => setPreview(null)}
        onChangeEnd={setPreviewEnd}
        onEdit={openEdit}
        onExport={handleExportBadge}
        onPrint={(badge) => printBadge(badge, settings)}
        onPrintBoth={() => printBothBadges(settings)}
      />

      <DeleteBadgeModal
        badge={deleting}
        busy={deletingBusy}
        onClose={() => {
          if (!deletingBusy) setDeleting(null);
        }}
        onConfirm={confirmDelete}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </React.Fragment>
  );
}

export default App;
