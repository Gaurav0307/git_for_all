window.GIT_COMMANDS_BEGINNER = [
  {
    id: 'git-config',
    name: 'git config',
    level: 'beginner',
    category: 'Setup & Config',
    safety: 'safe',
    areas: ['local'],
    summary: 'Set your identity, editor, default branch name, and aliases for Git.',
    description: 'Every Git commit records an author name and email. git config manages configuration values across three scopes: system (all users), global (your user account), and local (just the current repository). Run it once after installing Git so your commits are properly attributed.',
    syntax: 'git config [--global | --local | --system] <key> <value>',
    syntaxTokens: [
      { token: '--global', desc: 'Applies to all repos for your OS user (~/.gitconfig)' },
      { token: '--local', desc: 'Applies only to the current repo (.git/config)' },
      { token: '<key>', desc: 'Setting name such as user.name or init.defaultBranch' },
      { token: '<value>', desc: 'Value to store; omit it to read the current setting' }
    ],
    quickExample: 'git config --global user.name "Your Name"',
    flags: [
      { flag: '--global', desc: 'Write or read from your user-level ~/.gitconfig file.' },
      { flag: '--local', desc: 'Write or read from the current repository .git/config file (default).' },
      { flag: '--list / -l', desc: 'List all active configuration keys and their values.' },
      { flag: '--show-origin', desc: 'Show which config file each setting came from.' },
      { flag: '--unset <key>', desc: 'Remove a previously configured setting.' }
    ],
    examples: [
      {
        title: 'First-time identity setup',
        cmd: 'git config --global user.name "Maya Patel"\ngit config --global user.email "maya@example.com"\ngit config --global init.defaultBranch main',
        output: '(No output on success — settings saved to ~/.gitconfig)'
      },
      {
        title: 'Inspect all active settings with file source',
        cmd: 'git config --list --show-origin',
        output: 'file:/home/maya/.gitconfig\tuser.name=Maya Patel\nfile:/home/maya/.gitconfig\tuser.email=maya@example.com\nfile:/home/maya/.gitconfig\tinit.defaultbranch=main'
      },
      {
        title: 'Override email for a work repository only',
        cmd: 'git config --local user.email "maya@company.com"',
        output: '(Saved inside .git/config — overrides --global for this repo)'
      },
      {
        title: 'Create useful aliases and check one value',
        cmd: 'git config --global alias.st "status -sb"\ngit config --global alias.lg "log --oneline --graph --all"\ngit config --get user.name',
        output: 'Maya Patel'
      }
    ],
    tips: [
      'Use `git config --global pull.rebase false` or `true` explicitly so `git pull` behaves consistently.',
      'Create handy shortcuts like `git config --global alias.st "status -sb"`.'
    ],
    pitfalls: [
      'Forgetting `--global` when inside a repo only sets it for that one repository.',
      'Setting a personal email in a work repo (or vice versa) — double check with `git config user.email`.'
    ],
    undo: 'Run `git config --global --unset <key>` (or `--local`) to remove any setting.',
    related: ['git-init', 'git-clone', 'git-commit'],
    keywords: ['setup', 'name', 'email', 'alias', 'editor', 'gitconfig', 'default branch']
  },
  {
    id: 'git-init',
    name: 'git init',
    level: 'beginner',
    category: 'Setup & Config',
    safety: 'safe',
    areas: ['local', 'working'],
    summary: 'Turn an existing folder into a brand-new Git repository.',
    description: 'Creates a hidden .git directory inside your folder containing Git’s object database, configuration, and branch pointers. Your existing files are untouched and start out untracked until you stage and commit them.',
    syntax: 'git init [directory] [-b <branch>]',
    syntaxTokens: [
      { token: '[directory]', desc: 'Optional folder path to initialize (defaults to current folder)' },
      { token: '-b <branch>', desc: 'Sets the name of the initial branch (e.g. main)' }
    ],
    quickExample: 'git init -b main',
    flags: [
      { flag: '-b <name>', desc: 'Name the initial branch explicitly (recommended: main).' },
      { flag: '--bare', desc: 'Create a bare repository without a working tree (used on servers).' },
      { flag: '-q / --quiet', desc: 'Only print error and warning messages.' }
    ],
    examples: [
      {
        title: 'Initialize the current project folder with branch main',
        cmd: 'git init -b main',
        output: 'Initialized empty Git repository in /projects/my-app/.git/'
      },
      {
        title: 'Create a new folder and initialize it at once',
        cmd: 'git init my-new-site -b main',
        output: 'Initialized empty Git repository in /projects/my-new-site/.git/'
      },
      {
        title: 'Create a bare repository (for a shared central server)',
        cmd: 'git init --bare /srv/git/team-repo.git',
        output: 'Initialized empty Git repository in /srv/git/team-repo.git/'
      },
      {
        title: 'Safely re-run init to check existing repo',
        cmd: 'git init',
        output: 'Reinitialized existing Git repository in /projects/my-app/.git/'
      }
    ],
    tips: [
      'Running `git init` in an existing repo is safe — it won’t overwrite your history.',
      'Add a `.gitignore` file right after `git init` before staging so `node_modules/` or `.env` are never committed.'
    ],
    pitfalls: [
      'Initializing Git inside your Home (`~`) or Desktop folder accidentally — check `pwd` before running.',
      'Creating nested `.git` repos inside an already-tracked folder without intending submodules.'
    ],
    undo: 'If you initialized the wrong folder and made no commits you need, delete the hidden `.git` directory (`rm -rf .git`).',
    related: ['git-config', 'git-clone', 'git-status', 'git-add'],
    keywords: ['start', 'new repo', 'create repository', 'initialize', 'main']
  },
  {
    id: 'git-clone',
    name: 'git clone',
    level: 'beginner',
    category: 'Remote & Collaboration',
    safety: 'safe',
    areas: ['remote', 'local', 'working'],
    summary: 'Download a remote repository and its full history to your computer.',
    description: 'Copies a remote Git repository (from GitHub, GitLab, Bitbucket, or a local path), creates a folder with its files, sets up the remote named "origin" pointing back to the URL, and checks out the default branch.',
    syntax: 'git clone <url> [directory] [--depth <n>]',
    syntaxTokens: [
      { token: '<url>', desc: 'HTTPS or SSH address of the remote repository' },
      { token: '[directory]', desc: 'Optional custom local folder name' },
      { token: '--depth <n>', desc: 'Shallow clone with only the latest n commits' }
    ],
    quickExample: 'git clone https://github.com/user/repo.git',
    flags: [
      { flag: '--depth <n>', desc: 'Create a shallow clone with limited history (much faster for huge repos).' },
      { flag: '-b <branch>', desc: 'Check out a specific branch or tag instead of the default.' },
      { flag: '--single-branch', desc: 'Only fetch history for the selected branch.' },
      { flag: '--recurse-submodules', desc: 'Also initialize and clone any Git submodules inside.' }
    ],
    examples: [
      {
        title: 'Clone a repository into a matching folder',
        cmd: 'git clone https://github.com/octocat/Hello-World.git',
        output: "Cloning into 'Hello-World'...\nremote: Enumerating objects: 13, done.\nremote: Total 13 (delta 0), reused 0 (delta 0)"
      },
      {
        title: 'Fast shallow clone into a custom folder name',
        cmd: 'git clone --depth 1 -b main https://github.com/org/big-app.git app',
        output: "Cloning into 'app'...\nReceiving objects: 100% (420/420), 2.1 MiB | 8.4 MiB/s, done."
      },
      {
        title: 'Clone over SSH (no password prompts once key is added)',
        cmd: 'git clone git@github.com:maya/portfolio.git',
        output: "Cloning into 'portfolio'...\nReceiving objects: 100% (86/86), done."
      },
      {
        title: 'Clone into the current empty directory',
        cmd: 'mkdir site && cd site\ngit clone https://github.com/maya/site.git .',
        output: "Cloning into '.'...\nReceiving objects: 100% (54/54), done."
      }
    ],
    tips: [
      'Use `git clone <url> .` (with a trailing dot) to clone into the current empty directory.',
      'SSH URLs (`git@github.com:user/repo.git`) avoid re-entering credentials once your SSH key is configured.'
    ],
    pitfalls: [
      'Cloning into a non-empty folder fails — target a new folder name.',
      'Using `--depth 1` and later forgetting why old commits are missing (`git fetch --unshallow` restores them).'
    ],
    undo: 'Simply delete the newly cloned folder if you no longer want it.',
    related: ['git-remote', 'git-pull', 'git-fetch', 'git-init'],
    keywords: ['download', 'copy repo', 'github', 'gitlab', 'origin', 'shallow']
  },
  {
    id: 'git-status',
    name: 'git status',
    level: 'beginner',
    category: 'Snapshotting',
    safety: 'safe',
    areas: ['working', 'staging', 'local'],
    summary: 'Inspect which files are modified, staged, or untracked right now.',
    description: 'Your single most-used Git command. It shows your current branch, whether you are ahead/behind the remote, which changes are staged for the next commit, which are modified but unstaged, and which files are untracked.',
    syntax: 'git status [-s] [-b]',
    syntaxTokens: [
      { token: '-s', desc: 'Short, compact two-column output' },
      { token: '-b', desc: 'Include branch and upstream ahead/behind status in short mode' }
    ],
    quickExample: 'git status',
    flags: [
      { flag: '-s / --short', desc: 'Give concise output (M = modified, A = added, ?? = untracked).' },
      { flag: '-b / --branch', desc: 'Show branch and tracking info alongside short output.' },
      { flag: '--ignored', desc: 'Also list files currently ignored by .gitignore.' },
      { flag: '--porcelain', desc: 'Machine-readable stable output format for scripts.' }
    ],
    examples: [
      {
        title: 'Standard readable status check',
        cmd: 'git status',
        output: 'On branch main\nChanges to be committed:\n\tmodified:   index.html\n\nChanges not staged for commit:\n\tmodified:   styles.css\n\nUntracked files:\n\tnotes.txt'
      },
      {
        title: 'Compact status with branch info',
        cmd: 'git status -sb',
        output: '## main...origin/main [ahead 1]\nM  index.html\n M styles.css\n?? notes.txt'
      },
      {
        title: 'Include files hidden by .gitignore',
        cmd: 'git status --ignored -s',
        output: 'M  app.js\n!! .env\n!! node_modules/'
      },
      {
        title: 'Check a single file or folder only',
        cmd: 'git status src/',
        output: 'On branch main\nChanges not staged for commit:\n\tmodified:   src/app.js'
      }
    ],
    tips: [
      'In `-s` output, the LEFT column is the staging area and the RIGHT column is the working directory. `MM file.js` means it has both staged and unstaged changes!',
      'Run `git status` before and after almost every destructive or branching command.'
    ],
    pitfalls: [
      'Assuming ignored files (like `.env`) appear here — use `--ignored` if you need to double check.'
    ],
    undo: 'Read-only command — it never modifies anything.',
    related: ['git-add', 'git-diff', 'git-commit', 'git-restore'],
    keywords: ['check', 'modified', 'untracked', 'staged', 'state', 'what changed']
  },
  {
    id: 'git-add',
    name: 'git add',
    level: 'beginner',
    category: 'Snapshotting',
    safety: 'safe',
    areas: ['working', 'staging'],
    summary: 'Stage changes from your working directory to prepare the next commit.',
    description: 'Git uses a staging area (index) so you can craft clean, focused commits instead of dumping every edited file together. git add copies the current state of selected files or individual code hunks into the staging area.',
    syntax: 'git add <pathspec>... | -A | -p',
    syntaxTokens: [
      { token: '<pathspec>', desc: 'File(s), folder(s), or `.` for current directory' },
      { token: '-A', desc: 'Stage all new, modified, and deleted files in the repo' },
      { token: '-p', desc: 'Interactive patch mode: choose specific hunks to stage' }
    ],
    quickExample: 'git add .',
    flags: [
      { flag: '-A / --all', desc: 'Stage all changes across the entire repository (including deletions).' },
      { flag: '-u / --update', desc: 'Stage only modified and deleted tracked files (skips untracked).' },
      { flag: '-p / --patch', desc: 'Interactively review and stage changes chunk by chunk.' },
      { flag: '-n / --dry-run', desc: 'Show what would be staged without actually staging anything.' },
      { flag: '-f / --force', desc: 'Stage a file even if it matches a .gitignore rule.' }
    ],
    examples: [
      {
        title: 'Stage a single file or folder',
        cmd: 'git add src/header.js src/styles.css',
        output: '(No output — verify with git status)'
      },
      {
        title: 'Stage only specific lines interactively',
        cmd: 'git add -p app.js',
        output: '@@ -12,4 +12,6 @@\n+console.log("debug");\n+return user;\n(1/1) Stage this hunk [y,n,q,a,d,s,e,?]? '
      },
      {
        title: 'Preview what git add . would stage (dry run)',
        cmd: 'git add -n .',
        output: "add 'src/app.js'\nadd 'src/styles.css'\nadd 'draft.txt'"
      },
      {
        title: 'Stage only already-tracked edits & deletions (skip untracked)',
        cmd: 'git add -u',
        output: '(Updates & deletions staged; new untracked files ignored)'
      }
    ],
    tips: [
      'Master `git add -p` early — it’s the secret to leaving debug logs out and making surgical commits.',
      'Use `git add -n .` when unsure what `git add .` will pick up.'
    ],
    pitfalls: [
      'Blindly running `git add .` can accidentally commit `.env` secrets, build artifacts, or temporary logs.',
      'Remember that `git add` snapshots the file *at that moment* — if you edit it again before committing, run `git add` again.'
    ],
    undo: 'Unstage a file without losing edits using `git restore --staged <file>` (or legacy `git reset HEAD <file>`).',
    related: ['git-status', 'git-commit', 'git-restore', 'git-diff'],
    keywords: ['stage', 'index', 'patch', 'prepare commit', 'track']
  },
  {
    id: 'git-commit',
    name: 'git commit',
    level: 'beginner',
    category: 'Snapshotting',
    safety: 'safe',
    areas: ['staging', 'local'],
    summary: 'Save staged changes as a permanent snapshot in local history.',
    description: 'Records everything currently in the staging area as a new commit object with a unique SHA hash, author metadata, timestamp, parent pointer(s), and your commit message. Commits only live locally until you push them.',
    syntax: 'git commit -m "<message>" [--amend]',
    syntaxTokens: [
      { token: '-m "<msg>"', desc: 'Provide a concise commit message inline' },
      { token: '--amend', desc: 'Update the most recent commit (message or staged changes)' }
    ],
    quickExample: 'git commit -m "Add responsive mobile nav"',
    flags: [
      { flag: '-m <msg>', desc: 'Specify the commit message directly on the command line.' },
      { flag: '-a / --all', desc: 'Auto-stage all modified/deleted tracked files before committing (ignores untracked).' },
      { flag: '--amend', desc: 'Replace the last commit with a new one (great for typos before pushing).' },
      { flag: '--no-edit', desc: 'Used with --amend to add staged files without changing the message.' },
      { flag: '--allow-empty', desc: 'Create a commit with no file changes (e.g. to trigger CI).' }
    ],
    examples: [
      {
        title: 'Commit staged changes with a clear message',
        cmd: 'git commit -m "Fix overflow on mobile cards"',
        output: '[main a1b2c3d] Fix overflow on mobile cards\n 2 files changed, 14 insertions(+), 5 deletions(-)'
      },
      {
        title: 'Fix a typo or add a forgotten file to the last commit',
        cmd: 'git add forgotten.js\ngit commit --amend --no-edit',
        output: '[main e4f5g6h] Fix overflow on mobile cards\n 3 files changed, 22 insertions(+), 5 deletions(-)'
      },
      {
        title: 'Commit with a title and a detailed body paragraph',
        cmd: 'git commit -m "Add rate limiting to login" -m "Blocks more than 5 failed attempts per minute per IP."',
        output: '[main 5b6c7d8] Add rate limiting to login\n 1 file changed, 24 insertions(+)'
      },
      {
        title: 'Auto-stage tracked changes and commit in one step',
        cmd: 'git commit -am "Update footer copyright year"',
        output: '[main 8d9e0f1] Update footer copyright year\n 1 file changed, 1 insertion(+), 1 deletion(-)'
      }
    ],
    tips: [
      'Write commit messages in the imperative mood: "Add login validation", not "Added login validation".',
      'Pass multiple `-m` flags (`git commit -m "Title" -m "Details..."`) to add a structured body.'
    ],
    pitfalls: [
      'Never run `git commit --amend` on a commit you have already pushed to a shared branch — it rewrites the commit SHA.',
      'Assuming `git commit -a` includes new untracked files — it does NOT!'
    ],
    undo: 'Run `git reset --soft HEAD~1` to undo the last commit while keeping your changes staged and safe.',
    related: ['git-add', 'git-status', 'git-log', 'git-reset', 'git-revert'],
    keywords: ['save', 'snapshot', 'message', 'amend', 'history']
  },
  {
    id: 'git-diff',
    name: 'git diff',
    level: 'beginner',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['working', 'staging', 'local'],
    summary: 'Show line-by-line changes between working files, staging, or commits.',
    description: 'Highlights added lines (+) and removed lines (−) so you can inspect every change before staging, committing, or merging. By default it compares your working directory against the staging area.',
    syntax: 'git diff [--staged] [<commitA> <commitB>] [-- <path>]',
    syntaxTokens: [
      { token: '--staged', desc: 'Compare staging area vs last commit (what will be committed)' },
      { token: '<commitA> <commitB>', desc: 'Compare two commits, branches, or tags' },
      { token: '-- <path>', desc: 'Limit the diff to specific file(s) or folder(s)' }
    ],
    quickExample: 'git diff --staged',
    flags: [
      { flag: '--staged / --cached', desc: 'Inspect changes already staged for the next commit.' },
      { flag: '--stat', desc: 'Show only a summary of changed files and line counts.' },
      { flag: '--word-diff', desc: 'Highlight changed words inline instead of whole lines.' },
      { flag: '--name-only', desc: 'List only the names of modified files.' },
      { flag: '-w / --ignore-all-space', desc: 'Ignore whitespace-only changes.' }
    ],
    examples: [
      {
        title: 'Review staged changes right before committing',
        cmd: 'git diff --staged',
        output: 'diff --git a/app.js b/app.js\nindex 3f12a..91c4e 100644\n--- a/app.js\n+++ b/app.js\n@@ -10,2 +10,3 @@\n const mode = "light";\n+const version = "2.0";'
      },
      {
        title: 'Compare file stats between two branches',
        cmd: 'git diff --stat main..feature/auth',
        output: ' src/auth.js   | 48 +++++++++++++++++++++++++++++++++++++++\n src/login.css | 12 +++++-----\n 2 files changed, 55 insertions(+), 5 deletions(-)'
      },
      {
        title: 'Highlight changed words inline ignoring whitespace',
        cmd: 'git diff -w --word-diff README.md',
        output: 'Git For All supports [-40-]{+47+} essential commands.'
      },
      {
        title: 'List only names of files changed since last release tag',
        cmd: 'git diff --name-only v1.0.0..HEAD',
        output: 'index.html\nstyles.css\njs/app.js'
      }
    ],
    tips: [
      'Always check `git diff --staged` before committing — it catches accidental edits and console logs immediately.',
      'Use `git diff main...feature` (three dots) to see only changes introduced on `feature` since it branched off `main`.'
    ],
    pitfalls: [
      'Plain `git diff` looks empty after `git add .` — that’s normal! Use `git diff --staged` to see staged changes.'
    ],
    undo: 'Read-only command — press `q` to exit the pager.',
    related: ['git-status', 'git-show', 'git-log', 'git-add'],
    keywords: ['compare', 'changes', 'patch', 'lines', 'review', 'cached']
  },
  {
    id: 'git-log',
    name: 'git log',
    level: 'beginner',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local'],
    summary: 'Browse the commit history of your repository with flexible formatting.',
    description: 'Walks backward from HEAD (or a given branch/commit) and displays commit hashes, authors, dates, and messages. Flags let you turn it into a compact branch graph or search by author, date, or code content.',
    syntax: 'git log [--oneline] [--graph] [-n <count>]',
    syntaxTokens: [
      { token: '--oneline', desc: 'Condense each commit to short hash + subject line' },
      { token: '--graph', desc: 'Draw ASCII branch and merge lines' },
      { token: '-n <count>', desc: 'Limit output to the latest N commits' }
    ],
    quickExample: 'git log --oneline --graph --all -n 15',
    flags: [
      { flag: '--oneline', desc: 'Show each commit on a single readable line.' },
      { flag: '--graph --decorate --all', desc: 'Visualize all branches, tags, and merges as a tree.' },
      { flag: '-p / --patch', desc: 'Show the full diff introduced by each commit.' },
      { flag: '--stat', desc: 'Show files changed and insertion/deletion counts per commit.' },
      { flag: '-S "<text>"', desc: 'Pickaxe search: find commits that added or removed a string.' },
      { flag: '--author="<name>"', desc: 'Filter commits by author name or email.' }
    ],
    examples: [
      {
        title: 'Clean visual commit graph',
        cmd: 'git log --oneline --graph --decorate --all -n 6',
        output: '* e4f5g6h (HEAD -> main, origin/main) Release v1.2\n*   c3d4e5f Merge branch feature/search\n|\\  \n| * b2c3d4e Add live search filter\n|/  \n* a1b2c3d Initial commit'
      },
      {
        title: 'Find which commit added a specific function',
        cmd: 'git log -S "calculateTax" --oneline',
        output: '7d8e9f0 Add checkout tax calculation helper'
      },
      {
        title: 'Filter commits by author and date window',
        cmd: 'git log --author="Maya" --since="2 weeks ago" --oneline',
        output: 'e4f5g6h Add PWA icons\nc3d4e5f Improve mobile header'
      },
      {
        title: 'Trace full history of a file even across renames',
        cmd: 'git log --follow --stat -- js/app.js',
        output: 'commit e4f5g6h\n    Move app.js into js/\n js/app.js | 0\n rename app.js => js/app.js (100%)'
      }
    ],
    tips: [
      'Alias `git config --global alias.lg "log --oneline --graph --decorate --all"` for instant beauty.',
      'Use `git log --follow -- renamed-file.js` to trace history across file renames.'
    ],
    pitfalls: [
      'Long logs open inside `less` pager — press `q` to quit, `/` to search, and `n` for next match.'
    ],
    undo: 'Read-only command — press `q` to exit.',
    related: ['git-show', 'git-blame', 'git-shortlog', 'git-reflog'],
    keywords: ['history', 'commits', 'graph', 'oneline', 'search', 'log']
  },
  {
    id: 'git-branch',
    name: 'git branch',
    level: 'beginner',
    category: 'Branching & Merging',
    safety: 'safe',
    areas: ['local'],
    summary: 'List, create, rename, or delete branches in your repository.',
    description: 'A Git branch is simply a lightweight movable pointer to a commit. git branch manages these pointers without switching your working directory (use git switch or git checkout to move onto a branch).',
    syntax: 'git branch [options] [<branch-name>]',
    syntaxTokens: [
      { token: '(no args)', desc: 'List all local branches (* marks the current one)' },
      { token: '<branch-name>', desc: 'Create a new branch at the current commit' },
      { token: '-d / -D', desc: 'Delete a branch (safe / force)' }
    ],
    quickExample: 'git branch -a',
    flags: [
      { flag: '-a / --all', desc: 'List both local and remote-tracking branches.' },
      { flag: '-v / -vv', desc: 'Show last commit and upstream tracking branch for each branch.' },
      { flag: '-d <name>', desc: 'Safely delete a branch (fails if it has unmerged commits).' },
      { flag: '-D <name>', desc: 'Force-delete a branch even if unmerged.' },
      { flag: '-m <new-name>', desc: 'Rename the current branch.' }
    ],
    examples: [
      {
        title: 'List local and remote branches with tracking status',
        cmd: 'git branch -vv',
        output: '* main          e4f5g6h [origin/main] Release v1.2\n  feature/cards 9a8b7c6 [origin/feature/cards: ahead 2] Style cards'
      },
      {
        title: 'Rename current branch and delete an old merged one',
        cmd: 'git branch -m feature/new-name\ngit branch -d old-experiment',
        output: 'Deleted branch old-experiment (was 3a2b1c0).'
      },
      {
        title: 'List branches already merged into main (safe to clean up)',
        cmd: 'git branch --merged main',
        output: '* main\n  fix/typo-footer\n  feature/search'
      },
      {
        title: 'Create a branch pointing at an older commit without switching',
        cmd: 'git branch hotfix/v1-patch a1b2c3d',
        output: '(Branch hotfix/v1-patch created at commit a1b2c3d)'
      }
    ],
    tips: [
      'Use `git branch --merged` to see which local branches are safe to clean up.',
      'Creating a branch with `git branch foo` does NOT switch to it — use `git switch -c foo` to create and switch together.'
    ],
    pitfalls: [
      'Using `-D` casually deletes unmerged branch references; double check before forcing.'
    ],
    undo: 'If you deleted a branch by mistake, grab its last commit hash from `git reflog` and run `git branch <name> <hash>`.',
    related: ['git-switch', 'git-checkout', 'git-merge', 'git-reflog'],
    keywords: ['list', 'create', 'delete', 'rename', 'pointer', 'branches']
  },
  {
    id: 'git-switch',
    name: 'git switch',
    level: 'beginner',
    category: 'Branching & Merging',
    safety: 'safe',
    areas: ['local', 'working'],
    summary: 'Switch between branches or create and switch to a new branch (modern).',
    description: 'Introduced in Git 2.23 as a clearer replacement for the branch-switching half of git checkout. It protects you from accidentally entering detached HEAD unless you explicitly pass --detach.',
    syntax: 'git switch [-c] <branch-name>',
    syntaxTokens: [
      { token: '-c', desc: 'Create a new branch and switch to it immediately' },
      { token: '<branch-name>', desc: 'Target branch name (or `-` for previous branch)' }
    ],
    quickExample: 'git switch -c feature/dark-mode',
    flags: [
      { flag: '-c / --create <name>', desc: 'Create a new branch from HEAD and switch to it.' },
      { flag: '-C / --force-create <name>', desc: 'Create or reset a branch to the start point.' },
      { flag: '-', desc: 'Jump straight back to the previous branch you were on.' },
      { flag: '--detach <commit>', desc: 'Switch to a specific commit without a branch (detached HEAD).' }
    ],
    examples: [
      {
        title: 'Create a new feature branch and move onto it',
        cmd: 'git switch -c feature/profile-page',
        output: "Switched to a new branch 'feature/profile-page'"
      },
      {
        title: 'Toggle back to the previous branch',
        cmd: 'git switch -',
        output: "Switched to branch 'main'"
      },
      {
        title: 'Create a new branch starting from a specific tag or commit',
        cmd: 'git switch -c hotfix/v1.1 v1.1.0',
        output: "Switched to a new branch 'hotfix/v1.1'"
      },
      {
        title: 'Quickly peek at an old commit in detached HEAD mode',
        cmd: 'git switch --detach a1b2c3d',
        output: 'HEAD is now at a1b2c3d Initial layout'
      }
    ],
    tips: [
      'Prefer `git switch` (branches) + `git restore` (files) over the overloaded `git checkout`.',
      '`git switch -` works just like `cd -` in your shell!'
    ],
    pitfalls: [
      'Switching fails if uncommitted changes conflict with the target branch — commit or `git stash` first.'
    ],
    undo: 'Run `git switch -` to return to your previous branch immediately.',
    related: ['git-branch', 'git-checkout', 'git-restore', 'git-stash'],
    keywords: ['change branch', 'create branch', 'move', 'modern checkout', 'new branch']
  },
  {
    id: 'git-checkout',
    name: 'git checkout',
    level: 'beginner',
    category: 'Branching & Merging',
    safety: 'caution',
    areas: ['local', 'working'],
    summary: 'Switch branches, inspect older commits, or restore files (classic command).',
    description: 'The classic Swiss-army command in Git. It can switch branches (`git checkout main`), create branches (`-b`), inspect commits/tags (detached HEAD), or discard edits in a single file (`git checkout -- file`). Modern Git splits these roles into `git switch` and `git restore`.',
    syntax: 'git checkout [-b] <branch|commit> | -- <file>',
    syntaxTokens: [
      { token: '-b <name>', desc: 'Create a new branch and switch to it' },
      { token: '<branch|commit>', desc: 'Branch, tag, or commit hash to move HEAD to' },
      { token: '-- <file>', desc: 'Overwrite working file with the staged/HEAD version' }
    ],
    quickExample: 'git checkout -b fix/login-bug',
    flags: [
      { flag: '-b <name>', desc: 'Create a new branch and check it out immediately.' },
      { flag: '-', desc: 'Switch back to the previous branch.' },
      { flag: '-- <file>', desc: 'Discard unstaged local changes in the specified file (irreversible!).' },
      { flag: '-t <remote/branch>', desc: 'Create a local tracking branch for a remote branch.' }
    ],
    examples: [
      {
        title: 'Create and switch to a branch',
        cmd: 'git checkout -b feature/navbar',
        output: "Switched to a new branch 'feature/navbar'"
      },
      {
        title: 'Inspect a specific tag (detached HEAD)',
        cmd: 'git checkout v1.0.0',
        output: "Note: switching to 'v1.0.0'.\nYou are in 'detached HEAD' state..."
      },
      {
        title: 'Pull a single file version from another branch',
        cmd: 'git checkout main -- src/config.js',
        output: '(Copies src/config.js from main into working dir & staging)'
      },
      {
        title: 'Discard unstaged edits in one file (irreversible)',
        cmd: 'git checkout -- styles.css',
        output: '(styles.css reverted to last staged/HEAD version)'
      }
    ],
    tips: [
      'You will still see `git checkout` everywhere in tutorials and older scripts, so knowing both it and `git switch` is valuable.',
      'To avoid accidentally discarding files, use `git restore` for files and `git switch` for branches.'
    ],
    pitfalls: [
      '`git checkout -- <file>` permanently deletes uncommitted edits in that file with NO reflog recovery.',
      'Making commits while in detached HEAD without creating a branch can make them hard to find later.'
    ],
    undo: 'Switch back with `git checkout -` (note: discarded file edits via `-- <file>` cannot be undone by Git).',
    related: ['git-switch', 'git-restore', 'git-branch', 'git-merge'],
    keywords: ['switch', 'classic', 'detached head', 'branch', 'discard file']
  },
  {
    id: 'git-merge',
    name: 'git merge',
    level: 'beginner',
    category: 'Branching & Merging',
    safety: 'caution',
    areas: ['local', 'working'],
    summary: 'Combine commit history from another branch into your current branch.',
    description: 'Integrates changes from a source branch into the branch you are currently on. If the current branch hasn’t diverged, Git performs a fast-forward. Otherwise it performs a three-way merge creating a new merge commit (or pauses for conflict resolution).',
    syntax: 'git merge [--no-ff | --squash | --abort] <branch>',
    syntaxTokens: [
      { token: '<branch>', desc: 'Branch whose commits you want to merge INTO current branch' },
      { token: '--no-ff', desc: 'Always create a merge commit even if fast-forward is possible' },
      { token: '--abort', desc: 'Cancel an in-progress conflicted merge cleanly' }
    ],
    quickExample: 'git merge feature/header',
    flags: [
      { flag: '--no-ff', desc: 'Force creation of a merge commit to preserve feature branch context.' },
      { flag: '--ff-only', desc: 'Refuse to merge unless a fast-forward is possible (keeps history linear).' },
      { flag: '--squash', desc: 'Combine all incoming changes into staged edits without creating a merge commit.' },
      { flag: '--abort', desc: 'Abort a merge with conflicts and restore the pre-merge state.' }
    ],
    examples: [
      {
        title: 'Merge a finished feature branch into main',
        cmd: 'git switch main\ngit merge feature/contact-form',
        output: 'Updating a1b2c3d..f4e5d6c\nFast-forward\n contact.html | 42 ++++++++++++++++++++++++++++++++++++++++++\n 1 file changed, 42 insertions(+)'
      },
      {
        title: 'Abort a messy merge with conflicts',
        cmd: 'git merge --abort',
        output: '(Working directory restored to state before merge started)'
      },
      {
        title: 'Preserve branch history with an explicit merge commit',
        cmd: 'git merge --no-ff feature/auth -m "Merge auth flow"',
        output: "Merge made by the 'ort' strategy.\n auth.js | 62 ++++++++++++++++++++++++++++++++++++++++++++++"
      },
      {
        title: 'Squash all feature commits into one staged edit',
        cmd: 'git merge --squash feature/polish\ngit commit -m "Polish mobile UI"',
        output: 'Squash commit -- not updating HEAD\n[main 7e8f9a0] Polish mobile UI'
      }
    ],
    tips: [
      'Always switch to the **receiving** branch first (e.g. `git switch main`, then `git merge feature`).',
      'Merge conflicts aren’t errors — just open the marked files, resolve `<<<<<<<` / `=======` / `>>>>>>>`, `git add`, and `git commit`.'
    ],
    pitfalls: [
      'Merging in the wrong direction (merging `main` into `feature` instead of `feature` into `main` when you meant to ship).',
      'Leaving conflict markers (`<<<<<<<`) in a file and committing them.'
    ],
    undo: 'During conflict: `git merge --abort`. After commit (local): `git reset --hard HEAD~1`. After push: `git revert -m 1 <merge-hash>`.',
    related: ['git-branch', 'git-rebase', 'git-revert', 'git-rerere'],
    keywords: ['combine', 'integrate', 'conflict', 'fast-forward', 'squash']
  },
  {
    id: 'git-remote',
    name: 'git remote',
    level: 'beginner',
    category: 'Remote & Collaboration',
    safety: 'safe',
    areas: ['remote', 'local'],
    summary: 'Manage named links (like origin) to remote repositories.',
    description: 'Remote names are convenient aliases for remote Git URLs. When you clone a repo, Git automatically registers "origin". Use git remote to inspect URLs, add an "upstream" fork source, rename, or remove remotes.',
    syntax: 'git remote [-v] | add <name> <url> | remove <name>',
    syntaxTokens: [
      { token: '-v', desc: 'Verbose: show fetch and push URLs for each remote' },
      { token: 'add <name> <url>', desc: 'Register a new remote alias' },
      { token: 'set-url', desc: 'Update an existing remote’s URL (e.g. HTTPS to SSH)' }
    ],
    quickExample: 'git remote -v',
    flags: [
      { flag: '-v / --verbose', desc: 'Display fetch and push URLs for all configured remotes.' },
      { flag: 'add <name> <url>', desc: 'Add a new remote repository reference.' },
      { flag: 'set-url <name> <url>', desc: 'Change the URL of an existing remote.' },
      { flag: 'remove <name>', desc: 'Disconnect a remote alias from your local repo.' },
      { flag: 'show <name>', desc: 'Show detailed info about tracked branches and HEAD.' }
    ],
    examples: [
      {
        title: 'View configured remotes and URLs',
        cmd: 'git remote -v',
        output: 'origin  git@github.com:maya/project.git (fetch)\norigin  git@github.com:maya/project.git (push)'
      },
      {
        title: 'Add original repo as upstream (for forks)',
        cmd: 'git remote add upstream https://github.com/original/project.git',
        output: '(Now you can run git fetch upstream)'
      },
      {
        title: 'Switch origin from HTTPS to SSH without re-cloning',
        cmd: 'git remote set-url origin git@github.com:maya/project.git',
        output: '(Remote origin URL updated — verify with git remote -v)'
      },
      {
        title: 'Inspect branches and tracking info on origin',
        cmd: 'git remote show origin',
        output: '* remote origin\n  HEAD branch: main\n  Remote branches:\n    main           tracked\n    feature/search tracked'
      }
    ],
    tips: [
      'Use `git remote set-url origin <ssh-url>` to switch an existing clone from HTTPS to SSH without re-cloning.'
    ],
    pitfalls: [
      'Removing a remote only deletes the local nickname — it does NOT delete anything on GitHub or GitLab.'
    ],
    undo: 'Re-add or revert the URL with `git remote set-url <name> <old-url>`.',
    related: ['git-clone', 'git-push', 'git-pull', 'git-fetch'],
    keywords: ['origin', 'upstream', 'url', 'link', 'github', 'ssh']
  },
  {
    id: 'git-push',
    name: 'git push',
    level: 'beginner',
    category: 'Remote & Collaboration',
    safety: 'caution',
    areas: ['local', 'remote'],
    summary: 'Upload your local commits and branches to a remote repository.',
    description: 'Sends commits that exist locally but not on the remote server, updating the remote branch pointer. When pushing a brand-new branch for the first time, use -u to link it so future pushes just need `git push`.',
    syntax: 'git push [-u] [<remote>] [<branch>]',
    syntaxTokens: [
      { token: '-u', desc: 'Set upstream tracking link between local and remote branch' },
      { token: '<remote>', desc: 'Remote nickname (usually origin)' },
      { token: '<branch>', desc: 'Local branch name to publish' }
    ],
    quickExample: 'git push -u origin main',
    flags: [
      { flag: '-u / --set-upstream', desc: 'Link your local branch to the remote branch for future push/pull.' },
      { flag: '--force-with-lease', desc: 'Safer force push: fails if someone else pushed new commits first.' },
      { flag: '--force / -f', desc: 'Overwrite remote branch history (dangerous on shared branches!).' },
      { flag: '--tags', desc: 'Push all local tags to the remote.' },
      { flag: '--delete <branch>', desc: 'Delete a branch from the remote repository.' }
    ],
    examples: [
      {
        title: 'Publish a new branch for the first time',
        cmd: 'git push -u origin feature/login',
        output: "Enumerating objects: 7, done.\nTo github.com:maya/app.git\n * [new branch]      feature/login -> feature/login\nbranch 'feature/login' set up to track 'origin/feature/login'."
      },
      {
        title: 'Safely push after rebasing your own feature branch',
        cmd: 'git push --force-with-lease',
        output: '+ a1b2c3d...e4f5g6h feature/login -> feature/login (forced update)'
      },
      {
        title: 'Delete an old branch on the remote server',
        cmd: 'git push origin --delete feature/old-navbar',
        output: 'To github.com:maya/app.git\n - [deleted]         feature/old-navbar'
      },
      {
        title: 'Push all local release tags at once',
        cmd: 'git push origin --tags',
        output: 'To github.com:maya/app.git\n * [new tag]         v1.0.0 -> v1.0.0\n * [new tag]         v1.1.0 -> v1.1.0'
      }
    ],
    tips: [
      'Always prefer `--force-with-lease` over `--force` — it protects your teammates’ work from accidental overwrites.',
      'Enable `git config --global push.autoSetupRemote true` (Git 2.37+) to skip typing `-u` every time.'
    ],
    pitfalls: [
      'Never force-push to `main` or shared branches unless your entire team coordinates it.',
      'If push is rejected ("non-fast-forward"), someone else pushed first — run `git pull` before pushing again.'
    ],
    undo: 'If you pushed a bad commit to a shared branch, undo it safely with `git revert <commit>` and push the revert commit.',
    related: ['git-pull', 'git-fetch', 'git-remote', 'git-revert'],
    keywords: ['upload', 'publish', 'share', 'upstream', 'force-with-lease', 'origin']
  },
  {
    id: 'git-pull',
    name: 'git pull',
    level: 'beginner',
    category: 'Remote & Collaboration',
    safety: 'caution',
    areas: ['remote', 'local', 'working'],
    summary: 'Fetch new commits from the remote and integrate them into your branch.',
    description: 'Shorthand that runs two commands back-to-back: `git fetch` (downloads remote commits) followed by `git merge` (or `git rebase` if you pass --rebase) to update your current branch and working tree.',
    syntax: 'git pull [--rebase | --ff-only] [<remote>] [<branch>]',
    syntaxTokens: [
      { token: '--rebase', desc: 'Replay your local commits on top of fetched commits instead of merging' },
      { token: '--ff-only', desc: 'Only update if there are no diverging local commits' },
      { token: '<remote> <branch>', desc: 'Remote and branch to pull from (optional if upstream is set)' }
    ],
    quickExample: 'git pull origin main',
    flags: [
      { flag: '--rebase', desc: 'Avoid extra merge commits by rebasing local commits onto remote changes.' },
      { flag: '--ff-only', desc: 'Prevent unexpected merge commits; stop if branches diverged.' },
      { flag: '--autostash', desc: 'Automatically stash uncommitted changes before pulling and restore them after.' }
    ],
    examples: [
      {
        title: 'Standard pull from tracked upstream branch',
        cmd: 'git pull',
        output: 'Updating a1b2c3d..f9e8d7c\nFast-forward\n README.md | 8 ++++++++\n 1 file changed, 8 insertions(+)'
      },
      {
        title: 'Clean pull using rebase + autostash',
        cmd: 'git pull --rebase --autostash',
        output: 'Successfully rebased and updated refs/heads/feature/ui.'
      },
      {
        title: 'Guard against unexpected merge commits',
        cmd: 'git pull --ff-only',
        output: 'fatal: Not possible to fast-forward, aborting.'
      },
      {
        title: 'Sync main from an upstream fork source',
        cmd: 'git switch main\ngit pull upstream main',
        output: 'Updating a1b2c3d..8f9e0d1\nFast-forward'
      }
    ],
    tips: [
      'When unsure what is coming down from the remote, run `git fetch` first and inspect with `git log HEAD..origin/main`.'
    ],
    pitfalls: [
      'Pulling with uncommitted changes that overlap incoming edits will fail — commit or stash first.',
      'Running plain `git pull` on a diverged branch can create noisy "Merge branch main" commits.'
    ],
    undo: 'If a pull created an unwanted merge or conflict, run `git merge --abort` (or `git rebase --abort`).',
    related: ['git-fetch', 'git-push', 'git-merge', 'git-rebase'],
    keywords: ['download', 'sync', 'update', 'get latest', 'fetch and merge']
  },
  {
    id: 'git-fetch',
    name: 'git fetch',
    level: 'beginner',
    category: 'Remote & Collaboration',
    safety: 'safe',
    areas: ['remote', 'local'],
    summary: 'Safely download remote commits and branches without changing your files.',
    description: 'Contacts the remote repository and updates your local remote-tracking references (like origin/main), but NEVER modifies your working directory or merges anything into your current branch. Completely safe to run anytime.',
    syntax: 'git fetch [<remote>] [--all] [--prune]',
    syntaxTokens: [
      { token: '--all', desc: 'Fetch updates from every configured remote' },
      { token: '--prune', desc: 'Delete local remote-tracking refs for branches deleted on the server' }
    ],
    quickExample: 'git fetch --all --prune',
    flags: [
      { flag: '--all', desc: 'Download updates from all remotes (e.g. origin and upstream).' },
      { flag: '--prune / -p', desc: 'Clean up stale remote-tracking branches removed on the server.' },
      { flag: '--tags', desc: 'Also fetch all tags from the remote.' },
      { flag: '--dry-run', desc: 'Preview what would be fetched without changing anything.' }
    ],
    examples: [
      {
        title: 'Fetch latest updates and prune deleted branches',
        cmd: 'git fetch --prune',
        output: 'From github.com:maya/app\n - [deleted]         (none) -> origin/old-feature\n   a1b2c3d..f9e8d7c  main   -> origin/main'
      },
      {
        title: 'Preview new commits before merging them',
        cmd: 'git fetch origin\ngit log HEAD..origin/main --oneline',
        output: 'f9e8d7c Fix checkout timeout\nd4e5f6a Update pricing banner'
      },
      {
        title: 'Fetch from every remote (origin + upstream) and tags',
        cmd: 'git fetch --all --tags',
        output: 'Fetching origin\nFetching upstream\n * [new tag]         v2.1.0 -> v2.1.0'
      },
      {
        title: 'Convert a shallow clone into a full-history clone',
        cmd: 'git fetch --unshallow',
        output: 'remote: Enumerating objects: 1480, done.\nReceiving objects: 100% (1480/1480), done.'
      }
    ],
    tips: [
      'Think of `git fetch` as "check the mailbox" and `git pull` as "open and apply the mail immediately".',
      'Set `git config --global fetch.prune true` so deleted remote branches are pruned automatically.'
    ],
    pitfalls: [
      'After running `git fetch`, you won’t see new code in your editor yet — you must merge, rebase, or switch to inspect it.'
    ],
    undo: 'Safe & non-destructive to your working tree and local branches.',
    related: ['git-pull', 'git-remote', 'git-merge', 'git-log'],
    keywords: ['download safely', 'update refs', 'prune', 'check remote', 'origin/main']
  }
];
