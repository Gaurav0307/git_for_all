window.GIT_WORKFLOWS = [
  {
    id: 'wf-first-repo',
    title: 'First-Time Project Setup & Push',
    level: 'beginner',
    desc: 'Go from a local folder to your very first commit safely backed up on GitHub/GitLab.',
    steps: [
      { label: 'Configure your name, email & default branch', cmd: 'git config --global user.name "Your Name"\ngit config --global user.email "you@example.com"\ngit config --global init.defaultBranch main', link: 'git-config' },
      { label: 'Initialize the repository', cmd: 'git init -b main', link: 'git-init' },
      { label: 'Stage files and inspect status', cmd: 'git add .\ngit status', link: 'git-add' },
      { label: 'Create your first commit', cmd: 'git commit -m "Initial commit"', link: 'git-commit' },
      { label: 'Link remote and push', cmd: 'git remote add origin https://github.com/you/repo.git\ngit push -u origin main', link: 'git-push' }
    ]
  },
  {
    id: 'wf-feature-branch',
    title: 'Daily Feature Branch Workflow',
    level: 'beginner',
    desc: 'Keep main clean by building every feature or fix on its own short-lived branch.',
    steps: [
      { label: 'Make sure main is up to date', cmd: 'git switch main && git pull', link: 'git-pull' },
      { label: 'Create and switch to a feature branch', cmd: 'git switch -c feature/search-bar', link: 'git-switch' },
      { label: 'Review changes before staging', cmd: 'git diff', link: 'git-diff' },
      { label: 'Stage and commit your work', cmd: 'git add -p && git commit -m "Add search bar UI"', link: 'git-commit' },
      { label: 'Push branch and open a Pull Request', cmd: 'git push -u origin feature/search-bar', link: 'git-push' }
    ]
  },
  {
    id: 'wf-undo-mistake',
    title: 'Undo a Commit Safely (Local vs Pushed)',
    level: 'intermediate',
    desc: 'Choose the right undo command without accidentally destroying your code or teammate history.',
    steps: [
      { label: 'Unstage a file you added too soon', cmd: 'git restore --staged .env', link: 'git-restore' },
      { label: 'Fix the last commit message or add a forgotten file (not pushed yet)', cmd: 'git add missed.js && git commit --amend --no-edit', link: 'git-commit' },
      { label: 'Undo last LOCAL commit but keep edits staged', cmd: 'git reset --soft HEAD~1', link: 'git-reset' },
      { label: 'Undo a commit ALREADY PUSHED to a shared branch', cmd: 'git revert <commit-hash> && git push', link: 'git-revert' }
    ]
  },
  {
    id: 'wf-hotfix-stash',
    title: 'Pause Work for an Urgent Hotfix',
    level: 'intermediate',
    desc: 'Quickly jump onto main to fix a production bug without committing half-finished work.',
    steps: [
      { label: 'Stash current edits including new untracked files', cmd: 'git stash push -u -m "WIP: billing page"', link: 'git-stash' },
      { label: 'Switch to main and branch off for the hotfix', cmd: 'git switch main && git pull && git switch -c fix/crash', link: 'git-switch' },
      { label: 'Commit and push the fix', cmd: 'git commit -am "Fix null crash on checkout" && git push -u origin fix/crash', link: 'git-push' },
      { label: 'Return and pop your unfinished work back', cmd: 'git switch - && git stash pop', link: 'git-stash' }
    ]
  },
  {
    id: 'wf-clean-pr',
    title: 'Polish Messy Commits Before PR Review',
    level: 'advanced',
    desc: 'Turn five "WIP" and "typo" commits into a crisp, reviewer-friendly story.',
    steps: [
      { label: 'Fetch latest base branch', cmd: 'git fetch origin', link: 'git-fetch' },
      { label: 'Interactively squash/fixup/reword commits', cmd: 'git rebase -i origin/main', link: 'git-rebase-i' },
      { label: 'Verify the rebase didn’t alter behavior', cmd: 'git range-diff origin/main@{1} origin/main HEAD', link: 'git-range-diff' },
      { label: 'Safely update your PR branch', cmd: 'git push --force-with-lease', link: 'git-push' }
    ]
  },
  {
    id: 'wf-rescue-lost',
    title: 'Emergency Rescue: Recover a Lost Commit',
    level: 'advanced',
    desc: 'Accidentally ran git reset --hard or deleted an unmerged branch? Here is how to get it back.',
    steps: [
      { label: 'Check HEAD movement history', cmd: 'git reflog -n 20', link: 'git-reflog' },
      { label: 'Inspect the lost commit hash to confirm', cmd: 'git show <lost-hash>', link: 'git-show' },
      { label: 'Recreate a branch pointing at the rescued commit', cmd: 'git branch rescued <lost-hash>', link: 'git-branch' },
      { label: 'Fallback if not in reflog (e.g. dropped stash)', cmd: 'git fsck --unreachable | grep commit', link: 'git-fsck' }
    ]
  },
  {
    id: 'wf-find-bug',
    title: 'Hunt Down Which Commit Broke Production',
    level: 'advanced',
    desc: 'Use binary search instead of guessing across hundreds of commits.',
    steps: [
      { label: 'Start bisect between broken HEAD and last known good tag', cmd: 'git bisect start HEAD v1.4.0', link: 'git-bisect' },
      { label: 'Run automated test command to find first bad commit', cmd: 'git bisect run npm test', link: 'git-bisect' },
      { label: 'Inspect the culprit commit', cmd: 'git show <first-bad-hash>', link: 'git-show' },
      { label: 'Exit bisect cleanly back to your branch', cmd: 'git bisect reset', link: 'git-bisect' }
    ]
  },
  {
    id: 'wf-scrub-secret',
    title: 'Purge an Accidentally Committed Secret',
    level: 'advanced',
    desc: 'Stop tracking the file, rotate the key immediately, and rewrite history cleanly.',
    steps: [
      { label: 'Rotate/revoke the exposed key in your provider dashboard FIRST', cmd: '# Always revoke exposed secrets before rewriting Git!', link: 'git-filter-repo' },
      { label: 'Add the file pattern to .gitignore', cmd: 'echo "secrets.env" >> .gitignore', link: 'git-rm' },
      { label: 'Purge the file from every commit in a fresh clone', cmd: 'git filter-repo --path secrets.env --invert-paths', link: 'git-filter-repo' },
      { label: 'Force push cleaned history (coordinate with team)', cmd: 'git push --force --all', link: 'git-push' }
    ]
  }
];

window.GIT_QUIZ_QUESTIONS = [
  // Beginner
  {
    level: 'beginner',
    scenario: 'You want to see which files are modified, staged, or untracked right now in a compact format.',
    options: ['git log -n 5', 'git status -sb', 'git diff --stat', 'git show HEAD'],
    answer: 1,
    commandId: 'git-status',
    explanation: '`git status -sb` shows a crisp two-column short status along with branch and upstream ahead/behind tracking info.'
  },
  {
    level: 'beginner',
    scenario: 'You edited `app.js` and staged it with `git add app.js`. Now you want to review the exact lines ready to be committed.',
    options: ['git diff', 'git diff --staged', 'git status -v', 'git log -p -1'],
    answer: 1,
    commandId: 'git-diff',
    explanation: 'Plain `git diff` only shows unstaged changes. Pass `--staged` (or `--cached`) to compare the staging area against HEAD.'
  },
  {
    level: 'beginner',
    scenario: 'You want to create a brand-new branch named `feature/login` and immediately switch onto it using the modern Git command.',
    options: ['git branch feature/login', 'git switch -c feature/login', 'git init -b feature/login', 'git switch feature/login'],
    answer: 1,
    commandId: 'git-switch',
    explanation: '`git switch -c <name>` creates and switches in one step. `git branch <name>` creates it without switching.'
  },
  {
    level: 'beginner',
    scenario: 'You want to check if teammates pushed new commits to GitHub WITHOUT modifying your working files or merging anything yet.',
    options: ['git pull origin main', 'git push --dry-run', 'git fetch --prune', 'git clone --update'],
    answer: 2,
    commandId: 'git-fetch',
    explanation: '`git fetch` safely downloads remote updates into remote-tracking refs (like `origin/main`) without touching your working directory.'
  },
  {
    level: 'beginner',
    scenario: 'You accidentally made a typo in your last local commit message (not pushed yet). What fixes it cleanly?',
    options: ['git commit --amend', 'git revert HEAD', 'git init --fix', 'git push --amend'],
    answer: 0,
    commandId: 'git-commit',
    explanation: '`git commit --amend` replaces the most recent commit so you can edit the message or add forgotten staged files.'
  },
  {
    level: 'beginner',
    scenario: 'You just created a new local branch and want to push it to `origin` while linking it for future plain `git push`/`git pull`.',
    options: ['git push --all', 'git push -u origin <branch>', 'git remote add <branch>', 'git merge origin'],
    answer: 1,
    commandId: 'git-push',
    explanation: '`-u` (`--set-upstream`) links your local branch to the remote tracking branch.'
  },

  // Intermediate
  {
    level: 'intermediate',
    scenario: 'You ran `git add .env` by mistake, BEFORE committing. How do you unstage it while keeping `.env` safely on your disk?',
    options: ['git rm .env', 'git clean -f .env', 'git restore --staged .env', 'git reset --hard HEAD'],
    answer: 2,
    commandId: 'git-restore',
    explanation: '`git restore --staged <file>` removes it from the staging area while leaving your working file completely intact.'
  },
  {
    level: 'intermediate',
    scenario: 'You pushed a broken commit to shared `main`. What is the safest way to undo it without rewriting shared history?',
    options: ['git reset --hard HEAD~1', 'git revert <commit>', 'git rebase -i HEAD~2', 'git clean -fd'],
    answer: 1,
    commandId: 'git-revert',
    explanation: '`git revert` creates a new inverse commit, preserving history so teammates never suffer broken pulls.'
  },
  {
    level: 'intermediate',
    scenario: 'You are mid-way through a feature (with new untracked files) and need to switch to `main` right now to fix a bug.',
    options: ['git stash push -u -m "WIP"', 'git stash pop', 'git reset --soft HEAD', 'git clean -nd'],
    answer: 0,
    commandId: 'git-stash',
    explanation: 'Adding `-u` ensures even newly created untracked files are safely shelved in the stash stack.'
  },
  {
    level: 'intermediate',
    scenario: 'You want to undo your last local commit, keeping all its changes STAGED so you can tweak them and re-commit.',
    options: ['git reset --hard HEAD~1', 'git reset --soft HEAD~1', 'git restore HEAD~1', 'git rm --cached HEAD'],
    answer: 1,
    commandId: 'git-reset',
    explanation: '`--soft` moves the branch pointer back one commit while keeping both the staging area and working directory untouched.'
  },
  {
    level: 'intermediate',
    scenario: 'You want to copy ONE specific bugfix commit from `main` onto `release/v1.4` without merging anything else.',
    options: ['git merge main', 'git cherry-pick -x <hash>', 'git rebase release/v1.4', 'git archive <hash>'],
    answer: 1,
    commandId: 'git-cherry-pick',
    explanation: '`git cherry-pick` copies an individual commit onto your current branch; `-x` notes the original SHA for traceability.'
  },
  {
    level: 'intermediate',
    scenario: 'Before deleting untracked scratch files, which flag should you ALWAYS run first with `git clean`?',
    options: ['git clean -fx', 'git clean -d', 'git clean -nd', 'git clean --hard'],
    answer: 2,
    commandId: 'git-clean',
    explanation: '`-n` (`--dry-run`) previews exactly what would be deleted because `git clean` permanently removes untracked files.'
  },

  // Advanced
  {
    level: 'advanced',
    scenario: 'You accidentally ran `git reset --hard HEAD~3` on unpushed work and want to find the lost commit hash right away.',
    options: ['git log --all', 'git reflog', 'git blame HEAD', 'git status --ignored'],
    answer: 1,
    commandId: 'git-reflog',
    explanation: '`git reflog` records nearly every local movement of HEAD, letting you recover lost commits from accidental hard resets or deleted branches.'
  },
  {
    level: 'advanced',
    scenario: 'A regression appeared somewhere in the last 1,000 commits. Which command finds the exact first bad commit in ~10 steps?',
    options: ['git range-diff', 'git bisect', 'git grep -n', 'git shortlog -sn'],
    answer: 1,
    commandId: 'git-bisect',
    explanation: '`git bisect` runs a binary search through commit history (`log2(1000) ≈ 10` checks) and can be automated with `git bisect run`.'
  },
  {
    level: 'advanced',
    scenario: 'You want to keep working on `feature/ui` in your main folder while opening `main` simultaneously in a second folder to review a PR.',
    options: ['git submodule add', 'git worktree add ../pr-review main', 'git sparse-checkout set', 'git bundle create'],
    answer: 1,
    commandId: 'git-worktree',
    explanation: '`git worktree` lets you attach multiple linked working directories to the same `.git` repository — zero stashing or re-cloning.'
  },
  {
    level: 'advanced',
    scenario: 'You accidentally rebased and squashed commits and want to verify that the rewritten commit series matches the old one.',
    options: ['git diff --stat', 'git range-diff main@{1} main HEAD', 'git cat-file -t HEAD', 'git describe --tags'],
    answer: 1,
    commandId: 'git-range-diff',
    explanation: '`git range-diff` computes a "diff of diffs", marking identical commits with `=` and modified ones with `!`.'
  },
  {
    level: 'advanced',
    scenario: 'Which modern official tool safely purges a leaked API key file or giant binary from EVERY commit in history?',
    options: ['git rm --cached', 'git clean -fdx', 'git filter-repo --invert-paths', 'git gc --aggressive'],
    answer: 2,
    commandId: 'git-filter-repo',
    explanation: '`git filter-repo` cleanly rewrites history to purge paths/blobs/secrets across all commits (always rotate the exposed secret too!).'
  },
  {
    level: 'advanced',
    scenario: 'You want to peek directly inside the raw internal Git commit object (`tree`, `parent`, `author`) stored in `.git/objects/`.',
    options: ['git rev-parse HEAD', 'git cat-file -p HEAD', 'git notes show HEAD', 'git fsck --full'],
    answer: 1,
    commandId: 'git-cat-file',
    explanation: '`git cat-file -p <object>` pretty-prints the raw content of any blob, tree, commit, or tag object in Git’s database.'
  }
];
