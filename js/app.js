/* =========================================================
   Git For All v2.0 — Interactive Application Logic
   ========================================================= */

(function () {
  'use strict';

  // ---- Datasets ----
  const ALL_COMMANDS = [
    ...(window.GIT_COMMANDS_BEGINNER || []),
    ...(window.GIT_COMMANDS_INTERMEDIATE || []),
    ...(window.GIT_COMMANDS_ADVANCED || [])
  ];
  const COMMAND_BY_ID = new Map(ALL_COMMANDS.map((c) => [c.id, c]));
  const WORKFLOWS = window.GIT_WORKFLOWS || [];
  const QUIZ_BANK = window.GIT_QUIZ_QUESTIONS || [];
  const RECOMMENDED_ORDER = window.GIT_RECOMMENDED_ORDER || {};
  const DIAGRAMS = window.GIT_DIAGRAMS || {};
  const BUILDERS = window.GIT_BUILDERS || {};
  const OS_NOTES = window.GIT_OS_NOTES || {};

  const STORAGE_KEY = 'git_for_all_state_v1';

  const LEVEL_META = {
    beginner: { title: 'Beginner', sub: 'Core daily essentials to start committing with confidence' },
    intermediate: { title: 'Intermediate', sub: 'Branching fluency, safe undoing, stashing & history tools' },
    advanced: { title: 'Advanced', sub: 'Rewriting history, recovery, scale & Git internals' }
  };

  const AREA_LABELS = {
    working: 'Working Dir',
    staging: 'Staging Area',
    local: 'Local Repo',
    stash: 'Stash / Reflog',
    remote: 'Remote Repo'
  };

  function formatLocalDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function todayKey() {
    return formatLocalDate(new Date());
  }

  function yesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatLocalDate(d);
  }

  function getActiveStreak() {
    if (!state.streak || !state.lastPracticeDay) return 0;
    if (state.lastPracticeDay === todayKey() || state.lastPracticeDay === yesterdayKey()) {
      return state.streak;
    }
    return 0;
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw) || {};
    } catch {
      return {};
    }
  }

  const saved = loadSaved();
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

  const state = {
    view: 'explore',
    theme: saved.theme || (prefersDark ? 'dark' : 'light'),
    level: 'all',
    search: '',
    category: 'all',
    safety: 'all',
    area: 'all',
    onlyBookmarked: false,
    onlyUnlearned: false,
    pathOrder: Boolean(saved.pathOrder),
    learned: new Set(Array.isArray(saved.learned) ? saved.learned : []),
    bookmarks: new Set(Array.isArray(saved.bookmarks) ? saved.bookmarks : []),
    missedQuiz: new Set(Array.isArray(saved.missedQuiz) ? saved.missedQuiz : []),
    streak: Number(saved.streak || 0),
    lastPracticeDay: saved.lastPracticeDay || null,
    activeCommandId: null,
    filteredIds: ALL_COMMANDS.map((c) => c.id),
    quiz: {
      level: 'all',
      style: 'choice', // choice | type
      questions: [],
      index: 0,
      score: 0,
      answered: false,
      selected: null,
      typedCorrect: false,
      typedValue: ''
    },
    palette: {
      open: false,
      items: [],
      activeIdx: 0
    }
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        pathOrder: state.pathOrder,
        learned: [...state.learned],
        bookmarks: [...state.bookmarks],
        missedQuiz: [...state.missedQuiz],
        streak: state.streak,
        lastPracticeDay: state.lastPracticeDay
      }));
    } catch {
      // ignore quota errors
    }
  }

  function bumpDailyStreak() {
    const today = todayKey();
    if (state.lastPracticeDay === today) return;
    state.streak = state.lastPracticeDay === yesterdayKey() ? state.streak + 1 : 1;
    state.lastPracticeDay = today;
    persist();
    updateQuizStatsUI();
  }

  // ---- Utilities ----
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInlineCode(str) {
    return esc(str)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2300);
  }

  async function copyText(text, label = 'Copied to clipboard') {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(label);
      return true;
    } catch {
      showToast('Could not copy — select text manually');
      return false;
    }
  }

  function updateUrlParam(key, value) {
    try {
      const url = new URL(window.location.href);
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch {
      // ignore on file://
    }
  }

  const ICONS = {
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    bookmark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>',
    chevronRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>'
  };

  // ---- DOM Refs ----
  const commandsContainer = document.getElementById('commands-container');
  const emptyState = document.getElementById('empty-state');
  const resultsCount = document.getElementById('results-count');
  const resetFiltersBtn = document.getElementById('reset-filters-btn');
  const pathOrderBtn = document.getElementById('path-order-btn');
  const activeFiltersEl = document.getElementById('active-filters');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const categorySelect = document.getElementById('category-select');
  const safetySelect = document.getElementById('safety-select');
  const filterBookmarkedBtn = document.getElementById('filter-bookmarked-btn');
  const filterUnlearnedBtn = document.getElementById('filter-unlearned-btn');
  const clearAreaBtn = document.getElementById('clear-area-filter');

  const drawer = document.getElementById('detail-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerBody = document.getElementById('drawer-body');
  const drawerBadges = document.getElementById('drawer-badges');
  const drawerLearnedBtn = document.getElementById('drawer-learned-btn');
  const drawerBookmarkBtn = document.getElementById('drawer-bookmark-btn');
  const drawerShareBtn = document.getElementById('drawer-share-btn');
  const drawerPrevBtn = document.getElementById('drawer-prev-btn');
  const drawerNextBtn = document.getElementById('drawer-next-btn');
  const drawerPrevLabel = document.getElementById('drawer-prev-label');
  const drawerNextLabel = document.getElementById('drawer-next-label');

  const paletteModal = document.getElementById('palette-modal');
  const paletteBackdrop = document.getElementById('palette-backdrop');
  const paletteInput = document.getElementById('palette-input');
  const paletteResults = document.getElementById('palette-results');

  const feedbackModal = document.getElementById('feedback-modal');
  const feedbackBackdrop = document.getElementById('feedback-backdrop');

  // ---- Theme ----
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
  }
  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    persist();
  }

  // ---- Categories ----
  function initCategories() {
    const cats = [...new Set(ALL_COMMANDS.map((c) => c.category))].sort();
    categorySelect.innerHTML = '<option value="all">All Categories</option>' +
      cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  }

  // ---- Progress ----
  function updateProgressUI() {
    const total = ALL_COMMANDS.length;
    const learnedTotal = ALL_COMMANDS.filter((c) => state.learned.has(c.id)).length;
    const pct = total ? learnedTotal / total : 0;

    document.getElementById('header-progress-text').textContent = `${learnedTotal}/${total}`;
    const ring = document.getElementById('header-ring-fg');
    const circumference = 2 * Math.PI * 9;
    ring.style.strokeDashoffset = String(circumference * (1 - pct));

    ['beginner', 'intermediate', 'advanced'].forEach((lvl) => {
      const list = ALL_COMMANDS.filter((c) => c.level === lvl);
      const done = list.filter((c) => state.learned.has(c.id)).length;
      const countEl = document.getElementById(`stat-${lvl}-count`);
      const barEl = document.getElementById(`stat-${lvl}-bar`);
      const tabCountEl = document.getElementById(`count-${lvl}`);
      if (countEl) countEl.textContent = `${done}/${list.length}`;
      if (barEl) barEl.style.width = `${list.length ? (done / list.length) * 100 : 0}%`;
      if (tabCountEl) tabCountEl.textContent = String(list.length);
    });
    document.getElementById('count-all').textContent = String(total);
  }

  let drawerCloseTimer = null;
  let lastFocusedEl = null;

  function updateQuizStatsUI() {
    const missedBtn = document.getElementById('quiz-missed-btn');
    const streakPill = document.getElementById('quiz-streak-pill');
    if (missedBtn) missedBtn.textContent = `Missed (${state.missedQuiz.size})`;
    if (streakPill) streakPill.textContent = `Streak: ${getActiveStreak()}`;
  }

  // ---- View Switching ----
  function switchView(viewName, labSubTab) {
    state.view = viewName;
    document.querySelectorAll('.view').forEach((v) => {
      const active = v.id === `view-${viewName}`;
      v.classList.toggle('active', active);
      v.hidden = !active;
    });
    document.querySelectorAll('[data-view]').forEach((btn) => {
      if (btn.classList.contains('nav-link') || btn.classList.contains('mobile-nav-btn')) {
        btn.classList.toggle('active', btn.dataset.view === viewName);
      }
    });
    if (viewName === 'lab' && labSubTab && window.GitLab) {
      window.GitLab.openTab(labSubTab);
    }
    updateUrlParam('view', viewName === 'explore' ? null : viewName);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ---- Filters & Sorting ----
  function matchesFilters(cmd) {
    if (state.level !== 'all' && cmd.level !== state.level) return false;
    if (state.category !== 'all' && cmd.category !== state.category) return false;
    if (state.safety !== 'all' && cmd.safety !== state.safety) return false;
    if (state.area !== 'all' && !cmd.areas.includes(state.area)) return false;
    if (state.onlyBookmarked && !state.bookmarks.has(cmd.id)) return false;
    if (state.onlyUnlearned && state.learned.has(cmd.id)) return false;

    const q = state.search.trim().toLowerCase();
    if (q) {
      const haystack = [
        cmd.name, cmd.summary, cmd.description, cmd.category, cmd.syntax,
        ...(cmd.keywords || []),
        ...(cmd.flags || []).map((f) => `${f.flag} ${f.desc}`),
        ...(cmd.examples || []).map((e) => `${e.title} ${e.cmd}`)
      ].join(' ').toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    }
    return true;
  }

  function hasActiveFilters() {
    return (
      state.level !== 'all' || state.search.trim() !== '' ||
      state.category !== 'all' || state.safety !== 'all' ||
      state.area !== 'all' || state.onlyBookmarked || state.onlyUnlearned
    );
  }

  function resetAllFilters() {
    state.level = 'all';
    state.search = '';
    state.category = 'all';
    state.safety = 'all';
    state.area = 'all';
    state.onlyBookmarked = false;
    state.onlyUnlearned = false;

    searchInput.value = '';
    searchClear.hidden = true;
    categorySelect.value = 'all';
    safetySelect.value = 'all';
    filterBookmarkedBtn.setAttribute('aria-pressed', 'false');
    filterUnlearnedBtn.setAttribute('aria-pressed', 'false');

    syncLevelTabs();
    syncAreaButtons();
    renderCommands();
  }

  function syncLevelTabs() {
    document.querySelectorAll('.level-tab').forEach((tab) => {
      const active = tab.dataset.level === state.level;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  }

  function syncAreaButtons() {
    document.querySelectorAll('[data-area]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.area === state.area);
    });
    clearAreaBtn.hidden = state.area === 'all';
  }

  function renderActiveFilterChips() {
    const chips = [];
    if (state.area !== 'all') chips.push({ key: 'area', label: `Stage: ${AREA_LABELS[state.area] || state.area}` });
    if (state.category !== 'all') chips.push({ key: 'category', label: state.category });
    if (state.safety !== 'all') chips.push({ key: 'safety', label: `Safety: ${state.safety}` });
    if (state.onlyBookmarked) chips.push({ key: 'bookmarked', label: 'Saved only' });
    if (state.onlyUnlearned) chips.push({ key: 'unlearned', label: 'To Learn only' });

    if (!chips.length) {
      activeFiltersEl.hidden = true;
      activeFiltersEl.innerHTML = '';
      return;
    }
    activeFiltersEl.hidden = false;
    activeFiltersEl.innerHTML = chips.map((ch) => `
      <span class="active-filter-tag">${esc(ch.label)}
        <button type="button" data-clear-chip="${ch.key}" aria-label="Remove filter ${esc(ch.label)}">×</button>
      </span>
    `).join('');
  }

  function sortByPathIfEnabled(group, level) {
    if (!state.pathOrder || !RECOMMENDED_ORDER[level]) return group;
    const order = RECOMMENDED_ORDER[level];
    return group.slice().sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
  }

  // ---- Card Template ----
  function renderCard(cmd, stepNumber) {
    const isLearned = state.learned.has(cmd.id);
    const isSaved = state.bookmarks.has(cmd.id);
    const safetyLabel = cmd.safety === 'safe' ? 'Safe' : cmd.safety === 'caution' ? 'Caution' : 'Destructive';

    return `
      <article class="cmd-card ${isLearned ? 'is-learned' : ''}" data-cmd-id="${esc(cmd.id)}" tabindex="0" role="button" aria-label="Open details for ${esc(cmd.name)}">
        <div class="cmd-card-top">
          <div class="card-badges">
            ${stepNumber ? `<span class="badge badge-cat">#${stepNumber}</span>` : ''}
            <span class="badge badge-${esc(cmd.level)}">${esc(cmd.level)}</span>
            <span class="badge badge-${esc(cmd.safety)}">${esc(safetyLabel)}</span>
          </div>
          <div class="card-quick-actions">
            <button type="button" class="card-icon-btn ${isSaved ? 'active-bookmark' : ''}" data-action="bookmark" data-cmd-id="${esc(cmd.id)}" aria-label="${isSaved ? 'Remove bookmark' : 'Bookmark'} ${esc(cmd.name)}" title="Save command">${ICONS.bookmark}</button>
            <button type="button" class="card-icon-btn ${isLearned ? 'active-learned' : ''}" data-action="learned" data-cmd-id="${esc(cmd.id)}" aria-label="${isLearned ? 'Mark unlearned' : 'Mark learned'} ${esc(cmd.name)}" title="Mark learned">${ICONS.check}</button>
          </div>
        </div>
        <h3 class="cmd-name">${esc(cmd.name)}</h3>
        <p class="cmd-summary">${esc(cmd.summary)}</p>
        <div class="cmd-snippet">
          <code><span class="prompt-char">$</span>${esc(cmd.quickExample)}</code>
          <button type="button" class="copy-mini-btn" data-action="copy" data-copy="${esc(cmd.quickExample)}" aria-label="Copy ${esc(cmd.quickExample)}" title="Copy command">${ICONS.copy}</button>
        </div>
        <div class="cmd-card-footer">
          <span class="card-meta-flags">${cmd.flags.length} flags · ${cmd.examples.length} examples</span>
          <span class="card-open-hint">Details ${ICONS.chevronRight}</span>
        </div>
      </article>
    `;
  }

  function renderCommands() {
    const filtered = ALL_COMMANDS.filter(matchesFilters);
    pathOrderBtn.setAttribute('aria-pressed', String(state.pathOrder));

    resultsCount.innerHTML = `Showing <strong>${filtered.length}</strong> of ${ALL_COMMANDS.length} commands${state.pathOrder ? ' · Recommended Order' : ''}`;
    resetFiltersBtn.hidden = !hasActiveFilters();
    renderActiveFilterChips();

    if (!filtered.length) {
      commandsContainer.innerHTML = '';
      emptyState.hidden = false;
      state.filteredIds = [];
      return;
    }
    emptyState.hidden = true;

    const levelsToShow = state.level === 'all' ? ['beginner', 'intermediate', 'advanced'] : [state.level];
    const orderedIds = [];
    let html = '';

    levelsToShow.forEach((lvl) => {
      const group = sortByPathIfEnabled(filtered.filter((c) => c.level === lvl), lvl);
      if (!group.length) return;
      group.forEach((c) => orderedIds.push(c.id));
      const meta = LEVEL_META[lvl];
      html += `
        <div class="level-section-group">
          <div class="level-section-heading">
            <span class="level-dot dot-${lvl}"></span>
            <h2 class="level-section-title">${esc(meta.title)} <span class="tab-count">(${group.length})</span></h2>
            <span class="level-section-sub">${esc(meta.sub)}</span>
          </div>
          <div class="commands-grid">
            ${group.map((cmd, idx) => renderCard(cmd, state.pathOrder ? idx + 1 : null)).join('')}
          </div>
        </div>
      `;
    });

    state.filteredIds = orderedIds;
    commandsContainer.innerHTML = html;
  }

  // ---- Detail Drawer ----
  function updateDrawerActionButtons(cmd) {
    const isLearned = state.learned.has(cmd.id);
    const isSaved = state.bookmarks.has(cmd.id);
    drawerLearnedBtn.classList.toggle('is-learned', isLearned);
    drawerLearnedBtn.querySelector('span').textContent = isLearned ? 'Learned' : 'Mark learned';
    drawerBookmarkBtn.classList.toggle('active-bookmark', isSaved);
    drawerBookmarkBtn.setAttribute('aria-label', isSaved ? 'Remove bookmark' : 'Bookmark command');
  }

  function wireDrawerBuilder(cmdId) {
    const spec = BUILDERS[cmdId];
    if (!spec) return;
    const activeFlags = new Set(spec.flags.filter((f) => f.on).map((f) => f.flag));
    const outEl = document.getElementById('drawer-builder-cmd');
    const copyEl = document.getElementById('drawer-builder-copy');
    const inputEl = document.getElementById('drawer-builder-input');

    function rebuild() {
      const parts = [spec.base];
      spec.flags.forEach((f) => { if (activeFlags.has(f.flag)) parts.push(f.flag); });
      if (inputEl && inputEl.value.trim()) parts.push(inputEl.value.trim());
      if (spec.trailing) parts.push(spec.trailing);
      outEl.textContent = parts.join(' ');
    }

    drawerBody.querySelectorAll('[data-bflag]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const flag = chip.dataset.bflag;
        const group = chip.dataset.bgroup;
        if (group) {
          spec.flags.filter((f) => f.group === group).forEach((f) => activeFlags.delete(f.flag));
          activeFlags.add(flag);
        } else if (activeFlags.has(flag)) {
          activeFlags.delete(flag);
        } else {
          activeFlags.add(flag);
        }
        drawerBody.querySelectorAll('[data-bflag]').forEach((c) => {
          c.classList.toggle('active', activeFlags.has(c.dataset.bflag));
        });
        rebuild();
      });
    });
    if (inputEl) inputEl.addEventListener('input', rebuild);
    if (copyEl) copyEl.addEventListener('click', () => copyText(outEl.textContent, 'Built command copied!'));
    rebuild();
  }

  function wireDrawerOsTabs(cmdId) {
    const note = OS_NOTES[cmdId];
    if (!note) return;
    const body = document.getElementById('drawer-os-body');
    drawerBody.querySelectorAll('[data-os-note]').forEach((tab) => {
      tab.addEventListener('click', () => {
        drawerBody.querySelectorAll('[data-os-note]').forEach((t) => t.classList.toggle('active', t === tab));
        body.innerHTML = formatInlineCode(tab.dataset.osNote === 'win' ? note.win : note.unix);
      });
    });
  }

  function openCommandDrawer(cmdId) {
    const cmd = COMMAND_BY_ID.get(cmdId);
    if (!cmd) return;
    state.activeCommandId = cmdId;
    updateUrlParam('cmd', cmdId);

    const safetyLabel = cmd.safety === 'safe' ? 'Safe' : cmd.safety === 'caution' ? 'Caution' : 'Destructive';
    drawerBadges.innerHTML = `
      <span class="badge badge-${esc(cmd.level)}">${esc(cmd.level)}</span>
      <span class="badge badge-cat">${esc(cmd.category)}</span>
      <span class="badge badge-${esc(cmd.safety)}">${esc(safetyLabel)}</span>
    `;
    updateDrawerActionButtons(cmd);

    const areasHtml = Object.entries(AREA_LABELS).map(([key, label]) => `
      <span class="area-badge ${cmd.areas.includes(key) ? 'active' : ''}">${esc(label)}</span>
    `).join('');

    const diagram = DIAGRAMS[cmdId];
    const diagramHtml = diagram ? `
      <div class="drawer-section">
        <h3 class="drawer-section-title">Visual Commit Graph (Before → After)</h3>
        <div class="diagram-compare-grid">
          <div class="diagram-pane"><span class="diagram-pane-label">Before</span>${diagram.before}</div>
          <div class="diagram-pane"><span class="diagram-pane-label">After</span>${diagram.after}</div>
        </div>
        <p class="diagram-caption">${esc(diagram.caption)}</p>
      </div>
    ` : '';

    const builder = BUILDERS[cmdId];
    const builderHtml = builder ? `
      <div class="drawer-section">
        <h3 class="drawer-section-title">Interactive Command Builder</h3>
        <div class="builder-box">
          <div class="builder-flags">
            ${builder.flags.map((f) => `
              <button type="button" class="builder-chip ${f.on ? 'active' : ''}" data-bflag="${esc(f.flag)}" data-bgroup="${esc(f.group || '')}" title="${esc(f.label)}">
                <code>${esc(f.flag)}</code>
              </button>
            `).join('')}
          </div>
          ${builder.input ? `<input id="drawer-builder-input" class="search-input" value="${esc(builder.input.defaultVal)}" placeholder="${esc(builder.input.placeholder)}" style="margin-bottom:8px; height:36px;" />` : ''}
          <div class="wf-code">
            <code id="drawer-builder-cmd"></code>
            <button type="button" class="copy-mini-btn" id="drawer-builder-copy" aria-label="Copy built command">${ICONS.copy}</button>
          </div>
        </div>
      </div>
    ` : '';

    const osNote = OS_NOTES[cmdId];
    const osHtml = osNote ? `
      <div class="drawer-section">
        <h3 class="drawer-section-title">OS & Shell Notes</h3>
        <div class="os-tabs">
          <button type="button" class="os-tab active" data-os-note="unix">macOS / Linux</button>
          <button type="button" class="os-tab" data-os-note="win">Windows</button>
        </div>
        <div class="os-note-body" id="drawer-os-body">${formatInlineCode(osNote.unix)}</div>
      </div>
    ` : '';

    const tokensHtml = (cmd.syntaxTokens || []).map((t) => `
      <div class="syntax-token"><code>${esc(t.token)}</code><span>${formatInlineCode(t.desc)}</span></div>
    `).join('');

    const flagsHtml = (cmd.flags || []).map((f) => `
      <div class="flag-item"><code class="flag-code">${esc(f.flag)}</code><span class="flag-desc">${formatInlineCode(f.desc)}</span></div>
    `).join('');

    const examplesHtml = (cmd.examples || []).map((ex) => `
      <div class="example-card">
        <div class="example-header">
          <span>${esc(ex.title)}</span>
          <button type="button" class="copy-btn-pill" data-action="copy" data-copy="${esc(ex.cmd)}">${ICONS.copy} Copy</button>
        </div>
        <pre class="example-code-block">${esc(ex.cmd)}</pre>
        ${ex.output ? `<pre class="example-output">${esc(ex.output)}</pre>` : ''}
      </div>
    `).join('');

    const tipsHtml = (cmd.tips || []).length ? `<div class="callout callout-tip"><strong>Pro Tips</strong><ul>${cmd.tips.map((t) => `<li>${formatInlineCode(t)}</li>`).join('')}</ul></div>` : '';
    const pitfallsHtml = (cmd.pitfalls || []).length ? `<div class="callout callout-warn"><strong>Common Pitfalls</strong><ul>${cmd.pitfalls.map((p) => `<li>${formatInlineCode(p)}</li>`).join('')}</ul></div>` : '';
    const undoHtml = cmd.undo ? `<div class="callout callout-undo"><strong>How to Undo / Recover</strong><div>${formatInlineCode(cmd.undo)}</div></div>` : '';

    const relatedHtml = (cmd.related || [])
      .map((id) => COMMAND_BY_ID.get(id))
      .filter(Boolean)
      .map((r) => `<button type="button" class="related-pill" data-open-cmd="${esc(r.id)}">${esc(r.name)}</button>`)
      .join('');

    drawerBody.innerHTML = `
      <h2 id="drawer-title" class="drawer-cmd-title">${esc(cmd.name)}</h2>
      <p class="drawer-summary">${esc(cmd.summary)}</p>

      <div class="drawer-section">
        <h3 class="drawer-section-title">What It Does</h3>
        <p class="drawer-desc">${formatInlineCode(cmd.description)}</p>
      </div>

      ${diagramHtml}

      <div class="drawer-section">
        <h3 class="drawer-section-title">Git Areas Touched</h3>
        <div class="area-viz">${areasHtml}</div>
      </div>

      <div class="drawer-section">
        <h3 class="drawer-section-title">Syntax Anatomy</h3>
        <div class="syntax-box">
          <div class="syntax-line">
            <code>${esc(cmd.syntax)}</code>
            <button type="button" class="copy-mini-btn" data-action="copy" data-copy="${esc(cmd.quickExample)}" title="Copy quick example" aria-label="Copy quick example">${ICONS.copy}</button>
          </div>
        </div>
        <div class="syntax-tokens">${tokensHtml}</div>
      </div>

      ${builderHtml}

      <div class="drawer-section">
        <h3 class="drawer-section-title">Real-World Examples & Output</h3>
        ${examplesHtml}
      </div>

      <div class="drawer-section">
        <h3 class="drawer-section-title">Key Options & Flags</h3>
        <div class="flags-list">${flagsHtml}</div>
      </div>

      ${osHtml}

      <div class="drawer-section">
        <h3 class="drawer-section-title">Good To Know</h3>
        ${tipsHtml}${pitfallsHtml}${undoHtml}
      </div>

      ${relatedHtml ? `<div class="drawer-section"><h3 class="drawer-section-title">Related Commands</h3><div class="related-pills">${relatedHtml}</div></div>` : ''}
    `;

    wireDrawerBuilder(cmdId);
    wireDrawerOsTabs(cmdId);

    const list = state.filteredIds.includes(cmdId) ? state.filteredIds : ALL_COMMANDS.map((c) => c.id);
    const idx = list.indexOf(cmdId);
    const prevCmd = idx > 0 ? COMMAND_BY_ID.get(list[idx - 1]) : null;
    const nextCmd = idx >= 0 && idx < list.length - 1 ? COMMAND_BY_ID.get(list[idx + 1]) : null;

    drawerPrevBtn.disabled = !prevCmd;
    drawerPrevLabel.textContent = prevCmd ? prevCmd.name : 'Start';
    drawerPrevBtn.dataset.targetId = prevCmd ? prevCmd.id : '';
    drawerNextBtn.disabled = !nextCmd;
    drawerNextLabel.textContent = nextCmd ? nextCmd.name : 'End';
    drawerNextBtn.dataset.targetId = nextCmd ? nextCmd.id : '';

    drawerBody.scrollTop = 0;

    if (drawerCloseTimer) {
      clearTimeout(drawerCloseTimer);
      drawerCloseTimer = null;
    }

    if (drawer.hidden) {
      lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      drawer.hidden = false;
      drawerBackdrop.hidden = false;
      drawer.style.transform = '';
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        drawer.classList.add('open');
        drawerBackdrop.classList.add('open');
      });
    }
  }

  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    drawer.style.transform = '';
    document.body.style.overflow = '';
    updateUrlParam('cmd', null);
    if (drawerCloseTimer) clearTimeout(drawerCloseTimer);
    drawerCloseTimer = setTimeout(() => {
      drawer.hidden = true;
      drawerBackdrop.hidden = true;
      state.activeCommandId = null;
      drawerCloseTimer = null;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
      lastFocusedEl = null;
    }, 240);
  }

  // Swipe-to-close disabled for centered modal layout (close via backdrop, X, or Esc)
  function initDrawerSwipe() {}

  // ---- Toggle Learned / Bookmark ----
  function toggleLearned(cmdId) {
    if (state.learned.has(cmdId)) {
      state.learned.delete(cmdId);
      showToast('Marked as unlearned');
    } else {
      state.learned.add(cmdId);
      showToast('Great! Marked as learned');
    }
    persist();
    updateProgressUI();
    renderCommands();
    if (state.activeCommandId === cmdId) {
      const cmd = COMMAND_BY_ID.get(cmdId);
      if (cmd) updateDrawerActionButtons(cmd);
    }
  }

  function toggleBookmark(cmdId) {
    if (state.bookmarks.has(cmdId)) {
      state.bookmarks.delete(cmdId);
      showToast('Removed from saved');
    } else {
      state.bookmarks.add(cmdId);
      showToast('Saved command for later');
    }
    persist();
    renderCommands();
    if (state.activeCommandId === cmdId) {
      const cmd = COMMAND_BY_ID.get(cmdId);
      if (cmd) updateDrawerActionButtons(cmd);
    }
  }

  // ---- Workflows & Cheat Sheet ----
  function renderWorkflows() {
    const grid = document.getElementById('workflows-grid');
    grid.innerHTML = WORKFLOWS.map((wf) => `
      <article class="workflow-card">
        <div class="workflow-card-header">
          <h3 class="workflow-title">${esc(wf.title)}</h3>
          <span class="badge badge-${esc(wf.level)}">${esc(wf.level)}</span>
        </div>
        <p class="workflow-desc">${esc(wf.desc)}</p>
        <ol class="workflow-steps">
          ${wf.steps.map((st, idx) => `
            <li class="workflow-step">
              <span class="wf-num">${idx + 1}</span>
              <div class="wf-body">
                <div class="wf-label">
                  <span>${esc(st.label)}</span>
                  ${st.link && COMMAND_BY_ID.has(st.link) ? `<button type="button" class="wf-link" data-open-cmd="${esc(st.link)}">${esc(COMMAND_BY_ID.get(st.link).name)}</button>` : ''}
                </div>
                <div class="wf-code">
                  <code>${esc(st.cmd)}</code>
                  <button type="button" class="copy-mini-btn" data-action="copy" data-copy="${esc(st.cmd)}" aria-label="Copy step command">${ICONS.copy}</button>
                </div>
              </div>
            </li>
          `).join('')}
        </ol>
      </article>
    `).join('');
  }

  function renderCheatSheet() {
    const container = document.getElementById('cheatsheet-container');
    container.innerHTML = ['beginner', 'intermediate', 'advanced'].map((lvl) => {
      const cmds = ALL_COMMANDS.filter((c) => c.level === lvl);
      return `
        <section class="cs-group">
          <div class="cs-group-header">
            <h3>${esc(LEVEL_META[lvl].title)} Commands</h3>
            <span class="badge badge-${lvl}">${cmds.length}</span>
          </div>
          <div class="cs-list">
            ${cmds.map((cmd) => `
              <div class="cs-row" data-open-cmd="${esc(cmd.id)}" role="button" tabindex="0">
                <div class="cs-row-top"><code class="cs-cmd">${esc(cmd.quickExample)}</code></div>
                <span class="cs-desc">${esc(cmd.summary)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }).join('');
  }

  // ---- Quiz v2 (Multiple Choice + Type Command + Missed Review + Streak) ----
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function normalizeCmd(str) {
    return str.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function expandShortFlags(tokens) {
    const out = new Set();
    for (const tok of tokens) {
      if (/^-[a-z]{2,}$/.test(tok)) {
        for (const ch of tok.slice(1)) out.add(`-${ch}`);
      } else {
        out.add(tok);
      }
    }
    return out;
  }

  function isTypedMatch(userInput, q) {
    const u = normalizeCmd(userInput);
    const target = normalizeCmd(q.options[q.answer]);
    const baseCmd = COMMAND_BY_ID.get(q.commandId);
    if (!u) return false;
    if (u === target) return true;
    const uTokens = u.split(' ');
    const tTokens = target.split(' ');
    const uFlags = expandShortFlags(uTokens);
    const tFlags = expandShortFlags(tTokens);
    // Allow matching the base command name + required flags (including combined short flags like -sb / -s -b)
    if (baseCmd && u.startsWith(normalizeCmd(baseCmd.name))) {
      const requiredFlags = ['--staged', '--soft', '--hard', '--amend', '--prune', '--invert-paths', '-s', '-b', '-c', '-u', '-x', '-n', '-d'];
      const targetFlags = requiredFlags.filter((f) => tFlags.has(f));
      if (targetFlags.length ? targetFlags.every((f) => uFlags.has(f)) : true) return true;
    }
    // Common synonyms
    if (q.commandId === 'git-switch' && tFlags.has('-c') && /^git checkout -b\b/.test(u)) return true;
    if (q.commandId === 'git-restore' && tFlags.has('--staged') && /^git reset head\b/.test(u)) return true;
    return false;
  }

  function startQuiz(level = state.quiz.level) {
    state.quiz.level = level;
    let pool = [];
    if (level === 'missed') {
      pool = QUIZ_BANK.map((q, idx) => ({ ...q, _idx: idx })).filter((q) => state.missedQuiz.has(q._idx));
    } else {
      pool = QUIZ_BANK.map((q, idx) => ({ ...q, _idx: idx })).filter((q) => level === 'all' || q.level === level);
    }
    state.quiz.questions = shuffle(pool);
    state.quiz.index = 0;
    state.quiz.score = 0;
    state.quiz.answered = false;
    state.quiz.selected = null;
    state.quiz.typedCorrect = false;
    state.quiz.typedValue = '';

    document.querySelectorAll('.quiz-mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.quizLevel === level);
    });
    updateQuizStatsUI();
    renderQuiz();
  }

  function renderQuiz() {
    const card = document.getElementById('quiz-card');
    const qState = state.quiz;

    if (!qState.questions.length) {
      card.innerHTML = `
        <div class="quiz-score-box">
          <span class="badge badge-beginner">All Caught Up!</span>
          <h3 style="margin:12px 0 8px;">No missed questions to review</h3>
          <p class="page-desc" style="margin:0 auto 18px;">Keep practicing across All Levels to sharpen your Git instincts.</p>
          <button type="button" class="btn btn-primary" id="quiz-all-btn">Practice All Levels</button>
        </div>
      `;
      document.getElementById('quiz-all-btn').addEventListener('click', () => startQuiz('all'));
      return;
    }

    if (qState.index >= qState.questions.length) {
      const total = qState.questions.length;
      const pct = total ? Math.round((qState.score / total) * 100) : 0;
      const msg = pct === 100 ? 'Perfect score! You know your Git commands cold.' : pct >= 70 ? 'Strong work! Review the few tricky ones and you’ll be unstoppable.' : 'Great practice! Explore the command guides and try again.';

      card.innerHTML = `
        <div class="quiz-score-box">
          <span class="badge badge-beginner">Quiz Complete</span>
          <div class="quiz-score-num">${qState.score}/${total}</div>
          <p class="page-desc" style="margin: 0 auto 20px;">${pct}% — ${esc(msg)}</p>
          <div class="hero-cta-row" style="justify-content:center;">
            <button type="button" class="btn btn-primary" id="quiz-restart-btn">Try Again</button>
            ${state.missedQuiz.size ? `<button type="button" class="btn btn-secondary" id="quiz-review-missed-btn">Review Missed (${state.missedQuiz.size})</button>` : ''}
            <button type="button" class="btn btn-secondary" data-view="explore">Explore Commands</button>
          </div>
        </div>
      `;
      document.getElementById('quiz-restart-btn').addEventListener('click', () => startQuiz(qState.level));
      const revBtn = document.getElementById('quiz-review-missed-btn');
      if (revBtn) revBtn.addEventListener('click', () => startQuiz('missed'));
      return;
    }

    const q = qState.questions[qState.index];
    const progressPct = ((qState.index + (qState.answered ? 1 : 0)) / qState.questions.length) * 100;
    const keys = ['A', 'B', 'C', 'D'];
    const isCorrect = qState.style === 'type' ? qState.typedCorrect : qState.selected === q.answer;

    const bodyHtml = qState.style === 'type' ? `
      <form id="quiz-type-form" class="quiz-type-form">
        <input type="text" id="quiz-type-input" class="quiz-type-input" placeholder="Type the git command (e.g. git status -sb)" value="${esc(qState.typedValue)}" ${qState.answered ? 'disabled' : ''} autocomplete="off" spellcheck="false" />
        ${qState.answered ? '' : '<button type="submit" class="btn btn-primary">Check</button>'}
      </form>
      ${qState.answered ? `<p style="margin:10px 0 0; font-size:13px; color:var(--fg-muted);">Model answer: <code>${esc(q.options[q.answer])}</code></p>` : ''}
    ` : `
      <div class="quiz-options">
        ${q.options.map((opt, idx) => {
          let cls = 'quiz-option';
          if (qState.answered) {
            if (idx === q.answer) cls += ' correct';
            else if (idx === qState.selected) cls += ' wrong';
          }
          return `<button type="button" class="${cls}" data-quiz-opt="${idx}" ${qState.answered ? 'disabled' : ''}><span class="quiz-opt-key">${keys[idx]}</span><span>${esc(opt)}</span></button>`;
        }).join('')}
      </div>
    `;

    card.innerHTML = `
      <div class="quiz-meta">
        <span>Question ${qState.index + 1} of ${qState.questions.length}</span>
        <span class="badge badge-${esc(q.level)}">${esc(q.level)}</span>
        <span>Score: ${qState.score}</span>
      </div>
      <div class="quiz-progress-bar"><span style="width:${progressPct}%"></span></div>
      <h3 class="quiz-scenario">${formatInlineCode(q.scenario)}</h3>
      ${bodyHtml}
      ${qState.answered ? `
        <div class="quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">
          <strong>${isCorrect ? 'Correct!' : 'Not quite!'}</strong>
          <div>${formatInlineCode(q.explanation)}</div>
        </div>
        <div class="quiz-actions">
          ${COMMAND_BY_ID.has(q.commandId) ? `<button type="button" class="btn btn-secondary" data-open-cmd="${esc(q.commandId)}">Inspect ${esc(COMMAND_BY_ID.get(q.commandId).name)}</button>` : '<span></span>'}
          <button type="button" class="btn btn-primary" id="quiz-next-btn">${qState.index + 1 < qState.questions.length ? 'Next Question' : 'See Results'}</button>
        </div>
      ` : ''}
    `;

    function recordResult(ok) {
      qState.answered = true;
      bumpDailyStreak();
      if (ok) {
        qState.score += 1;
        state.missedQuiz.delete(q._idx);
      } else {
        state.missedQuiz.add(q._idx);
      }
      persist();
      updateQuizStatsUI();
      renderQuiz();
    }

    card.querySelectorAll('[data-quiz-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.quizOpt);
        qState.selected = idx;
        recordResult(idx === q.answer);
      });
    });

    const typeForm = document.getElementById('quiz-type-form');
    if (typeForm) {
      typeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('quiz-type-input').value;
        qState.typedValue = val;
        qState.typedCorrect = isTypedMatch(val, q);
        recordResult(qState.typedCorrect);
      });
      const ti = document.getElementById('quiz-type-input');
      if (ti && !qState.answered) ti.focus();
    }

    const nextBtn = document.getElementById('quiz-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        qState.index += 1;
        qState.answered = false;
        qState.selected = null;
        qState.typedCorrect = false;
        qState.typedValue = '';
        renderQuiz();
      });
    }
  }

  // ---- Command Palette (⌘K / /) ----
  function getPaletteEntries(query) {
    const q = query.trim().toLowerCase();
    const base = [
      { kind: 'Lab Tool', title: 'Git Sandbox Simulator', sub: 'Run real Git commands in memory with live graph', action: () => switchView('lab', 'sandbox') },
      { kind: 'Lab Tool', title: 'Emergency Undo Wizard', sub: 'Find the safest recovery command step by step', action: () => switchView('lab', 'undo') },
      { kind: 'Lab Tool', title: 'Command Comparisons', sub: 'merge vs rebase, reset vs revert, fetch vs pull', action: () => switchView('lab', 'compare') },
      { kind: 'Lab Tool', title: 'Merge Conflict Trainer', sub: 'Practice resolving real conflict markers', action: () => switchView('lab', 'conflicts') },
      { kind: 'Lab Tool', title: 'Tools & Guides', sub: '.gitignore tester, Conventional Commits, SSH, Hooks', action: () => switchView('lab', 'tools') },
      { kind: 'View', title: 'Workflows', sub: '8 real-world step-by-step Git recipes', action: () => switchView('workflows') },
      { kind: 'View', title: 'Cheat Sheet', sub: 'Printable quick reference of all 47 commands', action: () => switchView('cheatsheet') },
      { kind: 'View', title: 'Practice Quiz', sub: 'Multiple choice, Type Command, and Review Missed', action: () => switchView('quiz') },
      ...ALL_COMMANDS.map((c) => ({
        kind: c.level,
        title: c.name,
        sub: c.summary,
        keywords: (c.keywords || []).join(' '),
        action: () => openCommandDrawer(c.id)
      }))
    ];

    if (!q) return base.slice(0, 14);
    return base.filter((e) => `${e.title} ${e.sub} ${e.kind} ${e.keywords || ''}`.toLowerCase().includes(q)).slice(0, 16);
  }

  function renderPaletteResults() {
    const items = getPaletteEntries(paletteInput.value);
    state.palette.items = items;
    state.palette.activeIdx = Math.min(state.palette.activeIdx, Math.max(0, items.length - 1));

    if (!items.length) {
      paletteResults.innerHTML = '<p style="padding:18px; text-align:center; color:var(--fg-muted); font-size:13px;">No matches found.</p>';
      return;
    }

    paletteResults.innerHTML = items.map((it, idx) => `
      <button type="button" class="palette-item ${idx === state.palette.activeIdx ? 'selected' : ''}" data-pal-idx="${idx}">
        <div class="palette-item-main">
          <span class="palette-item-title">${esc(it.title)}</span>
          <span class="palette-item-sub">${esc(it.sub)}</span>
        </div>
        <span class="badge ${['beginner', 'intermediate', 'advanced'].includes(it.kind) ? 'badge-' + it.kind : 'badge-cat'}">${esc(it.kind)}</span>
      </button>
    `).join('');

    paletteResults.querySelectorAll('[data-pal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.palIdx);
        closePalette();
        items[idx].action();
      });
    });

    const activeBtn = paletteResults.querySelector('.palette-item.selected');
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({ block: 'nearest' });
    }
  }

  function openPalette() {
    state.palette.open = true;
    state.palette.activeIdx = 0;
    paletteModal.hidden = false;
    paletteBackdrop.hidden = false;
    paletteInput.value = '';
    renderPaletteResults();
    paletteInput.focus();
  }

  function closePalette() {
    state.palette.open = false;
    paletteModal.hidden = true;
    paletteBackdrop.hidden = true;
  }

  // ---- Export / Import Progress ----
  function exportProgress() {
    const payload = {
      app: 'git-for-all',
      exportedAt: new Date().toISOString(),
      learned: [...state.learned],
      bookmarks: [...state.bookmarks],
      missedQuiz: [...state.missedQuiz],
      streak: state.streak,
      lastPracticeDay: state.lastPracticeDay
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `git-for-all-progress-${todayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Progress exported as JSON');
  }

  function importProgressFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid');
        if (Array.isArray(data.learned)) {
          state.learned = new Set(data.learned.filter((id) => typeof id === 'string' && COMMAND_BY_ID.has(id)));
        }
        if (Array.isArray(data.bookmarks)) {
          state.bookmarks = new Set(data.bookmarks.filter((id) => typeof id === 'string' && COMMAND_BY_ID.has(id)));
        }
        if (Array.isArray(data.missedQuiz)) {
          state.missedQuiz = new Set(data.missedQuiz.filter((n) => Number.isInteger(n) && n >= 0 && n < QUIZ_BANK.length));
        }
        if (typeof data.streak === 'number' && Number.isFinite(data.streak)) {
          state.streak = Math.max(0, Math.floor(data.streak));
        }
        if (typeof data.lastPracticeDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.lastPracticeDay)) {
          state.lastPracticeDay = data.lastPracticeDay;
        }
        persist();
        updateProgressUI();
        updateQuizStatsUI();
        renderCommands();
        showToast('Progress imported!');
      } catch {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  }

  // ---- Feedback Modal ----
  function openFeedback() {
    feedbackModal.hidden = false;
    feedbackBackdrop.hidden = false;
    document.getElementById('fb-status').textContent = '';
    if (state.activeCommandId && COMMAND_BY_ID.has(state.activeCommandId)) {
      document.getElementById('fb-cmd').value = COMMAND_BY_ID.get(state.activeCommandId).name;
    }
    document.getElementById('fb-msg').focus();
  }
  function closeFeedback() {
    feedbackModal.hidden = true;
    feedbackBackdrop.hidden = true;
  }

  // ---- Events ----
  function bindEvents() {
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('brand-home').addEventListener('click', () => switchView('explore'));

    document.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-action="copy"]');
      if (copyBtn) {
        e.stopPropagation();
        copyText(copyBtn.dataset.copy, 'Command copied!');
        copyBtn.classList.add('copied');
        const original = copyBtn.innerHTML;
        copyBtn.innerHTML = ICONS.check + (copyBtn.classList.contains('copy-btn-pill') ? ' Copied' : '');
        setTimeout(() => { copyBtn.classList.remove('copied'); copyBtn.innerHTML = original; }, 1200);
        return;
      }
      const bmBtn = e.target.closest('[data-action="bookmark"]');
      if (bmBtn) { e.stopPropagation(); toggleBookmark(bmBtn.dataset.cmdId); return; }
      const learnBtn = e.target.closest('[data-action="learned"]');
      if (learnBtn) { e.stopPropagation(); toggleLearned(learnBtn.dataset.cmdId); return; }
      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) { switchView(viewBtn.dataset.view); return; }
      const jumpBtn = e.target.closest('[data-jump-level]');
      if (jumpBtn) {
        state.level = jumpBtn.dataset.jumpLevel;
        syncLevelTabs();
        renderCommands();
        document.getElementById('controls-bar').scrollIntoView({ behavior: 'smooth' });
        return;
      }
      const clearChip = e.target.closest('[data-clear-chip]');
      if (clearChip) {
        const key = clearChip.dataset.clearChip;
        if (key === 'area') { state.area = 'all'; syncAreaButtons(); }
        if (key === 'category') { state.category = 'all'; categorySelect.value = 'all'; }
        if (key === 'safety') { state.safety = 'all'; safetySelect.value = 'all'; }
        if (key === 'bookmarked') { state.onlyBookmarked = false; filterBookmarkedBtn.setAttribute('aria-pressed', 'false'); }
        if (key === 'unlearned') { state.onlyUnlearned = false; filterUnlearnedBtn.setAttribute('aria-pressed', 'false'); }
        renderCommands();
        return;
      }
      const openCmd = e.target.closest('[data-open-cmd]');
      if (openCmd) { openCommandDrawer(openCmd.dataset.openCmd); return; }
      const card = e.target.closest('.cmd-card');
      if (card) openCommandDrawer(card.dataset.cmdId);
    });

    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.cmd-card, .cs-row')) {
        e.preventDefault();
        const id = e.target.dataset.cmdId || e.target.dataset.openCmd;
        if (id) openCommandDrawer(id);
      }
      if (e.key === 'Escape') {
        if (state.palette.open) closePalette();
        else if (!feedbackModal.hidden) closeFeedback();
        else if (!drawer.hidden) closeDrawer();
        return;
      }
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
          !e.target.matches('input, textarea, select')) {
        e.preventDefault();
        openPalette();
        return;
      }
      if (state.palette.open) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          state.palette.activeIdx = Math.min(state.palette.activeIdx + 1, state.palette.items.length - 1);
          renderPaletteResults();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          state.palette.activeIdx = Math.max(state.palette.activeIdx - 1, 0);
          renderPaletteResults();
        } else if (e.key === 'Enter' && state.palette.items[state.palette.activeIdx]) {
          e.preventDefault();
          const item = state.palette.items[state.palette.activeIdx];
          closePalette();
          item.action();
        }
        return;
      }
      if (!drawer.hidden && !e.target.matches('input, textarea, select') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        if (e.key === 'ArrowRight' && !drawerNextBtn.disabled && drawerNextBtn.dataset.targetId) openCommandDrawer(drawerNextBtn.dataset.targetId);
        if (e.key === 'ArrowLeft' && !drawerPrevBtn.disabled && drawerPrevBtn.dataset.targetId) openCommandDrawer(drawerPrevBtn.dataset.targetId);
      }
    });

    // Header search button now opens the Command Palette
    document.getElementById('open-search-btn').addEventListener('click', openPalette);
    paletteBackdrop.addEventListener('click', closePalette);
    paletteInput.addEventListener('input', () => { state.palette.activeIdx = 0; renderPaletteResults(); });

    document.getElementById('header-progress-btn').addEventListener('click', () => {
      switchView('explore');
      document.getElementById('level-stats-row').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    document.querySelectorAll('[data-area]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const area = btn.dataset.area;
        state.area = state.area === area ? 'all' : area;
        syncAreaButtons();
        renderCommands();
        if (state.area !== 'all') {
          showToast(`Filtered to ${AREA_LABELS[state.area]} commands`);
          document.getElementById('controls-bar').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    clearAreaBtn.addEventListener('click', () => { state.area = 'all'; syncAreaButtons(); renderCommands(); });

    document.querySelectorAll('.level-tab').forEach((tab) => {
      tab.addEventListener('click', () => { state.level = tab.dataset.level; syncLevelTabs(); renderCommands(); });
    });

    searchInput.addEventListener('input', () => { state.search = searchInput.value; searchClear.hidden = state.search.length === 0; renderCommands(); });
    searchClear.addEventListener('click', () => { state.search = ''; searchInput.value = ''; searchClear.hidden = true; searchInput.focus(); renderCommands(); });

    categorySelect.addEventListener('change', () => { state.category = categorySelect.value; renderCommands(); });
    safetySelect.addEventListener('change', () => { state.safety = safetySelect.value; renderCommands(); });
    filterBookmarkedBtn.addEventListener('click', () => { state.onlyBookmarked = !state.onlyBookmarked; filterBookmarkedBtn.setAttribute('aria-pressed', String(state.onlyBookmarked)); renderCommands(); });
    filterUnlearnedBtn.addEventListener('click', () => { state.onlyUnlearned = !state.onlyUnlearned; filterUnlearnedBtn.setAttribute('aria-pressed', String(state.onlyUnlearned)); renderCommands(); });
    pathOrderBtn.addEventListener('click', () => { state.pathOrder = !state.pathOrder; persist(); renderCommands(); showToast(state.pathOrder ? 'Sorted by recommended learning path' : 'Restored default order'); });

    resetFiltersBtn.addEventListener('click', resetAllFilters);
    document.getElementById('empty-reset-btn').addEventListener('click', resetAllFilters);

    document.getElementById('drawer-close-btn').addEventListener('click', closeDrawer);
    drawerBackdrop.addEventListener('click', closeDrawer);
    drawerLearnedBtn.addEventListener('click', () => { if (state.activeCommandId) toggleLearned(state.activeCommandId); });
    drawerBookmarkBtn.addEventListener('click', () => { if (state.activeCommandId) toggleBookmark(state.activeCommandId); });
    drawerShareBtn.addEventListener('click', () => {
      if (!state.activeCommandId) return;
      const url = new URL(window.location.href);
      url.searchParams.set('cmd', state.activeCommandId);
      copyText(url.toString(), 'Direct link copied!');
    });
    drawerPrevBtn.addEventListener('click', () => { if (drawerPrevBtn.dataset.targetId) openCommandDrawer(drawerPrevBtn.dataset.targetId); });
    drawerNextBtn.addEventListener('click', () => { if (drawerNextBtn.dataset.targetId) openCommandDrawer(drawerNextBtn.dataset.targetId); });

    document.getElementById('print-cheatsheet-btn').addEventListener('click', () => window.print());

    document.querySelectorAll('.quiz-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => startQuiz(btn.dataset.quizLevel));
    });
    document.querySelectorAll('.quiz-style-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quiz.style = btn.dataset.quizStyle;
        document.querySelectorAll('.quiz-style-btn').forEach((b) => b.classList.toggle('active', b === btn));
        startQuiz(state.quiz.level);
      });
    });

    // Export / Import / Reset Progress
    document.getElementById('export-progress-btn').addEventListener('click', exportProgress);
    const importInput = document.getElementById('import-progress-input');
    document.getElementById('import-progress-btn').addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', () => { importProgressFile(importInput.files[0]); importInput.value = ''; });
    document.getElementById('reset-progress-btn').addEventListener('click', () => {
      if (confirm('Reset all learned checkmarks, bookmarks, streak, and missed quiz history?')) {
        state.learned.clear();
        state.bookmarks.clear();
        state.missedQuiz.clear();
        state.streak = 0;
        state.lastPracticeDay = null;
        persist();
        updateProgressUI();
        updateQuizStatsUI();
        renderCommands();
        showToast('Progress cleared');
      }
    });

    // Feedback Modal
    document.getElementById('open-feedback-btn').addEventListener('click', openFeedback);
    document.getElementById('feedback-close-btn').addEventListener('click', closeFeedback);
    feedbackBackdrop.addEventListener('click', closeFeedback);
    document.getElementById('feedback-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = document.getElementById('fb-status');
      const body = {
        type: document.getElementById('fb-type').value,
        command: document.getElementById('fb-cmd').value,
        message: document.getElementById('fb-msg').value
      };
      try {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!res.ok) {
          let errMsg = `Could not submit feedback (HTTP ${res.status}).`;
          try {
            const errJson = await res.json();
            if (errJson && errJson.error) errMsg = errJson.error;
          } catch {}
          status.className = 'cf-status is-err';
          status.textContent = errMsg;
          return;
        }
        document.getElementById('fb-msg').value = '';
        status.className = 'cf-status is-ok';
        status.textContent = 'Thanks! Saved to server feedback log.';
        setTimeout(closeFeedback, 900);
      } catch {
        status.className = 'cf-status is-err';
        status.textContent = 'Offline or static host — feedback needs Node.js server.';
      }
    });

    initDrawerSwipe();
  }

  // ---- PWA Support ----
  function initPWA() {
    const params = new URLSearchParams(window.location.search);
    const shortcutView = params.get('view');
    const cmdParam = params.get('cmd');
    if (shortcutView && ['explore', 'lab', 'workflows', 'cheatsheet', 'quiz'].includes(shortcutView)) {
      switchView(shortcutView);
    }
    if (cmdParam && COMMAND_BY_ID.has(cmdParam)) {
      setTimeout(() => openCommandDrawer(cmdParam), 80);
    }

    const offlinePill = document.getElementById('offline-pill');
    function syncOnlineStatus(notify) {
      const offline = !navigator.onLine;
      if (offlinePill) offlinePill.hidden = !offline;
      if (notify) showToast(offline ? 'You are offline — cached commands still work' : 'Back online');
    }
    syncOnlineStatus(false);
    window.addEventListener('online', () => syncOnlineStatus(true));
    window.addEventListener('offline', () => syncOnlineStatus(true));

    let deferredPrompt = null;
    const installBtn = document.getElementById('install-app-btn');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (installBtn && !isStandalone) {
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.hidden = false;
      });
      installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        installBtn.disabled = true;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') showToast('Installing Git For All...');
        deferredPrompt = null;
        installBtn.hidden = true;
        installBtn.disabled = false;
      });
      window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        installBtn.hidden = true;
        showToast('Git For All installed!');
      });
    }

    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      const updateBanner = document.getElementById('sw-update-banner');
      const reloadBtn = document.getElementById('sw-update-reload');
      const dismissBtn = document.getElementById('sw-update-dismiss');
      const offlineReadyBadge = document.getElementById('offline-ready-badge');
      let waitingWorker = null;
      let refreshing = false;

      if (reloadBtn) reloadBtn.addEventListener('click', () => { if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' }); });
      if (dismissBtn && updateBanner) dismissBtn.addEventListener('click', () => { updateBanner.hidden = true; });

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' })
          .then((reg) => {
            if (reg.active && offlineReadyBadge) offlineReadyBadge.hidden = false;
            if (reg.waiting && updateBanner) { waitingWorker = reg.waiting; updateBanner.hidden = false; }
            reg.addEventListener('updatefound', () => {
              const newWorker = reg.installing;
              if (!newWorker) return;
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'activated' && offlineReadyBadge) {
                  offlineReadyBadge.hidden = false;
                }
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller && updateBanner) {
                  waitingWorker = newWorker;
                  updateBanner.hidden = false;
                }
              });
            });
          })
          .catch(() => {});
      });
    }
  }

  // ---- Init ----
  function init() {
    applyTheme();
    initCategories();
    updateProgressUI();
    updateQuizStatsUI();
    renderCommands();
    renderWorkflows();
    renderCheatSheet();
    startQuiz('all');
    if (window.GitLab) window.GitLab.init({ showToast, copyText });
    bindEvents();
    initPWA();
  }

  init();
})();
