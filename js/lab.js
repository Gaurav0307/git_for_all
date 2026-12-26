/* =========================================================
   Git For All — Interactive Lab Module
   Includes: Mini Git Sandbox, Undo Wizard, Comparisons,
   Merge Conflict Trainer, and Companion Tools/Guides
   ========================================================= */

(function () {
  'use strict';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInline(str) {
    return esc(str)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  let activeLabTab = 'sandbox';
  let appApi = null;

  // =========================================================
  // 1. Mini In-Memory Git Sandbox Engine
  // =========================================================
  let repo = null;
  let termHistory = [];
  let termCmdIndex = -1;

  function makeHash(n) {
    return (0xa1b2c0 + n * 137).toString(16).slice(0, 7);
  }

  function createFreshRepo() {
    const c1 = { id: makeHash(1), msg: 'Initial commit', parents: [], branch: 'main', files: { 'README.md': 'v1', 'index.html': 'v1' } };
    return {
      initialized: true,
      working: { 'README.md': 'v1', 'index.html': 'v1', 'app.js': 'v1' },
      staging: {},
      commits: [c1],
      branches: { main: c1.id },
      headBranch: 'main',
      headDetached: null,
      stashes: [],
      reflog: [{ id: c1.id, action: 'commit (initial): Initial commit' }],
      nextNum: 2
    };
  }

  function getHeadId() {
    return repo.headDetached || repo.branches[repo.headBranch] || null;
  }

  function getCommit(id) {
    return repo.commits.find((c) => c.id === id) || null;
  }

  function getHeadFiles() {
    const c = getCommit(getHeadId());
    return c ? { ...c.files } : {};
  }

  function recordReflog(action) {
    const id = getHeadId() || '0000000';
    repo.reflog.unshift({ id, action });
    repo.reflog = repo.reflog.slice(0, 20);
  }

  function runSandboxCommand(rawInput) {
    const input = rawInput.trim();
    if (!input) return '';

    const tokens = input.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
    const cmd = tokens[0];
    const args = tokens.slice(1).map((t) => {
      if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
        return t.slice(1, -1);
      }
      return t;
    });

    if (cmd === 'clear') {
      termHistory = [];
      return null;
    }

    if (cmd === 'help') {
      return [
        'Supported commands:',
        '  git status | git add <file|.> | git commit -m "msg"',
        '  git log --oneline | git branch [name] | git switch -c <name>',
        '  git switch <name> | git checkout [-b] <name>',
        '  git merge <branch> | git rebase <branch>',
        '  git reset [--soft|--mixed|--hard] HEAD~1 | git revert HEAD',
        '  git restore --staged <file> | git stash [pop] | git reflog',
        '  touch <file> | ls | clear'
      ].join('\n');
    }

    if (cmd === 'ls') {
      return Object.keys(repo.working).sort().join('  ') || '(empty)';
    }

    if (cmd === 'touch') {
      const file = args[0];
      if (!file) return 'usage: touch <filename>';
      repo.working[file] = `v${Date.now() % 1000}`;
      return `Created/modified ${file}`;
    }

    if (cmd !== 'git') {
      return `Unknown command: ${cmd}. Type "help" to see supported commands.`;
    }

    const sub = args[0];
    const rest = args.slice(1);

    if (sub === 'init') {
      repo.initialized = true;
      return 'Reinitialized existing Git repository in /sandbox/.git/';
    }

    if (sub === 'status') {
      const headFiles = getHeadFiles();
      const staged = [];
      const unstaged = [];
      const untracked = [];

      Object.entries(repo.staging).forEach(([f, v]) => {
        if (headFiles[f] !== v) staged.push(headFiles[f] ? `modified:   ${f}` : `new file:   ${f}`);
      });

      Object.entries(repo.working).forEach(([f, v]) => {
        const base = repo.staging[f] !== undefined ? repo.staging[f] : headFiles[f];
        if (base === undefined) untracked.push(f);
        else if (base !== v) unstaged.push(`modified:   ${f}`);
      });

      const lines = [`On branch ${repo.headBranch || '(detached HEAD)'}`];
      if (staged.length) lines.push('Changes to be committed:', ...staged.map((s) => `  ${s}`));
      if (unstaged.length) lines.push('Changes not staged for commit:', ...unstaged.map((s) => `  ${s}`));
      if (untracked.length) lines.push('Untracked files:', ...untracked.map((s) => `  ${s}`));
      if (!staged.length && !unstaged.length && !untracked.length) lines.push('nothing to commit, working tree clean');
      return lines.join('\n');
    }

    if (sub === 'add') {
      const target = rest[0];
      if (!target) return 'Nothing specified, nothing added. Try: git add .';
      if (target === '.' || target === '-A') {
        Object.entries(repo.working).forEach(([f, v]) => { repo.staging[f] = v; });
        return 'Staged all files.';
      }
      if (repo.working[target] === undefined) return `pathspec '${target}' did not match any files`;
      repo.staging[target] = repo.working[target];
      return `Staged ${target}`;
    }

    if (sub === 'restore') {
      if (rest[0] === '--staged' && rest[1]) {
        const f = rest[1];
        if (repo.staging[f] === undefined) return `${f} is not staged.`;
        delete repo.staging[f];
        return `Unstaged ${f} (working file kept intact)`;
      }
      return 'Try: git restore --staged <file>';
    }

    if (sub === 'commit') {
      const mIdx = rest.indexOf('-m');
      const msg = mIdx >= 0 ? rest[mIdx + 1] : null;
      if (!msg) return 'Please provide a message: git commit -m "Your message"';
      const headFiles = getHeadFiles();
      const merged = { ...headFiles, ...repo.staging };
      const hasChange = Object.keys(merged).some((f) => merged[f] !== headFiles[f]);
      if (!Object.keys(repo.staging).length || !hasChange) {
        return 'nothing staged to commit (use "git add <file>" first)';
      }
      const id = makeHash(repo.nextNum++);
      const parent = getHeadId();
      repo.commits.push({
        id,
        msg,
        parents: parent ? [parent] : [],
        branch: repo.headBranch || 'HEAD',
        files: merged
      });
      if (repo.headBranch) repo.branches[repo.headBranch] = id;
      else repo.headDetached = id;
      repo.staging = {};
      recordReflog(`commit: ${msg}`);
      return `[${repo.headBranch || 'detached'} ${id}] ${msg}`;
    }

    if (sub === 'log') {
      const out = [];
      for (let i = repo.commits.length - 1; i >= 0; i--) {
        const c = repo.commits[i];
        const refs = Object.entries(repo.branches)
          .filter(([, bid]) => bid === c.id)
          .map(([b]) => (b === repo.headBranch ? `HEAD -> ${b}` : b));
        const refText = refs.length ? ` (${refs.join(', ')})` : '';
        out.push(`${c.id}${refText} ${c.msg}`);
      }
      return out.join('\n');
    }

    if (sub === 'branch') {
      const name = rest[0];
      if (!name) {
        return Object.keys(repo.branches)
          .map((b) => `${b === repo.headBranch ? '* ' : '  '}${b}`)
          .join('\n');
      }
      if (repo.branches[name]) return `fatal: branch '${name}' already exists`;
      repo.branches[name] = getHeadId();
      return `Created branch '${name}' at ${getHeadId()}`;
    }

    if (sub === 'switch' || sub === 'checkout') {
      const createFlag = rest[0] === '-c' || rest[0] === '-b';
      const target = createFlag ? rest[1] : rest[0];
      if (!target) return `usage: git ${sub} ${createFlag ? '-c ' : ''}<branch>`;
      if (createFlag) {
        if (repo.branches[target]) return `fatal: branch '${target}' already exists`;
        repo.branches[target] = getHeadId();
        repo.headBranch = target;
        repo.headDetached = null;
        recordReflog(`checkout: moving to ${target}`);
        return `Switched to a new branch '${target}'`;
      }
      if (!repo.branches[target]) return `error: pathspec '${target}' did not match any branch`;
      repo.headBranch = target;
      repo.headDetached = null;
      recordReflog(`checkout: moving to ${target}`);
      return `Switched to branch '${target}'`;
    }

    if (sub === 'merge') {
      const src = rest[0];
      if (!src || !repo.branches[src]) return `merge: ${src || '(missing)'} - not a valid branch`;
      if (src === repo.headBranch) return 'Already up to date.';
      const targetId = repo.branches[src];
      const curId = getHeadId();
      if (curId === targetId) return 'Already up to date.';
      const id = makeHash(repo.nextNum++);
      const mergedFiles = { ...getHeadFiles(), ...(getCommit(targetId)?.files || {}) };
      repo.commits.push({
        id,
        msg: `Merge branch '${src}' into ${repo.headBranch}`,
        parents: [curId, targetId],
        branch: repo.headBranch,
        files: mergedFiles
      });
      repo.branches[repo.headBranch] = id;
      recordReflog(`merge ${src}: Merge made`);
      return `Merge made by the 'ort' strategy.\n[${repo.headBranch} ${id}] Merge branch '${src}'`;
    }

    if (sub === 'rebase') {
      const base = rest[0];
      if (!base || !repo.branches[base]) return `fatal: invalid upstream '${base || ''}'`;
      if (base === repo.headBranch) return `Current branch ${base} is up to date.`;
      const curCommit = getCommit(getHeadId());
      const baseId = repo.branches[base];
      if (curCommit && curCommit.parents.includes(baseId)) {
        return `Current branch ${repo.headBranch} is up to date.`;
      }
      const id = makeHash(repo.nextNum++);
      repo.commits.push({
        id,
        msg: `${curCommit ? curCommit.msg : 'rebased commit'} (rebased)`,
        parents: [baseId],
        branch: repo.headBranch,
        files: { ...(getCommit(baseId)?.files || {}), ...(curCommit?.files || {}) }
      });
      repo.branches[repo.headBranch] = id;
      recordReflog(`rebase (finish): onto ${base}`);
      return `Successfully rebased and updated refs/heads/${repo.headBranch}.`;
    }

    if (sub === 'reset') {
      const mode = ['--soft', '--mixed', '--hard'].includes(rest[0]) ? rest[0] : '--mixed';
      const cur = getCommit(getHeadId());
      if (!cur || !cur.parents.length) return 'Cannot reset past initial commit in sandbox.';
      const prevId = cur.parents[0];
      const prevFiles = getCommit(prevId)?.files || {};
      if (mode === '--soft') {
        repo.staging = { ...cur.files };
      } else if (mode === '--mixed') {
        repo.staging = {};
      } else {
        repo.staging = {};
        repo.working = { ...prevFiles };
      }
      if (repo.headBranch) repo.branches[repo.headBranch] = prevId;
      else repo.headDetached = prevId;
      recordReflog(`reset: moving to HEAD~1 (${mode})`);
      return `HEAD is now at ${prevId} (${mode} reset)`;
    }

    if (sub === 'revert') {
      const cur = getCommit(getHeadId());
      if (!cur || !cur.parents.length) return 'Nothing to revert at initial commit.';
      const id = makeHash(repo.nextNum++);
      repo.commits.push({
        id,
        msg: `Revert "${cur.msg}"`,
        parents: [cur.id],
        branch: repo.headBranch || 'HEAD',
        files: { ...(getCommit(cur.parents[0])?.files || {}) }
      });
      if (repo.headBranch) repo.branches[repo.headBranch] = id;
      else repo.headDetached = id;
      recordReflog(`revert: ${cur.msg}`);
      return `[${repo.headBranch || 'detached'} ${id}] Revert "${cur.msg}"`;
    }

    if (sub === 'stash') {
      if (rest[0] === 'list') {
        if (!repo.stashes.length) return '(no stashes saved)';
        return repo.stashes.map((s, i) => `stash@{${i}}: ${s.label}`).join('\n');
      }
      if (rest[0] === 'pop') {
        if (!repo.stashes.length) return 'No stash entries found.';
        const s = repo.stashes.shift();
        repo.working = { ...s.working };
        return `Restored ${s.label} and dropped stash@{0}`;
      }
      repo.stashes.unshift({ label: `WIP on ${repo.headBranch || 'detached'}`, working: { ...repo.working } });
      repo.working = { ...getHeadFiles() };
      repo.staging = {};
      return `Saved working directory state: stash@{0}`;
    }

    if (sub === 'reflog') {
      return repo.reflog.slice(0, 8).map((entry, idx) => `${entry.id} HEAD@{${idx}}: ${entry.action}`).join('\n');
    }

    return `Sandbox supports core Git commands — try "help" for the full list.`;
  }

  function renderSandboxSvg() {
    const commits = repo.commits.slice(-6);
    const width = Math.max(300, commits.length * 76 + 40);
    const xMap = {};
    const laneMap = {};

    commits.forEach((c, i) => {
      xMap[c.id] = 36 + i * 72;
      laneMap[c.id] = c.branch === 'main' ? 40 : 84;
    });

    const edges = [];
    commits.forEach((c) => {
      c.parents.forEach((pid) => {
        if (xMap[pid] === undefined) return;
        const x1 = xMap[pid], y1 = laneMap[pid];
        const x2 = xMap[c.id], y2 = laneMap[c.id];
        if (y1 === y2) {
          edges.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="edge" />`);
        } else {
          edges.push(`<path d="M${x1} ${y1} C${x1 + 26} ${y1} ${x2 - 26} ${y2} ${x2} ${y2}" class="edge-feat" fill="none" />`);
        }
      });
    });

    const nodes = commits.map((c) => {
      const x = xMap[c.id], y = laneMap[c.id];
      const refs = Object.entries(repo.branches)
        .filter(([, id]) => id === c.id)
        .map(([b]) => b);
      const isHead = getHeadId() === c.id;
      const cls = isHead ? 'node-accent' : c.branch === 'main' ? 'node-main' : 'node-feat';
      const labelY = y === 40 ? 18 : 112;
      return `
        <circle cx="${x}" cy="${y}" r="${isHead ? 12 : 10}" class="${cls}" />
        <text x="${x}" y="${y + 4}" class="nt">${esc(c.id.slice(0, 3))}</text>
        ${refs.length ? `<text x="${x}" y="${labelY}" text-anchor="middle" class="${isHead ? 'lbl-accent' : 'lbl-main'}">${esc(refs.join('/'))}</text>` : ''}
      `;
    }).join('');

    return `<svg viewBox="0 0 ${width} 126" class="commit-svg sandbox-svg" role="img" aria-label="Live sandbox commit graph">${edges.join('')}${nodes}</svg>`;
  }

  function renderSandboxPanel(el) {
    if (!repo) {
      repo = createFreshRepo();
      termHistory = [{ cmd: 'git status', out: runSandboxCommand('git status') }];
    }

    const headFiles = getHeadFiles();
    const stagedCount = Object.keys(repo.staging).length;
    const untrackedCount = Object.keys(repo.working).filter((f) => headFiles[f] === undefined && repo.staging[f] === undefined).length;
    const presets = ['git status', 'git add app.js', 'git commit -m "Add app"', 'git switch -c feat', 'touch modal.js', 'git log --oneline', 'git merge feat', 'git reflog'];

    el.innerHTML = `
      <div class="lab-card">
        <div class="lab-card-head">
          <div>
            <h3>Interactive Git Sandbox</h3>
            <p>Practice real commands safely in memory and watch the commit graph update live.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="sandbox-reset-btn">Reset Repo</button>
        </div>

        <div class="sandbox-metrics">
          <span class="sb-pill">Branch: <strong>${esc(repo.headBranch || 'detached')}</strong></span>
          <span class="sb-pill">Commits: <strong>${repo.commits.length}</strong></span>
          <span class="sb-pill">Staged: <strong>${stagedCount}</strong></span>
          <span class="sb-pill">Untracked: <strong>${untrackedCount}</strong></span>
          <span class="sb-pill">Stashes: <strong>${repo.stashes.length}</strong></span>
        </div>

        <div class="sandbox-graph-wrap">${renderSandboxSvg()}</div>

        <div class="sandbox-presets">
          ${presets.map((p) => `<button type="button" class="preset-chip" data-sb-cmd="${esc(p)}">${esc(p)}</button>`).join('')}
        </div>

        <div class="sandbox-terminal" id="sandbox-terminal">
          ${termHistory.map((h) => `
            <div class="term-entry">
              <div class="term-cmd"><span class="prompt-char">$</span>${esc(h.cmd)}</div>
              ${h.out ? `<pre class="term-out">${esc(h.out)}</pre>` : ''}
            </div>
          `).join('')}
        </div>

        <form id="sandbox-form" class="sandbox-input-row">
          <span class="prompt-char">$</span>
          <input type="text" id="sandbox-input" placeholder='Type a command (e.g. git add . or help)...' autocomplete="off" spellcheck="false" />
          <button type="submit" class="btn btn-primary btn-sm">Run</button>
        </form>
      </div>
    `;

    const term = document.getElementById('sandbox-terminal');
    term.scrollTop = term.scrollHeight;

    document.getElementById('sandbox-reset-btn').addEventListener('click', () => {
      repo = createFreshRepo();
      termHistory = [{ cmd: 'git status', out: runSandboxCommand('git status') }];
      renderSandboxPanel(el);
    });

    el.querySelectorAll('[data-sb-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.sbCmd;
        const out = runSandboxCommand(c);
        if (out !== null) termHistory.push({ cmd: c, out });
        renderSandboxPanel(el);
      });
    });

    const form = document.getElementById('sandbox-form');
    const input = document.getElementById('sandbox-input');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      const out = runSandboxCommand(val);
      if (out !== null) termHistory.push({ cmd: val, out });
      termCmdIndex = -1;
      renderSandboxPanel(el);
      const fresh = document.getElementById('sandbox-input');
      if (fresh) fresh.focus();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && termHistory.length) {
        e.preventDefault();
        termCmdIndex = Math.min(termCmdIndex + 1, termHistory.length - 1);
        input.value = termHistory[termHistory.length - 1 - termCmdIndex].cmd;
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        termCmdIndex = Math.max(termCmdIndex - 1, -1);
        input.value = termCmdIndex >= 0 ? termHistory[termHistory.length - 1 - termCmdIndex].cmd : '';
      }
    });
  }

  // =========================================================
  // 2. Interactive Undo Wizard
  // =========================================================
  let undoNodeKey = 'start';
  let undoTrail = [];
  let undoResult = null;

  function renderUndoPanel(el) {
    const tree = window.GIT_UNDO_TREE || {};
    const node = tree[undoNodeKey] || tree.start;
    const result = undoResult || (node && node.result) || null;

    if (result) {
      el.innerHTML = `
        <div class="lab-card">
          <div class="lab-card-head">
            <div>
              <span class="badge badge-beginner">Recommended Fix</span>
              <h3 style="margin-top:8px;">${esc(result.title)}</h3>
              <p>${formatInline(result.note)}</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="undo-restart">Start Over</button>
          </div>
          <div class="example-card" style="margin-bottom:14px;">
            <div class="example-header">
              <span>Run this command</span>
              <button type="button" class="copy-btn-pill" data-action="copy" data-copy="${esc(result.cmd)}">Copy</button>
            </div>
            <pre class="example-code-block">${esc(result.cmd)}</pre>
          </div>
          <div class="hero-cta-row" style="margin-top:0;">
            ${result.link ? `<button type="button" class="btn btn-primary btn-sm" data-open-cmd="${esc(result.link)}">Open Full Guide</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" id="undo-back">← Back</button>
          </div>
        </div>
      `;
    } else {
      el.innerHTML = `
        <div class="lab-card">
          <div class="lab-card-head">
            <div>
              <span class="badge badge-caution">Emergency Undo Wizard</span>
              <h3 style="margin-top:8px;">${esc(node.question)}</h3>
              <p>Answer 1–2 quick questions to get the safest recovery command.</p>
            </div>
            ${undoTrail.length ? '<button type="button" class="btn btn-secondary btn-sm" id="undo-back">← Back</button>' : ''}
          </div>
          <div class="wizard-choices">
            ${(node.choices || []).map((ch, idx) => `
              <button type="button" class="wizard-choice-btn" data-wiz-idx="${idx}">
                <span>${esc(ch.label)}</span>
                <span aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      el.querySelectorAll('[data-wiz-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = node.choices[Number(btn.dataset.wizIdx)];
          undoTrail.push(undoNodeKey);
          if (ch.result) {
            undoResult = ch.result;
          } else {
            undoResult = null;
            undoNodeKey = ch.next;
          }
          renderUndoPanel(el);
        });
      });
    }

    const back = document.getElementById('undo-back');
    if (back) back.addEventListener('click', () => {
      if (undoResult) {
        undoResult = null;
      } else {
        undoNodeKey = undoTrail.pop() || 'start';
      }
      renderUndoPanel(el);
    });
    const restart = document.getElementById('undo-restart');
    if (restart) restart.addEventListener('click', () => { undoNodeKey = 'start'; undoTrail = []; undoResult = null; renderUndoPanel(el); });
  }

  // =========================================================
  // 3. Side-by-Side Comparisons
  // =========================================================
  function renderComparePanel(el) {
    const items = window.GIT_COMPARISONS || [];
    el.innerHTML = items.map((cmp) => `
      <div class="lab-card" style="margin-bottom:16px;">
        <div class="lab-card-head">
          <div>
            <h3>${esc(cmp.title)}</h3>
            <p>${esc(cmp.subtitle)}</p>
          </div>
        </div>
        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Aspect</th>
                ${cmp.cols.map((col, i) => `<th><button type="button" class="wf-link" data-open-cmd="${esc(cmp.links[i])}">${esc(col)}</button></th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${cmp.rows.map((row) => `
                <tr>
                  <td class="compare-label">${esc(row.label)}</td>
                  ${row.values.map((v) => `<td>${esc(v)}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `).join('');
  }

  // =========================================================
  // 4. Interactive Merge Conflict Trainer
  // =========================================================
  let conflictIdx = 0;

  function renderConflictPanel(el) {
    const list = window.GIT_CONFLICTS || [];
    const cf = list[conflictIdx % list.length];
    const conflictText = `${cf.contextBefore}\n<<<<<<< ${cf.oursLabel}\n${cf.ours}\n=======\n${cf.theirs}\n>>>>>>> ${cf.theirsLabel}\n${cf.contextAfter}`;

    el.innerHTML = `
      <div class="lab-card">
        <div class="lab-card-head">
          <div>
            <span class="badge badge-advanced">Scenario ${conflictIdx + 1} of ${list.length}</span>
            <h3 style="margin-top:8px;">${esc(cf.title)}</h3>
            <p>File: <code>${esc(cf.file)}</code> — ${formatInline(cf.hint)}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="cf-next">Next Scenario →</button>
        </div>

        <div class="cf-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="cf-ours">Accept Ours</button>
          <button type="button" class="btn btn-secondary btn-sm" id="cf-theirs">Accept Theirs</button>
          <button type="button" class="btn btn-secondary btn-sm" id="cf-both">Keep Both</button>
          <button type="button" class="btn btn-secondary btn-sm" id="cf-reset">Reset</button>
        </div>

        <label class="sr-only" for="cf-editor">Resolve conflict</label>
        <textarea id="cf-editor" class="cf-editor" rows="8" spellcheck="false">${esc(conflictText)}</textarea>

        <div class="cf-footer">
          <button type="button" class="btn btn-primary btn-sm" id="cf-verify">git add ${esc(cf.file)} && git commit</button>
          <span id="cf-status" class="cf-status"></span>
        </div>
      </div>
    `;

    const editor = document.getElementById('cf-editor');
    const status = document.getElementById('cf-status');

    document.getElementById('cf-ours').addEventListener('click', () => {
      editor.value = `${cf.contextBefore}\n${cf.ours}\n${cf.contextAfter}`;
      status.textContent = '';
    });
    document.getElementById('cf-theirs').addEventListener('click', () => {
      editor.value = `${cf.contextBefore}\n${cf.theirs}\n${cf.contextAfter}`;
      status.textContent = '';
    });
    document.getElementById('cf-both').addEventListener('click', () => {
      editor.value = `${cf.contextBefore}\n${cf.ours}\n${cf.theirs}\n${cf.contextAfter}`;
      status.textContent = '';
    });
    document.getElementById('cf-reset').addEventListener('click', () => {
      editor.value = conflictText;
      status.textContent = '';
    });
    document.getElementById('cf-next').addEventListener('click', () => {
      conflictIdx = (conflictIdx + 1) % list.length;
      renderConflictPanel(el);
    });
    document.getElementById('cf-verify').addEventListener('click', () => {
      const val = editor.value;
      if (/<<<<<<<|=======|>>>>>>>/.test(val)) {
        status.className = 'cf-status is-err';
        status.textContent = 'Still contains conflict markers (<<<<<<<, =======, >>>>>>>). Remove them first!';
      } else if (!val.trim()) {
        status.className = 'cf-status is-err';
        status.textContent = 'File is empty — choose or type a resolution.';
      } else {
        status.className = 'cf-status is-ok';
        status.innerHTML = `Conflict resolved & committed! ${formatInline(cf.expectedNote)}`;
        if (appApi) appApi.showToast('Merge conflict resolved!');
      }
    });
  }

  // =========================================================
  // 5. Companion Tools (.gitignore Tester, Conventional Commits, SSH, Hooks, Aliases)
  // =========================================================
  function matchGitignorePattern(pattern, filePath) {
    const p = pattern.trim();
    if (!p || p.startsWith('#') || p.startsWith('!')) return false;
    const anchored = p.startsWith('/');
    const isDirOnly = p.endsWith('/');
    let clean = p.replace(/^\/+/, '').replace(/\/+$/, '');
    if (!clean) return false;
    const escaped = clean
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*\*/g, '.*')
      .replace(/(?<!\.)\*/g, '[^/]*');
    const prefix = anchored ? '^' : '(^|/)';
    const suffix = isDirOnly ? '/' : '(/|$)';
    try {
      return new RegExp(`${prefix}${escaped}${suffix}`).test(filePath);
    } catch {
      return false;
    }
  }

  function renderToolsPanel(el) {
    const comp = window.GIT_COMPANION || {};
    el.innerHTML = `
      <div class="tools-grid">
        <!-- .gitignore Pattern Tester -->
        <div class="lab-card">
          <h3>.gitignore Pattern Tester</h3>
          <p>Test whether a file path is ignored by your rules.</p>
          <label class="tool-label" for="gi-pattern">Rule pattern</label>
          <input id="gi-pattern" class="search-input" value="node_modules/" />
          <div class="sandbox-presets" style="margin:8px 0;">
            ${(comp.gitignorePresets || []).map((p) => `<button type="button" class="preset-chip" data-gi-preset="${esc(p)}">${esc(p)}</button>`).join('')}
          </div>
          <label class="tool-label" for="gi-path">Test file path</label>
          <input id="gi-path" class="search-input" value="apps/web/node_modules/react/index.js" />
          <div id="gi-result" class="tool-result"></div>
        </div>

        <!-- Conventional Commits Builder -->
        <div class="lab-card">
          <h3>Conventional Commits Builder</h3>
          <p>Craft clean, semantic commit messages that power auto-changelogs.</p>
          <div class="cc-row">
            <select id="cc-type" class="filter-select" style="max-width:none;">
              ${(comp.commitTypes || []).map((t) => `<option value="${esc(t.type)}">${esc(t.type)} — ${esc(t.desc)}</option>`).join('')}
            </select>
            <input id="cc-scope" class="search-input" placeholder="scope (e.g. auth)" />
          </div>
          <input id="cc-msg" class="search-input" placeholder="short description (e.g. add dark mode toggle)" value="add dark mode toggle" style="margin-top:8px;" />
          <label class="tool-check"><input type="checkbox" id="cc-breaking" /> Breaking change (adds <code>!</code>)</label>
          <div class="wf-code" style="margin-top:10px;">
            <code id="cc-output"></code>
            <button type="button" class="copy-mini-btn" id="cc-copy" title="Copy command">Copy</button>
          </div>
        </div>

        <!-- SSH Key Setup Guide -->
        <div class="lab-card">
          <h3>SSH Key Setup (GitHub / GitLab)</h3>
          <p>Stop typing passwords on every push by using an Ed25519 SSH key.</p>
          <div class="os-tabs">
            <button type="button" class="os-tab active" data-ssh-os="unix">macOS / Linux</button>
            <button type="button" class="os-tab" data-ssh-os="win">Windows PowerShell</button>
          </div>
          <div class="example-card" style="margin-top:8px;">
            <div class="example-header">
              <span id="ssh-label">macOS / Linux</span>
              <button type="button" class="copy-btn-pill" id="ssh-copy">Copy</button>
            </div>
            <pre class="example-code-block" id="ssh-code">${esc(comp.sshGuide.unix)}</pre>
          </div>
        </div>

        <!-- Git Hook Starter -->
        <div class="lab-card">
          <h3>Pre-commit Secret Guard Hook</h3>
          <p>Block accidental <code>.env</code> commits automatically before they happen.</p>
          <div class="example-card" style="margin-top:10px;">
            <div class="example-header">
              <span>.git/hooks/pre-commit</span>
              <button type="button" class="copy-btn-pill" data-action="copy" data-copy="${esc(comp.hookSnippet)}">Copy</button>
            </div>
            <pre class="example-code-block">${esc(comp.hookSnippet)}</pre>
          </div>
        </div>

        <!-- Git Aliases Pack -->
        <div class="lab-card" style="grid-column: 1 / -1;">
          <div class="lab-card-head">
            <div>
              <h3>Starter Git Aliases Pack</h3>
              <p>Six time-saving shortcuts you can paste once into your terminal.</p>
            </div>
            <button type="button" class="copy-btn-pill" data-action="copy" data-copy="${esc(comp.aliasesPack)}">Copy All</button>
          </div>
          <pre class="example-code-block" style="border-radius:10px;">${esc(comp.aliasesPack)}</pre>
        </div>
      </div>
    `;

    // .gitignore live matcher
    const giPat = document.getElementById('gi-pattern');
    const giPath = document.getElementById('gi-path');
    const giRes = document.getElementById('gi-result');
    function updateGi() {
      const matched = matchGitignorePattern(giPat.value, giPath.value);
      giRes.className = `tool-result ${matched ? 'is-ignored' : 'is-tracked'}`;
      giRes.textContent = matched
        ? `IGNORED — "${giPath.value}" matches "${giPat.value}"`
        : `TRACKED — "${giPath.value}" is NOT matched by "${giPat.value}"`;
    }
    giPat.addEventListener('input', updateGi);
    giPath.addEventListener('input', updateGi);
    el.querySelectorAll('[data-gi-preset]').forEach((b) => {
      b.addEventListener('click', () => { giPat.value = b.dataset.giPreset; updateGi(); });
    });
    updateGi();

    // Conventional commits builder
    const ccType = document.getElementById('cc-type');
    const ccScope = document.getElementById('cc-scope');
    const ccMsg = document.getElementById('cc-msg');
    const ccBreak = document.getElementById('cc-breaking');
    const ccOut = document.getElementById('cc-output');
    function updateCc() {
      const scope = ccScope.value.trim() ? `(${ccScope.value.trim()})` : '';
      const bang = ccBreak.checked ? '!' : '';
      const msg = ccMsg.value.trim() || 'describe your change';
      ccOut.textContent = `git commit -m "${ccType.value}${scope}${bang}: ${msg}"`;
    }
    [ccType, ccScope, ccMsg, ccBreak].forEach((node) => node.addEventListener('input', updateCc));
    document.getElementById('cc-copy').addEventListener('click', () => {
      if (appApi) appApi.copyText(ccOut.textContent, 'Commit command copied!');
    });
    updateCc();

    // SSH OS tabs
    const sshCode = document.getElementById('ssh-code');
    const sshLabel = document.getElementById('ssh-label');
    let currentSsh = comp.sshGuide.unix;
    el.querySelectorAll('[data-ssh-os]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const os = tab.dataset.sshOs;
        el.querySelectorAll('[data-ssh-os]').forEach((t) => t.classList.toggle('active', t === tab));
        currentSsh = os === 'win' ? comp.sshGuide.win : comp.sshGuide.unix;
        sshLabel.textContent = os === 'win' ? 'Windows PowerShell' : 'macOS / Linux';
        sshCode.textContent = currentSsh;
      });
    });
    document.getElementById('ssh-copy').addEventListener('click', () => {
      if (appApi) appApi.copyText(currentSsh, 'SSH setup commands copied!');
    });
  }

  // =========================================================
  // Public Lab Renderer
  // =========================================================
  function renderActiveLab() {
    const panel = document.getElementById('lab-panel');
    if (!panel) return;
    document.querySelectorAll('.lab-subtab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.labTab === activeLabTab);
    });
    if (activeLabTab === 'sandbox') renderSandboxPanel(panel);
    else if (activeLabTab === 'undo') renderUndoPanel(panel);
    else if (activeLabTab === 'compare') renderComparePanel(panel);
    else if (activeLabTab === 'conflicts') renderConflictPanel(panel);
    else if (activeLabTab === 'tools') renderToolsPanel(panel);
  }

  window.GitLab = {
    init(api) {
      appApi = api;
      document.querySelectorAll('.lab-subtab').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeLabTab = btn.dataset.labTab;
          renderActiveLab();
        });
      });
      renderActiveLab();
    },
    openTab(tabName) {
      if (['sandbox', 'undo', 'compare', 'conflicts', 'tools'].includes(tabName)) {
        activeLabTab = tabName;
        renderActiveLab();
      }
    }
  };
})();
