/* =========================================================
   Git For All — Diagrams, Builders, Comparisons, Undo Wizard,
   Conflict Trainer, OS Notes, and Companion Guides
   ========================================================= */

window.GIT_RECOMMENDED_ORDER = {
  beginner: [
    'git-config', 'git-init', 'git-status', 'git-add', 'git-commit',
    'git-diff', 'git-log', 'git-branch', 'git-switch', 'git-merge',
    'git-clone', 'git-remote', 'git-push', 'git-pull', 'git-fetch', 'git-checkout'
  ],
  intermediate: [
    'git-restore', 'git-reset', 'git-revert', 'git-stash', 'git-tag',
    'git-show', 'git-rm', 'git-mv', 'git-clean', 'git-rebase',
    'git-cherry-pick', 'git-blame', 'git-grep', 'git-shortlog', 'git-describe', 'git-archive'
  ],
  advanced: [
    'git-rebase-i', 'git-reflog', 'git-bisect', 'git-worktree', 'git-range-diff',
    'git-rerere', 'git-submodule', 'git-sparse-checkout', 'git-filter-repo',
    'git-fsck', 'git-gc', 'git-notes', 'git-bundle', 'git-cat-file', 'git-rev-parse'
  ]
};

window.GIT_COMPARISONS = [
  {
    id: 'merge-vs-rebase',
    title: 'git merge vs git rebase',
    subtitle: 'Two ways to integrate changes from another branch',
    cols: ['git merge', 'git rebase'],
    links: ['git-merge', 'git-rebase'],
    rows: [
      { label: 'Commit history', values: ['Preserves branch & merge commit', 'Creates straight, linear history'] },
      { label: 'Commit SHAs', values: ['Unchanged (safe on shared branches)', 'Rewritten (new SHAs created)'] },
      { label: 'Best used when', values: ['Integrating PRs into main/shared branches', 'Updating your own local feature branch'] },
      { label: 'Conflict style', values: ['Resolve once in the merge commit', 'May resolve per replayed commit'] },
      { label: 'Golden rule', values: ['Always safe on main', 'Never rebase shared commits'] }
    ]
  },
  {
    id: 'reset-revert-restore',
    title: 'git reset vs git revert vs git restore',
    subtitle: 'The three undo commands — know which one to reach for',
    cols: ['git restore', 'git reset', 'git revert'],
    links: ['git-restore', 'git-reset', 'git-revert'],
    rows: [
      { label: 'Primary job', values: ['Unstage or discard file edits', 'Move branch pointer backward', 'Add a new inverse commit'] },
      { label: 'Rewrites history?', values: ['No (files/index only)', 'Yes (moves HEAD back)', 'No (adds new commit)'] },
      { label: 'Safe on pushed main?', values: ['Yes (local only)', 'No — never force-reset main', 'Yes — recommended!'] },
      { label: 'Example', values: ['git restore --staged file', 'git reset --soft HEAD~1', 'git revert <commit>'] }
    ]
  },
  {
    id: 'fetch-vs-pull',
    title: 'git fetch vs git pull',
    subtitle: 'Inspect first vs download and integrate immediately',
    cols: ['git fetch', 'git pull'],
    links: ['git-fetch', 'git-pull'],
    rows: [
      { label: 'Under the hood', values: ['Downloads remote refs only', 'Runs git fetch + git merge/rebase'] },
      { label: 'Touches your files?', values: ['Never — 100% safe', 'Yes — updates working directory'] },
      { label: 'Can cause conflicts?', values: ['No', 'Yes, if local branch diverged'] },
      { label: 'Best habit', values: ['Run anytime to check origin/main', 'Run when ready to update your branch'] }
    ]
  },
  {
    id: 'switch-restore-vs-checkout',
    title: 'git switch / restore vs git checkout',
    subtitle: 'Modern focused commands vs the classic multi-tool',
    cols: ['git switch / restore', 'git checkout'],
    links: ['git-switch', 'git-checkout'],
    rows: [
      { label: 'Branch switching', values: ['git switch main', 'git checkout main'] },
      { label: 'Create + switch', values: ['git switch -c feat', 'git checkout -b feat'] },
      { label: 'Discard file edits', values: ['git restore file.js', 'git checkout -- file.js'] },
      { label: 'Why prefer modern?', values: ['Clear intent, prevents mistakes', 'Still works everywhere & old docs'] }
    ]
  },
  {
    id: 'stash-pop-vs-apply',
    title: 'git stash pop vs git stash apply',
    subtitle: 'Reapply saved WIP with or without deleting it from the stack',
    cols: ['git stash pop', 'git stash apply'],
    links: ['git-stash', 'git-stash'],
    rows: [
      { label: 'Restores changes?', values: ['Yes', 'Yes'] },
      { label: 'Removes from stack?', values: ['Yes (if no conflict)', 'No — keeps stash entry'] },
      { label: 'Best for', values: ['One-time resume on your branch', 'Applying same WIP to multiple branches'] }
    ]
  }
];

window.GIT_UNDO_TREE = {
  start: {
    question: 'What went wrong or what do you want to undo?',
    choices: [
      { label: 'Uncommitted file changes (not committed yet)', next: 'uncommitted' },
      { label: 'I already committed it', next: 'committed' },
      { label: 'I deleted a branch or ran reset --hard', next: 'lost' },
      { label: 'I am stuck in a merge or rebase conflict', next: 'conflict' },
      { label: 'I accidentally committed a secret / API key', next: 'secret' }
    ]
  },
  uncommitted: {
    question: 'Are the changes staged (you ran git add)?',
    choices: [
      { label: 'Yes — unstage it, keep my edits on disk', result: {
        title: 'Unstage without losing work',
        cmd: 'git restore --staged <file>',
        note: 'Safe! Your local edits remain untouched in your editor.',
        link: 'git-restore'
      }},
      { label: 'No — discard my edits to a tracked file', result: {
        title: 'Discard working-tree edits',
        cmd: 'git restore <file>',
        note: 'Warning: uncommitted edits are permanently discarded.',
        link: 'git-restore'
      }},
      { label: 'Remove brand-new untracked files/folders', result: {
        title: 'Preview first, then clean untracked files',
        cmd: 'git clean -nd\n# Then, if list looks right:\ngit clean -fd',
        note: 'Always run -nd (dry run) first — untracked deletions are permanent.',
        link: 'git-clean'
      }}
    ]
  },
  committed: {
    question: 'Have you already pushed that commit to a shared remote?',
    choices: [
      { label: 'No — it is still only on my machine', next: 'local_commit' },
      { label: 'Yes — others may have pulled it', result: {
        title: 'Safely invert the pushed commit',
        cmd: 'git revert <commit-hash>\ngit push',
        note: 'Creates a brand-new inverse commit without rewriting shared history.',
        link: 'git-revert'
      }}
    ]
  },
  local_commit: {
    question: 'What do you want to do with that local commit?',
    choices: [
      { label: 'Just fix the commit message or add a missed file', result: {
        title: 'Amend the last commit',
        cmd: 'git add <forgotten-file>\ngit commit --amend',
        note: 'Replaces your most recent unpushed commit cleanly.',
        link: 'git-commit'
      }},
      { label: 'Undo the commit but keep changes staged', result: {
        title: 'Soft reset back one commit',
        cmd: 'git reset --soft HEAD~1',
        note: 'Branch moves back; all your edits stay ready to re-commit.',
        link: 'git-reset'
      }},
      { label: 'Completely erase the last local commit', result: {
        title: 'Hard reset (destructive)',
        cmd: 'git reset --hard HEAD~1',
        note: 'Wipes commit and uncommitted tracked edits. Recoverable via git reflog if committed.',
        link: 'git-reset'
      }},
      { label: 'Squash or reorder multiple local commits', result: {
        title: 'Interactive rebase',
        cmd: 'git rebase -i HEAD~4',
        note: 'Change pick to squash, fixup, reword, or drop in your editor.',
        link: 'git-rebase-i'
      }}
    ]
  },
  lost: {
    question: 'Was the work committed at some point before it disappeared?',
    choices: [
      { label: 'Yes — I had committed it earlier', result: {
        title: 'Rescue from the local reflog',
        cmd: 'git reflog -n 20\n# Copy the lost hash, then:\ngit branch rescued <lost-hash>',
        note: 'Reflog retains local HEAD moves for ~30–90 days.',
        link: 'git-reflog'
      }},
      { label: 'It was a dropped stash', result: {
        title: 'Search dangling commits with fsck',
        cmd: 'git fsck --unreachable | grep commit\n# Inspect with git show <hash>, then:\ngit stash apply <hash>',
        note: 'Works until git gc expires unreachable objects.',
        link: 'git-fsck'
      }}
    ]
  },
  conflict: {
    question: 'Which operation triggered the conflict?',
    choices: [
      { label: 'git merge (bail out cleanly)', result: {
        title: 'Abort the merge',
        cmd: 'git merge --abort',
        note: 'Restores your branch and files to right before the merge started.',
        link: 'git-merge'
      }},
      { label: 'git rebase (bail out cleanly)', result: {
        title: 'Abort the rebase',
        cmd: 'git rebase --abort',
        note: 'Cancels the rebase and returns your branch to its exact prior state.',
        link: 'git-rebase'
      }},
      { label: 'git cherry-pick (bail out cleanly)', result: {
        title: 'Abort cherry-pick',
        cmd: 'git cherry-pick --abort',
        note: 'Reverts the conflicted cherry-pick safely.',
        link: 'git-cherry-pick'
      }}
    ]
  },
  secret: {
    result: {
      title: 'Rotate FIRST, then purge history',
      cmd: '# 1. Revoke/rotate the exposed key in your provider dashboard!\n# 2. Add file to .gitignore & commit\ngit filter-repo --path secrets.env --invert-paths',
      note: 'Deleting with git rm alone leaves the secret inside past commits.',
      link: 'git-filter-repo'
    }
  }
};

/* Inline Before/After SVG Commit Graph Diagrams */
window.GIT_DIAGRAMS = {
  'git-merge': {
    caption: 'Before vs After: Merge creates a new merge commit (M) combining both histories.',
    before: `<svg viewBox="0 0 280 96" class="commit-svg" role="img" aria-label="Before merge">
      <line x1="28" y1="30" x2="118" y2="30" class="edge"/>
      <path d="M72 30 C92 30 92 66 118 66 L190 66" class="edge-feat" fill="none"/>
      <circle cx="28" cy="30" r="10" class="node-main"/><text x="28" y="34" class="nt">A</text>
      <circle cx="72" cy="30" r="10" class="node-main"/><text x="72" y="34" class="nt">B</text>
      <circle cx="118" cy="30" r="10" class="node-main"/><text x="118" y="34" class="nt">C</text>
      <circle cx="118" cy="66" r="10" class="node-feat"/><text x="118" y="70" class="nt">D</text>
      <circle cx="190" cy="66" r="10" class="node-feat"/><text x="190" y="70" class="nt">E</text>
      <text x="134" y="34" class="lbl-main">main</text>
      <text x="206" y="70" class="lbl-feat">feature</text>
    </svg>`,
    after: `<svg viewBox="0 0 280 96" class="commit-svg" role="img" aria-label="After merge">
      <line x1="28" y1="30" x2="210" y2="30" class="edge"/>
      <path d="M72 30 C92 30 92 66 118 66 L166 66 C188 66 190 30 210 30" class="edge-feat" fill="none"/>
      <circle cx="28" cy="30" r="10" class="node-main"/><text x="28" y="34" class="nt">A</text>
      <circle cx="72" cy="30" r="10" class="node-main"/><text x="72" y="34" class="nt">B</text>
      <circle cx="118" cy="30" r="10" class="node-main"/><text x="118" y="34" class="nt">C</text>
      <circle cx="118" cy="66" r="10" class="node-feat"/><text x="118" y="70" class="nt">D</text>
      <circle cx="166" cy="66" r="10" class="node-feat"/><text x="166" y="70" class="nt">E</text>
      <circle cx="210" cy="30" r="11" class="node-accent"/><text x="210" y="34" class="nt">M</text>
      <text x="226" y="34" class="lbl-accent">main</text>
    </svg>`
  },
  'git-rebase': {
    caption: 'Before vs After: Rebase replays D and E on top of C as new commits D′ and E′.',
    before: `<svg viewBox="0 0 280 96" class="commit-svg" role="img" aria-label="Before rebase">
      <line x1="28" y1="30" x2="122" y2="30" class="edge"/>
      <path d="M74 30 C94 30 94 66 122 66 L176 66" class="edge-feat" fill="none"/>
      <circle cx="28" cy="30" r="10" class="node-main"/><text x="28" y="34" class="nt">A</text>
      <circle cx="74" cy="30" r="10" class="node-main"/><text x="74" y="34" class="nt">B</text>
      <circle cx="122" cy="30" r="10" class="node-main"/><text x="122" y="34" class="nt">C</text>
      <circle cx="122" cy="66" r="10" class="node-feat"/><text x="122" y="70" class="nt">D</text>
      <circle cx="176" cy="66" r="10" class="node-feat"/><text x="176" y="70" class="nt">E</text>
      <text x="138" y="34" class="lbl-main">main</text>
      <text x="192" y="70" class="lbl-feat">feature</text>
    </svg>`,
    after: `<svg viewBox="0 0 280 96" class="commit-svg" role="img" aria-label="After rebase">
      <line x1="28" y1="48" x2="216" y2="48" class="edge"/>
      <circle cx="28" cy="48" r="10" class="node-main"/><text x="28" y="52" class="nt">A</text>
      <circle cx="74" cy="48" r="10" class="node-main"/><text x="74" y="52" class="nt">B</text>
      <circle cx="120" cy="48" r="10" class="node-main"/><text x="120" y="52" class="nt">C</text>
      <circle cx="168" cy="48" r="10" class="node-accent"/><text x="168" y="52" class="nt">D'</text>
      <circle cx="216" cy="48" r="10" class="node-accent"/><text x="216" y="52" class="nt">E'</text>
      <text x="106" y="28" class="lbl-main">main</text>
      <text x="200" y="76" class="lbl-accent">feature</text>
    </svg>`
  },
  'git-rebase-i': {
    caption: 'Interactive rebase squashes noisy WIP commits into one clean commit.',
    before: `<svg viewBox="0 0 280 80" class="commit-svg" role="img" aria-label="Before squash">
      <line x1="28" y1="40" x2="232" y2="40" class="edge"/>
      <circle cx="28" cy="40" r="10" class="node-main"/><text x="28" y="44" class="nt">A</text>
      <circle cx="80" cy="40" r="10" class="node-feat"/><text x="80" y="44" class="nt">W1</text>
      <circle cx="132" cy="40" r="10" class="node-feat"/><text x="132" y="44" class="nt">W2</text>
      <circle cx="182" cy="40" r="10" class="node-feat"/><text x="182" y="44" class="nt">fix</text>
      <circle cx="232" cy="40" r="10" class="node-feat"/><text x="232" y="44" class="nt">ty</text>
    </svg>`,
    after: `<svg viewBox="0 0 280 80" class="commit-svg" role="img" aria-label="After squash">
      <line x1="28" y1="40" x2="112" y2="40" class="edge"/>
      <circle cx="28" cy="40" r="10" class="node-main"/><text x="28" y="44" class="nt">A</text>
      <circle cx="112" cy="40" r="13" class="node-accent"/><text x="112" y="44" class="nt">S</text>
      <text x="134" y="44" class="lbl-accent">1 clean feature commit</text>
    </svg>`
  },
  'git-reset': {
    caption: 'git reset HEAD~1 moves HEAD and branch back; --soft keeps changes staged.',
    before: `<svg viewBox="0 0 280 80" class="commit-svg" role="img" aria-label="Before reset">
      <line x1="36" y1="40" x2="176" y2="40" class="edge"/>
      <circle cx="36" cy="40" r="10" class="node-main"/><text x="36" y="44" class="nt">A</text>
      <circle cx="106" cy="40" r="10" class="node-main"/><text x="106" y="44" class="nt">B</text>
      <circle cx="176" cy="40" r="10" class="node-feat"/><text x="176" y="44" class="nt">C</text>
      <text x="156" y="22" class="lbl-feat">HEAD →</text>
    </svg>`,
    after: `<svg viewBox="0 0 280 80" class="commit-svg" role="img" aria-label="After reset">
      <line x1="36" y1="40" x2="106" y2="40" class="edge"/>
      <line x1="106" y1="40" x2="176" y2="40" class="edge-ghost"/>
      <circle cx="36" cy="40" r="10" class="node-main"/><text x="36" y="44" class="nt">A</text>
      <circle cx="106" cy="40" r="11" class="node-accent"/><text x="106" y="44" class="nt">B</text>
      <circle cx="176" cy="40" r="10" class="node-ghost"/><text x="176" y="44" class="nt-ghost">C</text>
      <text x="86" y="22" class="lbl-accent">HEAD</text>
      <text x="156" y="66" class="lbl-muted">unlinked</text>
    </svg>`
  },
  'git-revert': {
    caption: 'git revert B keeps B in history and appends a brand-new inverse commit ¬B.',
    before: `<svg viewBox="0 0 280 80" class="commit-svg" role="img" aria-label="Before revert">
      <line x1="36" y1="40" x2="160" y2="40" class="edge"/>
      <circle cx="36" cy="40" r="10" class="node-main"/><text x="36" y="44" class="nt">A</text>
      <circle cx="98" cy="40" r="10" class="node-warn"/><text x="98" y="44" class="nt">B</text>
      <circle cx="160" cy="40" r="10" class="node-main"/><text x="160" y="44" class="nt">C</text>
    </svg>`,
    after: `<svg viewBox="0 0 280 80" class="commit-svg" role="img" aria-label="After revert">
      <line x1="36" y1="40" x2="222" y2="40" class="edge"/>
      <circle cx="36" cy="40" r="10" class="node-main"/><text x="36" y="44" class="nt">A</text>
      <circle cx="98" cy="40" r="10" class="node-warn"/><text x="98" y="44" class="nt">B</text>
      <circle cx="160" cy="40" r="10" class="node-main"/><text x="160" y="44" class="nt">C</text>
      <circle cx="222" cy="40" r="11" class="node-accent"/><text x="222" y="44" class="nt">¬B</text>
      <text x="206" y="22" class="lbl-accent">HEAD</text>
    </svg>`
  },
  'git-cherry-pick': {
    caption: 'Copies commit E from feature onto main as E′ without merging D.',
    before: `<svg viewBox="0 0 280 96" class="commit-svg" role="img" aria-label="Before cherry-pick">
      <line x1="28" y1="30" x2="120" y2="30" class="edge"/>
      <path d="M74 30 C92 30 92 66 120 66 L176 66" class="edge-feat" fill="none"/>
      <circle cx="28" cy="30" r="10" class="node-main"/><text x="28" y="34" class="nt">A</text>
      <circle cx="74" cy="30" r="10" class="node-main"/><text x="74" y="34" class="nt">B</text>
      <circle cx="120" cy="30" r="10" class="node-main"/><text x="120" y="34" class="nt">C</text>
      <circle cx="120" cy="66" r="10" class="node-feat"/><text x="120" y="70" class="nt">D</text>
      <circle cx="176" cy="66" r="10" class="node-warn"/><text x="176" y="70" class="nt">E</text>
      <text x="136" y="34" class="lbl-main">main</text>
    </svg>`,
    after: `<svg viewBox="0 0 280 96" class="commit-svg" role="img" aria-label="After cherry-pick">
      <line x1="28" y1="30" x2="176" y2="30" class="edge"/>
      <path d="M74 30 C92 30 92 66 120 66 L176 66" class="edge-feat" fill="none"/>
      <circle cx="28" cy="30" r="10" class="node-main"/><text x="28" y="34" class="nt">A</text>
      <circle cx="74" cy="30" r="10" class="node-main"/><text x="74" y="34" class="nt">B</text>
      <circle cx="120" cy="30" r="10" class="node-main"/><text x="120" y="34" class="nt">C</text>
      <circle cx="176" cy="30" r="11" class="node-accent"/><text x="176" y="34" class="nt">E'</text>
      <circle cx="120" cy="66" r="10" class="node-feat"/><text x="120" y="70" class="nt">D</text>
      <circle cx="176" cy="66" r="10" class="node-warn"/><text x="176" y="70" class="nt">E</text>
      <text x="194" y="34" class="lbl-accent">main</text>
    </svg>`
  }
};

/* Toggleable Command Flag Builders */
window.GIT_BUILDERS = {
  'git-log': {
    base: 'git log',
    flags: [
      { flag: '--oneline', label: 'Compact 1-line format', on: true },
      { flag: '--graph', label: 'ASCII branch graph', on: true },
      { flag: '--decorate', label: 'Show branch/tag labels', on: true },
      { flag: '--all', label: 'Include all branches', on: false },
      { flag: '--stat', label: 'Changed file stats', on: false },
      { flag: '-n 10', label: 'Limit to last 10 commits', on: true }
    ]
  },
  'git-clone': {
    base: 'git clone',
    input: { placeholder: 'https://github.com/user/repo.git', defaultVal: 'https://github.com/user/repo.git' },
    flags: [
      { flag: '--depth 1', label: 'Shallow clone (latest commit only)', on: false },
      { flag: '--single-branch', label: 'Fetch default branch only', on: false },
      { flag: '--recurse-submodules', label: 'Also clone submodules', on: false },
      { flag: '-b main', label: 'Target branch main', on: false }
    ]
  },
  'git-reset': {
    base: 'git reset',
    trailing: 'HEAD~1',
    flags: [
      { flag: '--soft', label: 'Keep edits staged (safest)', on: true, group: 'mode' },
      { flag: '--mixed', label: 'Keep edits unstaged (default)', on: false, group: 'mode' },
      { flag: '--hard', label: 'Discard edits (destructive!)', on: false, group: 'mode' }
    ]
  },
  'git-stash': {
    base: 'git stash push',
    flags: [
      { flag: '-u', label: 'Include untracked files', on: true },
      { flag: '-p', label: 'Interactive hunk selection', on: false },
      { flag: '-m "WIP: work in progress"', label: 'Add descriptive label', on: true }
    ]
  },
  'git-clean': {
    base: 'git clean',
    flags: [
      { flag: '-n', label: 'Dry run preview (recommended!)', on: true, group: 'run' },
      { flag: '-f', label: 'Force delete (permanent!)', on: false, group: 'run' },
      { flag: '-d', label: 'Include untracked folders', on: true },
      { flag: '-x', label: 'Also wipe .gitignored files', on: false }
    ]
  },
  'git-diff': {
    base: 'git diff',
    flags: [
      { flag: '--staged', label: 'Compare staged vs HEAD', on: true },
      { flag: '--stat', label: 'Summary counts only', on: false },
      { flag: '--word-diff', label: 'Inline word highlights', on: false },
      { flag: '-w', label: 'Ignore whitespace changes', on: false }
    ]
  },
  'git-filter-repo': {
    base: 'git filter-repo',
    flags: [
      { flag: '--path secrets.env', label: 'Target secrets.env', on: true },
      { flag: '--invert-paths', label: 'Delete matching paths', on: true },
      { flag: '--strip-blobs-bigger-than 20M', label: 'Strip blobs > 20 MB', on: false }
    ]
  }
};

/* OS & Shell Specific Notes */
window.GIT_OS_NOTES = {
  'git-config': {
    unix: 'Set `core.autocrlf input` on macOS/Linux so commits always use LF line endings.',
    win: 'Set `core.autocrlf true` on Windows so local files use CRLF while repo commits stay LF.'
  },
  'git-commit': {
    unix: 'Single or double quotes both work: `git commit -m "Add login"` (watch out for `$VAR` inside double quotes).',
    win: 'In Windows CMD, always use **double quotes** (`"..."`) — single quotes are treated literally!'
  },
  'git-mv': {
    unix: 'macOS APFS is usually case-insensitive — use `git mv foo.js Foo.js` instead of plain `mv`.',
    win: 'NTFS is case-insensitive — `git mv` ensures Git tracks capitalization renames cleanly.'
  },
  'git-clone': {
    unix: 'Keep SSH keys in `~/.ssh/id_ed25519` with `chmod 600` permissions.',
    win: 'If a clone fails with "Filename too long", run `git config --global core.longpaths true`.'
  },
  'git-filter-repo': {
    unix: 'Install easily with `brew install git-filter-repo` or `pip3 install git-filter-repo`.',
    win: 'Install with `pip install git-filter-repo` (make sure Python Scripts folder is on your PATH).'
  }
};

/* Interactive Merge Conflict Trainer */
window.GIT_CONFLICTS = [
  {
    id: 'cf-greeting',
    title: 'Conflicting Button Text',
    file: 'src/hero.js',
    contextBefore: 'export function getCtaLabel() {',
    oursLabel: 'HEAD (main)',
    ours: '  return "Start Learning Free";',
    theirsLabel: 'feature/copy-update',
    theirs: '  return "Explore Git Commands";',
    contextAfter: '}',
    hint: 'Pick the label you want to ship (or edit manually), then click Stage & Commit.',
    expectedNote: 'Conflicts are resolved once `<<<<<<<`, `=======`, and `>>>>>>>` markers are completely removed!'
  },
  {
    id: 'cf-imports',
    title: 'Two Features Added Different Imports',
    file: 'src/app.js',
    contextBefore: 'import { renderCards } from "./cards.js";',
    oursLabel: 'HEAD (main)',
    ours: 'import { initTheme } from "./theme.js";',
    theirsLabel: 'feature/search',
    theirs: 'import { initSearch } from "./search.js";',
    contextAfter: '\ninitApp();',
    hint: 'Here BOTH changes are needed! Choose "Keep Both" so neither feature breaks.',
    bestChoice: 'both',
    expectedNote: 'Real-world conflict pro tip: independent imports and config additions almost always need **Keep Both**.'
  },
  {
    id: 'cf-timeout',
    title: 'API Timeout Constant Changed',
    file: 'src/config.js',
    contextBefore: 'export const API_URL = "https://api.example.com";',
    oursLabel: 'HEAD (main)',
    ours: 'export const TIMEOUT_MS = 5000;',
    theirsLabel: 'fix/slow-networks',
    theirs: 'export const TIMEOUT_MS = 12000;',
    contextAfter: 'export const RETRIES = 2;',
    hint: 'The branch `fix/slow-networks` intentionally raised the timeout — pick Incoming or type a custom value like `10000`.',
    expectedNote: 'Use `git log -p` or `git blame` when you’re unsure *why* a branch changed a config value.'
  }
];

/* Companion Tools & Guides */
window.GIT_COMPANION = {
  gitignorePresets: [
    'node_modules/',
    '.env',
    '.env.*',
    '*.log',
    'dist/',
    '.DS_Store',
    'coverage/'
  ],
  commitTypes: [
    { type: 'feat', desc: 'A new feature' },
    { type: 'fix', desc: 'A bug fix' },
    { type: 'docs', desc: 'Documentation only' },
    { type: 'style', desc: 'Formatting, no logic change' },
    { type: 'refactor', desc: 'Code change without feature/fix' },
    { type: 'test', desc: 'Adding or updating tests' },
    { type: 'chore', desc: 'Build, tooling, or deps' }
  ],
  sshGuide: {
    unix: 'ssh-keygen -t ed25519 -C "you@example.com"\neval "$(ssh-agent -s)"\nssh-add ~/.ssh/id_ed25519\ncat ~/.ssh/id_ed25519.pub',
    win: 'ssh-keygen -t ed25519 -C "you@example.com"\nStart-Service ssh-agent\nssh-add $env:USERPROFILE\\.ssh\\id_ed25519\nGet-Content $env:USERPROFILE\\.ssh\\id_ed25519.pub | Set-Clipboard'
  },
  hookSnippet: `#!/bin/sh
# Save as .git/hooks/pre-commit and run: chmod +x .git/hooks/pre-commit
if git diff --cached --name-only | grep -qE '^\\.env'; then
  echo "ERROR: Refusing to commit a .env secret file!"
  exit 1
fi`,
  aliasesPack: `git config --global alias.st "status -sb"
git config --global alias.lg "log --oneline --graph --decorate --all"
git config --global alias.co "switch"
git config --global alias.unstage "restore --staged --"
git config --global alias.last "log -1 HEAD --stat"
git config --global alias.amend "commit --amend --no-edit"`
};
