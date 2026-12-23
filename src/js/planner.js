// Daily Activities & Planning Controller (HUD Widget + Full Glassmorphism Planner Modal)

import { ICONS } from './icons.js';
import {
  STORAGE_KEYS,
  createStarterPlans,
  formatLocalDateISO,
  getTomorrowDateISO,
  showToast,
  storageGet,
  storageSet
} from './storage.js';

const PRIORITY_WEIGHT = { high: 0, normal: 1, low: 2 };
const PRIORITY_LABELS = { high: 'Prioritas', normal: 'Normal', low: 'Santai' };

export function createPlannerController(getSettings) {
  // HUD elements
  const hud = document.getElementById('plannerHud');
  const progressText = document.getElementById('plannerProgressText');
  const progressBar = document.getElementById('plannerProgressBar');
  const hudList = document.getElementById('hudPlanList');
  const hudEmpty = document.getElementById('hudPlanEmpty');
  const moreFooter = document.getElementById('plannerMoreFooter');
  const btnMorePlans = document.getElementById('btnMorePlans');
  const focusChip = document.getElementById('focusChip');
  const focusChipText = document.getElementById('focusChipText');

  // Quick add form in HUD
  const btnQuickAdd = document.getElementById('btnQuickAddPlan');
  const btnEmptyAdd = document.getElementById('btnEmptyAddPlan');
  const quickForm = document.getElementById('quickAddForm');
  const quickTitle = document.getElementById('quickPlanTitle');
  const quickTime = document.getElementById('quickPlanTime');
  const quickPriority = document.getElementById('quickPlanPriority');

  // Modal elements
  const backdrop = document.getElementById('plannerModalBackdrop');
  const btnOpenModal = document.getElementById('btnOpenPlannerModal');
  const btnOpenTop = document.getElementById('btnOpenPlannerTop');
  const btnCloseModal = document.getElementById('btnClosePlannerModal');
  const tabsEl = document.getElementById('plannerTabs');
  const modalList = document.getElementById('modalPlanList');
  const modalEmpty = document.getElementById('modalPlanEmpty');
  const btnClearDone = document.getElementById('btnClearDonePlans');

  // Modal editor form
  const form = document.getElementById('plannerForm');
  const formHeading = document.getElementById('plannerFormHeading');
  const editIdInput = document.getElementById('planEditId');
  const titleInput = document.getElementById('planTitleInput');
  const scopeInput = document.getElementById('planScopeInput');
  const customDateField = document.getElementById('planCustomDateField');
  const dateInput = document.getElementById('planDateInput');
  const startTimeInput = document.getElementById('planStartTimeInput');
  const endTimeInput = document.getElementById('planEndTimeInput');
  const categoryInput = document.getElementById('planCategoryInput');
  const priorityInput = document.getElementById('planPriorityInput');
  const notesInput = document.getElementById('planNotesInput');
  const btnSave = document.getElementById('btnSavePlan');
  const btnCancelEdit = document.getElementById('btnCancelPlanEdit');

  let plans = [];
  let activeTab = 'today';

  function isDoneOnDate(plan, dateIso) {
    if (plan.scope === 'routine') {
      return Array.isArray(plan.doneDates) && plan.doneDates.includes(dateIso);
    }
    return Boolean(plan.done);
  }

  function sortPlans(list, refDateIso) {
    return [...list].sort((a, b) => {
      const doneDiff = Number(isDoneOnDate(a, refDateIso)) - Number(isDoneOnDate(b, refDateIso));
      if (doneDiff !== 0) return doneDiff;

      const timeA = a.startTime || '99:99';
      const timeB = b.startTime || '99:99';
      if (timeA !== timeB) return timeA.localeCompare(timeB);

      return (PRIORITY_WEIGHT[a.priority] ?? 1) - (PRIORITY_WEIGHT[b.priority] ?? 1);
    });
  }

  function getPlansForToday() {
    const today = formatLocalDateISO();
    const matched = plans.filter((p) => p.scope === 'routine' || p.date === today);
    return sortPlans(matched, today);
  }

  function getPlansForTomorrow() {
    const tomorrow = getTomorrowDateISO();
    const matched = plans.filter((p) => p.scope === 'routine' || p.date === tomorrow);
    return sortPlans(matched, tomorrow);
  }

  function getPlansForTab(tab) {
    const today = formatLocalDateISO();
    const tomorrow = getTomorrowDateISO();

    if (tab === 'today') return getPlansForToday();
    if (tab === 'tomorrow') return getPlansForTomorrow();
    if (tab === 'routine') return sortPlans(plans.filter((p) => p.scope === 'routine'), today);

    // Upcoming: future specific dates (> today) + any uncompleted past items
    const upcoming = plans.filter((p) => p.scope !== 'routine' && (p.date > today || (p.date < today && !p.done)));
    return upcoming.sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));
  }

  function formatTimeRange(plan) {
    if (plan.startTime && plan.endTime) return `${plan.startTime} – ${plan.endTime}`;
    if (plan.startTime) return plan.startTime;
    return '';
  }

  function formatShortDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  async function init() {
    const saved = await storageGet(STORAGE_KEYS.PLANS, null);
    if (Array.isArray(saved)) {
      plans = saved;
    } else {
      plans = createStarterPlans();
      await storageSet(STORAGE_KEYS.PLANS, plans);
    }
    renderAll();
  }

  async function persist() {
    await storageSet(STORAGE_KEYS.PLANS, plans);
    renderAll();
  }

  async function togglePlanDone(planId, refDateIso = formatLocalDateISO()) {
    plans = plans.map((p) => {
      if (p.id !== planId) return p;
      if (p.scope === 'routine') {
        const dates = new Set(Array.isArray(p.doneDates) ? p.doneDates : []);
        if (dates.has(refDateIso)) dates.delete(refDateIso);
        else dates.add(refDateIso);
        return { ...p, doneDates: [...dates].slice(-30) };
      }
      return { ...p, done: !p.done };
    });
    await persist();
  }

  async function deletePlan(planId) {
    plans = plans.filter((p) => p.id !== planId);
    if (editIdInput.value === planId) resetEditor();
    await persist();
    showToast('Kegiatan dihapus');
  }

  function renderHud() {
    const today = formatLocalDateISO();
    const todayPlans = getPlansForToday();
    const doneCount = todayPlans.filter((p) => isDoneOnDate(p, today)).length;
    const total = todayPlans.length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;

    progressText.textContent = total ? `${doneCount}/${total} selesai` : 'Agenda kosong';
    progressBar.style.width = `${pct}%`;

    hudList.innerHTML = '';
    hudEmpty.hidden = total > 0;

    // Show strictly max 2 items in HUD so wallpaper stays wide open!
    const MAX_HUD_ITEMS = 2;
    for (const plan of todayPlans.slice(0, MAX_HUD_ITEMS)) {
      const done = isDoneOnDate(plan, today);
      const li = document.createElement('li');
      li.className = `plan-row${done ? ' is-done' : ''}`;

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'plan-check';
      checkBtn.setAttribute('aria-label', done ? 'Tandai belum selesai' : 'Tandai selesai');
      checkBtn.innerHTML = ICONS.check;
      checkBtn.addEventListener('click', () => togglePlanDone(plan.id, today));

      const main = document.createElement('div');
      main.className = 'plan-main';
      main.title = 'Klik untuk mengedit kegiatan';
      main.addEventListener('click', () => {
        openModal('today');
        loadIntoEditor(plan);
      });

      const title = document.createElement('div');
      title.className = 'plan-title';
      title.textContent = plan.title;

      const meta = document.createElement('div');
      meta.className = 'plan-meta';
      const timeStr = formatTimeRange(plan);
      if (timeStr) {
        const tSpan = document.createElement('span');
        tSpan.textContent = timeStr;
        meta.appendChild(tSpan);
      }
      if (plan.category) {
        const badge = document.createElement('span');
        badge.className = 'plan-badge';
        badge.textContent = plan.scope === 'routine' ? `${plan.category} · Rutin` : plan.category;
        meta.appendChild(badge);
      }

      main.append(title, meta);

      const dot = document.createElement('span');
      dot.className = `priority-dot p-${plan.priority || 'normal'}`;
      dot.title = PRIORITY_LABELS[plan.priority] || 'Normal';

      li.append(checkBtn, main, dot);
      hudList.appendChild(li);
    }

    // Focus chip under center greeting: surface next unfinished activity
    const nextActive = todayPlans.find((p) => !isDoneOnDate(p, today));
    if (nextActive && getSettings().showGreeting !== false) {
      const prefix = nextActive.startTime ? `${nextActive.startTime} · ` : '';
      focusChipText.textContent = `${prefix}${nextActive.title}`;
      focusChip.hidden = false;
    } else {
      focusChip.hidden = true;
    }

    // Compact footer: "+N lainnya hari ini" or tomorrow preview
    const extraToday = Math.max(0, total - MAX_HUD_ITEMS);
    const tomorrowOnly = plans.filter((p) => p.scope !== 'routine' && p.date === getTomorrowDateISO() && !p.done);
    if (extraToday > 0) {
      btnMorePlans.textContent = `+${extraToday} rencana lainnya hari ini →`;
      moreFooter.hidden = false;
    } else if (tomorrowOnly.length) {
      btnMorePlans.textContent = `Besok: ${tomorrowOnly[0].title}`;
      moreFooter.hidden = false;
    } else {
      moreFooter.hidden = true;
    }
  }

  function renderModalList() {
    const refDate = activeTab === 'tomorrow' ? getTomorrowDateISO() : formatLocalDateISO();
    const list = getPlansForTab(activeTab);

    modalList.innerHTML = '';
    modalEmpty.hidden = list.length > 0;

    for (const plan of list) {
      const done = isDoneOnDate(plan, refDate);
      const li = document.createElement('li');
      li.className = `modal-plan-card${done ? ' is-done' : ''}`;

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'plan-check';
      checkBtn.innerHTML = ICONS.check;
      checkBtn.addEventListener('click', () => togglePlanDone(plan.id, refDate));

      const content = document.createElement('div');
      content.className = 'modal-plan-content';

      const title = document.createElement('div');
      title.className = 'modal-plan-title';
      title.textContent = plan.title;
      content.appendChild(title);

      if (plan.notes) {
        const notes = document.createElement('p');
        notes.className = 'modal-plan-notes';
        notes.textContent = plan.notes;
        content.appendChild(notes);
      }

      const tags = document.createElement('div');
      tags.className = 'modal-plan-tags';

      const timeStr = formatTimeRange(plan);
      if (timeStr) tags.appendChild(makeTag(timeStr));
      if (plan.scope === 'routine') {
        tags.appendChild(makeTag('Rutinitas Harian'));
      } else if (plan.date) {
        tags.appendChild(makeTag(formatShortDate(plan.date)));
      }
      if (plan.category) tags.appendChild(makeTag(plan.category));
      tags.appendChild(makeTag(PRIORITY_LABELS[plan.priority] || 'Normal'));
      content.appendChild(tags);

      const actions = document.createElement('div');
      actions.className = 'modal-plan-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'mini-btn';
      editBtn.title = 'Edit kegiatan';
      editBtn.innerHTML = ICONS.edit;
      editBtn.addEventListener('click', () => loadIntoEditor(plan));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mini-btn';
      delBtn.title = 'Hapus kegiatan';
      delBtn.innerHTML = ICONS.trash;
      delBtn.addEventListener('click', () => deletePlan(plan.id));

      actions.append(editBtn, delBtn);
      li.append(checkBtn, content, actions);
      modalList.appendChild(li);
    }
  }

  function makeTag(text) {
    const span = document.createElement('span');
    span.className = 'plan-badge';
    span.textContent = text;
    return span;
  }

  function renderAll() {
    renderHud();
    if (!backdrop.hidden) {
      renderModalList();
    }
  }

  function resetEditor() {
    editIdInput.value = '';
    form.reset();
    scopeInput.value = activeTab === 'tomorrow' ? 'tomorrow' : (activeTab === 'routine' ? 'routine' : 'today');
    customDateField.hidden = true;
    dateInput.value = formatLocalDateISO();
    formHeading.textContent = 'Tambah Kegiatan Baru';
    btnSave.textContent = 'Tambah Kegiatan';
    btnCancelEdit.hidden = true;
  }

  function loadIntoEditor(plan) {
    editIdInput.value = plan.id;
    titleInput.value = plan.title;
    startTimeInput.value = plan.startTime || '';
    endTimeInput.value = plan.endTime || '';
    categoryInput.value = plan.category || 'Proyek';
    priorityInput.value = plan.priority || 'normal';
    notesInput.value = plan.notes || '';

    if (plan.scope === 'routine') {
      scopeInput.value = 'routine';
      customDateField.hidden = true;
    } else if (plan.date === formatLocalDateISO()) {
      scopeInput.value = 'today';
      customDateField.hidden = true;
    } else if (plan.date === getTomorrowDateISO()) {
      scopeInput.value = 'tomorrow';
      customDateField.hidden = true;
    } else {
      scopeInput.value = 'date';
      dateInput.value = plan.date || formatLocalDateISO();
      customDateField.hidden = false;
    }

    formHeading.textContent = 'Edit Kegiatan';
    btnSave.textContent = 'Simpan Perubahan';
    btnCancelEdit.hidden = false;
    titleInput.focus();
  }

  function setTab(tab) {
    activeTab = tab;
    tabsEl.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === tab);
    });
    renderModalList();
  }

  function openModal(initialTab = 'today') {
    backdrop.hidden = false;
    setTab(initialTab);
    resetEditor();
  }

  function closeModal() {
    backdrop.hidden = true;
    resetEditor();
  }

  // Event wiring
  btnQuickAdd.addEventListener('click', () => {
    quickForm.hidden = !quickForm.hidden;
    if (!quickForm.hidden) quickTitle.focus();
  });

  btnEmptyAdd.addEventListener('click', () => {
    quickForm.hidden = false;
    quickTitle.focus();
  });

  quickForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = quickTitle.value.trim();
    if (!title) return;

    plans.push({
      id: `plan-${Date.now()}`,
      title,
      scope: 'date',
      date: formatLocalDateISO(),
      startTime: quickTime.value || '',
      endTime: '',
      category: 'Pribadi',
      priority: quickPriority.value || 'normal',
      notes: '',
      done: false,
      doneDates: []
    });

    quickForm.reset();
    quickForm.hidden = true;
    await persist();
    showToast('Kegiatan hari ini ditambahkan');
  });

  scopeInput.addEventListener('change', () => {
    customDateField.hidden = scopeInput.value !== 'date';
    if (!customDateField.hidden && !dateInput.value) {
      dateInput.value = formatLocalDateISO();
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    if (!title) return;

    const scopeChoice = scopeInput.value;
    const isRoutine = scopeChoice === 'routine';
    let targetDate = '';
    if (!isRoutine) {
      if (scopeChoice === 'today') targetDate = formatLocalDateISO();
      else if (scopeChoice === 'tomorrow') targetDate = getTomorrowDateISO();
      else targetDate = dateInput.value || formatLocalDateISO();
    }

    const payload = {
      title,
      scope: isRoutine ? 'routine' : 'date',
      date: targetDate,
      startTime: startTimeInput.value || '',
      endTime: endTimeInput.value || '',
      category: categoryInput.value || 'Proyek',
      priority: priorityInput.value || 'normal',
      notes: notesInput.value.trim()
    };

    const existingId = editIdInput.value;
    if (existingId) {
      plans = plans.map((p) => (p.id === existingId ? { ...p, ...payload } : p));
      showToast('Kegiatan diperbarui');
    } else {
      plans.push({
        id: `plan-${Date.now()}`,
        ...payload,
        done: false,
        doneDates: []
      });
      showToast('Kegiatan baru disimpan');
    }

    await persist();
    resetEditor();
  });

  btnCancelEdit.addEventListener('click', resetEditor);

  btnClearDone.addEventListener('click', async () => {
    const before = plans.length;
    plans = plans.filter((p) => p.scope === 'routine' || !p.done);
    if (plans.length === before) {
      showToast('Tidak ada kegiatan selesai untuk dihapus');
      return;
    }
    await persist();
    showToast('Kegiatan selesai dibersihkan');
  });

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (btn?.dataset.tab) setTab(btn.dataset.tab);
  });

  btnOpenModal.addEventListener('click', () => openModal('today'));
  btnOpenTop.addEventListener('click', () => openModal('today'));
  btnMorePlans.addEventListener('click', () => openModal('today'));
  focusChip.addEventListener('click', () => openModal('today'));
  btnCloseModal.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  function applySettings(settings) {
    hud.hidden = settings.showPlanner === false;
    renderHud();
  }

  async function replaceAll(nextPlans) {
    if (!Array.isArray(nextPlans)) return;
    plans = nextPlans;
    await persist();
  }

  return {
    init,
    applySettings,
    openModal,
    closeModal,
    refreshDate: renderAll,
    replaceAll,
    getAll: () => plans
  };
}
