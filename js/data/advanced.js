window.GIT_COMMANDS_ADVANCED = [
  {
    id: 'git-rebase-i',
    name: 'git rebase -i',
    level: 'advanced',
    category: 'Branching & Merging',
    safety: 'caution',
    areas: ['local', 'working'],
    summary: 'Interactively rewrite, squash, reorder, edit, or drop commits before merging.',
    description: 'Opens an editable todo list of commits so you can craft crystal-clear history before opening a pull request. Combine messy "WIP" commits into one (`squash`/`fixup`), rewrite commit messages (`reword`), reorder commits, split one commit (`edit`), or delete one (`drop`).',
    syntax: 'git rebase -i [--autosquash] <base-commit>',
    syntaxTokens: [
      { token: '-i', desc: 'Open interactive commit todo sheet in your editor' },
      { token: '--autosquash', desc: 'Auto-group commits created with git commit --fixup' },
      { token: '<base-commit>', desc: 'Commit BEFORE the earliest commit you want to edit (e.g. HEAD~5)' }
    ],
    quickExample: 'git rebase -i HEAD~4',
    flags: [
      { flag: 'pick (p)', desc: 'Keep the commit as-is.' },
      { flag: 'reword (r)', desc: 'Keep changes but edit the commit message.' },
      { flag: 'squash (s)', desc: 'Meld into previous commit and combine commit messages.' },
      { flag: 'fixup (f)', desc: 'Meld into previous commit and discard this commit’s message.' },
      { flag: 'edit (e)', desc: 'Pause at this commit so you can amend or split it.' },
      { flag: 'drop (d)', desc: 'Delete the commit completely from history.' },
      { flag: '--autosquash', desc: 'Automatically reorder and fixup commits marked with `git commit --fixup`.' }
    ],
    examples: [
      {
        title: 'Clean up your last 3 messy commits into 1 clean commit',
        cmd: 'git rebase -i HEAD~3',
        output: 'pick a1b2c3d Add auth modal\nfixup b2c3d4e typo fix\nfixup c3d4e5f remove console.log'
      },
      {
        title: 'Pro workflow: instant fixup targeting an older commit',
        cmd: 'git commit --fixup=a1b2c3d\ngit rebase -i --autosquash a1b2c3d~1',
        output: 'Successfully rebased and updated refs/heads/feature/auth.'
      },
      {
        title: 'Edit commit messages & reorder commits cleanly',
        cmd: 'git rebase -i HEAD~3',
        output: 'reword b2c3d4e Add navbar\npick a1b2c3d Fix mobile spacing\ndrop c3d4e5f Temporary debug commit'
      },
      {
        title: 'Split one big commit into two smaller commits',
        cmd: 'git rebase -i HEAD~2\n# Mark commit as "edit", then when paused:\ngit reset HEAD~1\ngit add part1.js && git commit -m "Part 1"\ngit add part2.js && git commit -m "Part 2"\ngit rebase --continue',
        output: 'Successfully rebased and updated refs/heads/feature/split.'
      }
    ],
    tips: [
      'Remember `pick` order in the todo list is **oldest at the top, newest at the bottom** (opposite of `git log`).',
      'Use `git config --global rebase.autoSquash true` to automate `--autosquash`.'
    ],
    pitfalls: [
      'Never interactively rebase commits already merged into `main` or shared by teammates.'
    ],
    undo: 'In progress: `git rebase --abort`. After finishing: `git reset --hard ORIG_HEAD` (or check `git reflog`).',
    related: ['git-rebase', 'git-reflog', 'git-range-diff', 'git-push'],
    keywords: ['interactive rebase', 'squash', 'fixup', 'reorder', 'clean history', 'edit commit']
  },
  {
    id: 'git-reflog',
    name: 'git reflog',
    level: 'advanced',
    category: 'Undoing & Recovery',
    safety: 'safe',
    areas: ['stash', 'local'],
    summary: 'Your ultimate safety net: view every place HEAD has ever pointed locally.',
    description: 'Records a chronological local log of almost every movement of HEAD (commits, checkouts, rebases, resets, merges, cherry-picks). Even after a scary `git reset --hard`, deleted branch, or bad rebase, the "lost" commit hash is almost always waiting here.',
    syntax: 'git reflog [show <branch>] [-n <count>]',
    syntaxTokens: [
      { token: 'show <branch>', desc: 'Inspect reflog for a specific branch (defaults to HEAD)' },
      { token: '-n <count>', desc: 'Limit entries displayed' }
    ],
    quickExample: 'git reflog -n 15',
    flags: [
      { flag: '-n <count>', desc: 'Show only the N most recent HEAD movements.' },
      { flag: '--relative-date', desc: 'Show human-friendly timestamps like "12 minutes ago".' },
      { flag: 'show <branch>', desc: 'Inspect movements of a specific branch pointer.' },
      { flag: '--date=iso', desc: 'Print exact ISO date/time of each action.' }
    ],
    examples: [
      {
        title: 'Rescue a commit after an accidental git reset --hard',
        cmd: 'git reflog -n 5\n# Found lost commit c3d4e5f!\ngit reset --hard c3d4e5f',
        output: 'a1b2c3d HEAD@{0}: reset: moving to HEAD~1\nc3d4e5f HEAD@{1}: commit: Important work\nHEAD is now at c3d4e5f Important work'
      },
      {
        title: 'Restore a deleted branch',
        cmd: 'git branch feature/recovered c3d4e5f',
        output: '(Branch recreated pointing to the recovered commit!)'
      },
      {
        title: 'View reflog with human-readable relative dates',
        cmd: 'git reflog --relative-date -n 5',
        output: 'e4f5g6h HEAD@{10 minutes ago}: commit: Add dark mode\nc3d4e5f HEAD@{2 hours ago}: checkout: moving from main to feature/ui'
      },
      {
        title: 'Undo a completed rebase using the branch reflog',
        cmd: 'git reflog show feature/ui -n 4\ngit reset --hard feature/ui@{1}',
        output: 'HEAD is now at 9a8b7c6 Original pre-rebase tip'
      }
    ],
    tips: [
      'You can reference entries directly as `HEAD@{1}` or `HEAD@{2.hours.ago}` inside `git reset` or `git diff`!'
    ],
    pitfalls: [
      'Reflog is **strictly local** (never pushed to remotes) and entries expire automatically (default 90 days reachable, 30 days unreachable).',
      'Reflog cannot recover *uncommitted* changes wiped by `git reset --hard` or `git clean`.'
    ],
    undo: 'Read-only inspection command.',
    related: ['git-reset', 'git-fsck', 'git-rebase-i', 'git-gc'],
    keywords: ['recover', 'lost commit', 'undo hard reset', 'deleted branch', 'rescue', 'safety net']
  },
  {
    id: 'git-bisect',
    name: 'git bisect',
    level: 'advanced',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local', 'working'],
    summary: 'Binary-search commit history to pinpoint the exact commit that introduced a bug.',
    description: 'If a bug appeared somewhere in the last 1,000 commits, testing them linearly takes forever. git bisect uses binary search to find the exact offending commit in just ~10 steps (`log2(1000)`) — and can even run fully automatically with a test command.',
    syntax: 'git bisect start <bad> <good> | run <command>',
    syntaxTokens: [
      { token: 'start <bad> <good>', desc: 'Begin bisecting between a broken and working commit' },
      { token: 'good / bad', desc: 'Mark the current commit after testing it' },
      { token: 'run <command>', desc: 'Automate bisect using a script (exit 0 = good, non-zero = bad)' }
    ],
    quickExample: 'git bisect start HEAD v1.0.0',
    flags: [
      { flag: 'start', desc: 'Begin a new bisect session.' },
      { flag: 'good / bad', desc: 'Tell Git whether the current commit passes or fails.' },
      { flag: 'skip', desc: 'Skip a commit that won’t build or test cleanly.' },
      { flag: 'run <cmd>', desc: 'Hands-free automated bisect driven by test exit code.' },
      { flag: 'reset', desc: 'End the session and return HEAD to where you started.' }
    ],
    examples: [
      {
        title: 'Automated bug hunt with a test command',
        cmd: 'git bisect start HEAD v2.0.0\ngit bisect run npm test -- auth.test.js',
        output: '7c9d2e1a is the first bad commit\nAuthor: Sam Lee\n    Refactor session cookie flags'
      },
      {
        title: 'Exit bisect and return to your branch',
        cmd: 'git bisect reset',
        output: 'We are not bisecting.\nPrevious HEAD position was 7c9d2e1a... Switched back to main'
      },
      {
        title: 'Manual step-by-step bisect session',
        cmd: 'git bisect start\ngit bisect bad HEAD\ngit bisect good v1.5.0\n# Test the checked-out commit, then mark it:\ngit bisect good',
        output: 'Bisecting: 12 revisions left to test after this (roughly 4 steps)'
      },
      {
        title: 'Skip a commit that fails to compile during bisect',
        cmd: 'git bisect skip',
        output: 'Bisecting: 6 revisions left to test after this (roughly 3 steps)'
      }
    ],
    tips: [
      'Always finish with `git bisect reset` so you don’t accidentally stay in detached HEAD.',
      'Even 1,000,000 commits only take 20 checks with binary search!'
    ],
    pitfalls: [
      'In `git bisect run`, exit code `125` means "skip this commit" (e.g. build error), while `1–127` means "bad".'
    ],
    undo: 'Run `git bisect reset` anytime to stop and restore your original branch.',
    related: ['git-log', 'git-blame', 'git-revert'],
    keywords: ['binary search', 'find bug', 'regression', 'debug history', 'first bad commit']
  },
  {
    id: 'git-worktree',
    name: 'git worktree',
    level: 'advanced',
    category: 'Submodules & Worktrees',
    safety: 'safe',
    areas: ['working', 'local'],
    summary: 'Check out multiple branches simultaneously in separate linked folders.',
    description: 'Instead of stashing unfinished work or cloning a repo twice to review a PR or fix a prod bug, git worktree attaches extra working directories to the same `.git` database. Changes stay isolated while sharing all objects and refs instantly.',
    syntax: 'git worktree add <path> <branch> | list | remove <path>',
    syntaxTokens: [
      { token: 'add <path> <branch>', desc: 'Create a linked working folder checked out to <branch>' },
      { token: 'list', desc: 'List all active worktrees and their checked-out branches' },
      { token: 'remove <path>', desc: 'Cleanly unlink and delete a worktree folder' }
    ],
    quickExample: 'git worktree add ../hotfix main',
    flags: [
      { flag: 'add -b <new> <path>', desc: 'Create a new branch and attach a worktree folder to it.' },
      { flag: 'list', desc: 'Display all active worktrees and HEAD states.' },
      { flag: 'remove <path>', desc: 'Remove a worktree cleanly (fails if dirty unless --force).' },
      { flag: 'prune', desc: 'Clean up metadata for manually deleted worktree folders.' }
    ],
    examples: [
      {
        title: 'Handle an urgent hotfix without touching your current branch',
        cmd: 'git worktree add -b fix/prod-crash ../app-hotfix origin/main\ncd ../app-hotfix',
        output: "Preparing worktree (new branch 'fix/prod-crash')\nHEAD is now at e4f5g6h Release v2.1"
      },
      {
        title: 'Clean up after merging the hotfix',
        cmd: 'git worktree remove ../app-hotfix',
        output: '(Worktree unlinked and directory removed)'
      },
      {
        title: 'List all active worktrees and their checked-out branches',
        cmd: 'git worktree list',
        output: '/projects/app          a1b2c3d [feature/ui]\n/projects/app-hotfix   e4f5g6h [fix/prod-crash]'
      },
      {
        title: 'Open a teammate PR in detached mode for quick inspection',
        cmd: 'git worktree add --detach ../pr-review origin/feature/charts',
        output: 'HEAD is now at 9d8c7b6 Add bar chart tooltip'
      }
    ],
    tips: [
      'A game-changer for reviewing a teammate’s PR or running two dev servers side-by-side without losing build caches.'
    ],
    pitfalls: [
      'Git prevents checking out the *exact same branch* in two worktrees simultaneously (use `--detach` if you just want to read it).'
    ],
    undo: 'Run `git worktree remove <path>` (or delete folder and run `git worktree prune`).',
    related: ['git-stash', 'git-switch', 'git-branch'],
    keywords: ['multiple branches', 'parallel', 'folder', 'hotfix', 'pr review']
  },
  {
    id: 'git-submodule',
    name: 'git submodule',
    level: 'advanced',
    category: 'Submodules & Worktrees',
    safety: 'caution',
    areas: ['local', 'remote', 'working'],
    summary: 'Embed another Git repository inside your project pinned to a specific commit.',
    description: 'Lets a parent repository include an external Git repo at a subfolder while tracking the exact commit SHA it depends on via `.gitmodules`. Common for shared libraries, themes, or firmware SDKs.',
    syntax: 'git submodule [add <url> <path> | update --init --recursive]',
    syntaxTokens: [
      { token: 'add <url> <path>', desc: 'Attach an external repo at the given subfolder' },
      { token: 'update --init --recursive', desc: 'Initialize and fetch all nested submodules after cloning' },
      { token: 'status', desc: 'Show pinned commit SHA for each submodule' }
    ],
    quickExample: 'git submodule update --init --recursive',
    flags: [
      { flag: 'add <url> <path>', desc: 'Register and clone a new submodule into the repo.' },
      { flag: 'update --init --recursive', desc: 'Fetch and check out exact pinned commits (including nested ones).' },
      { flag: 'update --remote', desc: 'Advance submodule to the latest commit on its tracked remote branch.' },
      { flag: 'foreach <cmd>', desc: 'Run a shell or Git command inside every submodule.' }
    ],
    examples: [
      {
        title: 'Clone a repo that uses submodules cleanly',
        cmd: 'git clone --recurse-submodules https://github.com/org/parent.git',
        output: "Submodule 'vendor/ui-kit' registered and checked out."
      },
      {
        title: 'Populate empty submodule folders after a regular clone',
        cmd: 'git submodule update --init --recursive',
        output: "Submodule path 'vendor/ui-kit': checked out '9a8b7c6d...'"
      },
      {
        title: 'Add a new external repository as a submodule',
        cmd: 'git submodule add https://github.com/org/design-tokens.git vendor/tokens',
        output: "Cloning into '/projects/app/vendor/tokens'..."
      },
      {
        title: 'Check pinned commits across all submodules',
        cmd: 'git submodule status',
        output: ' 9a8b7c6d5e4f vendor/ui-kit (v2.1.0)\n+f4e5d6c7b8a9 vendor/tokens (heads/main)'
      }
    ],
    tips: [
      'When you bump a submodule’s commit, remember it’s a two-step save: commit inside the submodule (and push it), THEN commit the updated pointer in the parent repo.'
    ],
    pitfalls: [
      'Submodules start in **detached HEAD** — create or switch to a branch inside before committing changes.',
      'Forgetting to push inside the submodule before pushing the parent breaks everyone else’s clone!'
    ],
    undo: 'Run `git submodule deinit -f <path>` and `git rm -f <path>` to remove a submodule cleanly.',
    related: ['git-clone', 'git-worktree', 'git-sparse-checkout'],
    keywords: ['nested repo', 'dependency', 'gitmodules', 'recurse', 'vendor']
  },
  {
    id: 'git-filter-repo',
    name: 'git filter-repo',
    level: 'advanced',
    category: 'Undoing & Recovery',
    safety: 'destructive',
    areas: ['local'],
    summary: 'Fast, modern tool to permanently purge secrets or large files from all history.',
    description: 'The official modern replacement for the slow and error-prone `git filter-branch`. Rewrites repository history cleanly to strip leaked API keys, delete accidentally committed multi-GB binaries, or extract a subfolder into its own repo.',
    syntax: 'git filter-repo [--path <file> --invert-paths] | [--replace-text <file>]',
    syntaxTokens: [
      { token: '--invert-paths', desc: 'Delete matching paths from EVERY commit in history' },
      { token: '--replace-text <file>', desc: 'Scrub secrets/strings across all commits using rules' },
      { token: '--subdirectory-filter', desc: 'Extract one folder into a standalone repository' }
    ],
    quickExample: 'git filter-repo --path secrets.env --invert-paths',
    flags: [
      { flag: '--path <path>', desc: 'Select target file or directory path.' },
      { flag: '--invert-paths', desc: 'Remove the selected paths instead of keeping them.' },
      { flag: '--strip-blobs-bigger-than 50M', desc: 'Delete all historical blobs larger than a size threshold.' },
      { flag: '--replace-text <file>', desc: 'Replace leaked passwords/tokens with ***REMOVED***.' },
      { flag: '--analyze', desc: 'Generate a report of the largest files/folders in history.' }
    ],
    examples: [
      {
        title: 'Scrub a leaked file from entire Git history',
        cmd: 'git filter-repo --path config/keys.json --invert-paths',
        output: 'Parsed 412 commits\nNew history written in 0.48 seconds!'
      },
      {
        title: 'Remove huge blobs over 20 MB',
        cmd: 'git filter-repo --strip-blobs-bigger-than 20M',
        output: 'Completely finished after 0.62 seconds.'
      },
      {
        title: 'Replace a leaked API token string across all commits',
        cmd: 'echo "sk_live_SECRET123==>***REMOVED***" > rules.txt\ngit filter-repo --replace-text rules.txt',
        output: 'Parsed 412 commits\nNew history written in 0.51 seconds!'
      },
      {
        title: 'Extract one subfolder into its own standalone repository',
        cmd: 'git filter-repo --subdirectory-filter packages/ui',
        output: 'New history written — packages/ui is now the repo root!'
      }
    ],
    tips: [
      'Always work on a **fresh clone** (filter-repo even enforces this by default) and back it up first.',
      'Rotate any leaked API key/secret immediately — removing it from Git does NOT undo past exposure.'
    ],
    pitfalls: [
      'It is a third-party official extension (`pip install git-filter-repo` or `brew install git-filter-repo`).',
      'Every commit SHA changes — all collaborators must re-clone or carefully reset after you force-push.'
    ],
    undo: 'Work on a separate mirror/clone so your original backup remains untouched if anything goes wrong.',
    related: ['git-gc', 'git-rm', 'git-fsck', 'git-push'],
    keywords: ['purge secret', 'remove large file', 'rewrite history', 'filter-branch', 'scrub']
  },
  {
    id: 'git-gc',
    name: 'git gc',
    level: 'advanced',
    category: 'Plumbing & Internals',
    safety: 'caution',
    areas: ['local'],
    summary: 'Compress Git objects, pack loose files, and prune expired unreachable data.',
    description: 'Git’s garbage collector optimizes repository disk usage and speed. It consolidates loose object files into efficient delta-compressed packfiles and deletes unreachable commits older than the expiry window (default 2 weeks).',
    syntax: 'git gc [--aggressive] [--prune=now]',
    syntaxTokens: [
      { token: '--aggressive', desc: 'Spend extra CPU time for maximum delta compression' },
      { token: '--prune=now', desc: 'Immediately drop unreachable objects (disables recovery!)' }
    ],
    quickExample: 'git gc --auto',
    flags: [
      { flag: '--auto', desc: 'Only run housekeeping if thresholds warrant it.' },
      { flag: '--aggressive', desc: 'Recompute deltas thoroughly (slower, smaller packfiles).' },
      { flag: '--prune=<date>', desc: 'Remove unreachable objects older than date (default: 2.weeks.ago).' }
    ],
    examples: [
      {
        title: 'Run standard repository optimization',
        cmd: 'git gc',
        output: 'Enumerating objects: 1842, done.\nDelta compression using up to 8 threads\nCompressing objects: 100% (1420/1420), done.'
      },
      {
        title: 'Let Git decide if cleanup is needed (fast & safe)',
        cmd: 'git gc --auto',
        output: '(Exits immediately if repo is already well-packed)'
      },
      {
        title: 'Maximum compression after purging big files',
        cmd: 'git gc --aggressive --prune=now',
        output: 'Writing objects: 100% (1420/1420), done.\nTotal 1420 (delta 980), reused 0 (delta 0)'
      },
      {
        title: 'Check repo disk size before & after gc',
        cmd: 'git count-objects -vH',
        output: 'count: 12\nsize: 48.00 KiB\nin-pack: 1842\nsize-pack: 3.12 MiB'
      }
    ],
    tips: [
      'Git triggers `git gc --auto` automatically during normal commands, so you rarely need to run it manually unless shrinking a huge repo after `filter-repo`.'
    ],
    pitfalls: [
      'Running `git gc --prune=now` immediately wipes dangling/unreferenced commits that `git reflog` or `git fsck` might otherwise rescue!'
    ],
    undo: 'Pruned unreachable objects are permanently deleted from disk.',
    related: ['git-fsck', 'git-filter-repo', 'git-reflog'],
    keywords: ['cleanup', 'optimize', 'compress', 'packfile', 'disk space', 'garbage collect']
  },
  {
    id: 'git-fsck',
    name: 'git fsck',
    level: 'advanced',
    category: 'Plumbing & Internals',
    safety: 'safe',
    areas: ['local', 'stash'],
    summary: 'Verify repository integrity and hunt down dangling/lost commits and stashes.',
    description: 'File System Check for Git’s object database. It checks SHA checksums for corruption and reports "dangling" or "unreachable" commits, trees, and blobs — making it a lifesaver when recovering deleted stashes or orphaned commits not in reflog.',
    syntax: 'git fsck [--unreachable] [--lost-found] [--full]',
    syntaxTokens: [
      { token: '--unreachable', desc: 'List objects not reachable from any current ref or reflog' },
      { token: '--lost-found', desc: 'Save dangling commits/blobs into .git/lost-found/' }
    ],
    quickExample: 'git fsck --lost-found',
    flags: [
      { flag: '--unreachable', desc: 'Show every commit/blob not linked to any branch or tag.' },
      { flag: '--lost-found', desc: 'Write dangling commits & blobs into `.git/lost-found` for inspection.' },
      { flag: '--no-reflogs', desc: 'Find commits no longer referenced even by reflog.' },
      { flag: '--full', desc: 'Thoroughly verify all objects including packfiles.' }
    ],
    examples: [
      {
        title: 'Find a accidentally dropped stash commit',
        cmd: 'git fsck --unreachable | grep commit',
        output: 'unreachable commit 9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b'
      },
      {
        title: 'Save dangling objects into .git/lost-found for review',
        cmd: 'git fsck --lost-found\nls .git/lost-found/commit/',
        output: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b'
      },
      {
        title: 'Run a deep integrity check across packfiles',
        cmd: 'git fsck --full --strict',
        output: 'Checking object directories: 100% (256/256), done.\nChecking objects: 100% (1842/1842), done.'
      },
      {
        title: 'Find commits no longer even referenced by reflog',
        cmd: 'git fsck --no-reflogs --unreachable',
        output: 'unreachable commit 4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d'
      }
    ],
    tips: [
      'Inspect any dangling commit hash with `git show <hash>`, then recover it with `git branch rescued <hash>` or `git stash apply <hash>`.'
    ],
    pitfalls: [
      'Seeing a few "dangling blob" messages is completely normal — they are just left over from normal rebases, amends, and discarded `git add`s.'
    ],
    undo: 'Read-only check (except `--lost-found`, which only writes copies inside `.git/lost-found/`).',
    related: ['git-reflog', 'git-gc', 'git-cat-file'],
    keywords: ['integrity', 'corrupt', 'dangling', 'lost stash', 'recover', 'verify']
  },
  {
    id: 'git-range-diff',
    name: 'git range-diff',
    level: 'advanced',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local'],
    summary: 'Compare two versions of a commit series (e.g. before and after a rebase).',
    description: 'Normal `git diff` compares final file states, which hides how individual commits changed during a rebase or PR revision. git range-diff performs a "diff of diffs", clearly showing which commits stayed identical, changed, split, or vanished.',
    syntax: 'git range-diff <old-range> <new-range>',
    syntaxTokens: [
      { token: '<old-range>', desc: 'Previous commit range (e.g. origin/feature@{1})' },
      { token: '<new-range>', desc: 'Updated commit range (e.g. HEAD)' }
    ],
    quickExample: 'git range-diff main@{1}..feature@{1} main..feature',
    flags: [
      { flag: '<base> <rev1> <rev2>', desc: 'Shorthand when both commit series share the same base branch.' },
      { flag: '--stat', desc: 'Compact overview showing which commits changed.' },
      { flag: '--creation-factor=<n>', desc: 'Tune sensitivity for matching rewritten commits.' }
    ],
    examples: [
      {
        title: 'Verify a rebase didn’t accidentally alter your logic',
        cmd: 'git range-diff main@{1} main HEAD',
        output: '1:  a1b2c3d = 1:  e4f5g6h Add search input\n2:  b2c3d4e ! 2:  f5g6h7i Fix debounce timing'
      },
      {
        title: 'Compare a branch before and after a force-push',
        cmd: 'git range-diff origin/feature@{1}..origin/feature@{0}',
        output: '1:  9f8e7d6 = 1:  1a2b3c4 Refactor header\n2:  8e7d6c5 < -:  ------- Remove unused log'
      },
      {
        title: 'Compact overview showing only commit status symbols',
        cmd: 'git range-diff --stat main..feature-v1 main..feature-v2',
        output: '1:  a1b2c3d = 1:  d4e5f6a Add login form\n2:  b2c3d4e ! 2:  e5f6a7b Validate password'
      },
      {
        title: 'Check backported commits match upstream originals',
        cmd: 'git range-diff upstream/main~5..upstream/main release/v1.4~5..release/v1.4',
        output: '1:  111aaa = 1:  999bbb Fix crash on empty list'
      }
    ],
    tips: [
      'Symbols: `=` means identical commit, `!` means modified during rebase, `-` means dropped, `+` means newly added.'
    ],
    pitfalls: [
      'Output can look dense at first — focus on the summary lines (`=` vs `!`) before reading the nested hunk diffs.'
    ],
    undo: 'Read-only command.',
    related: ['git-rebase-i', 'git-rebase', 'git-diff'],
    keywords: ['diff of diffs', 'compare rebase', 'review force push', 'series']
  },
  {
    id: 'git-rerere',
    name: 'git rerere',
    level: 'advanced',
    category: 'Branching & Merging',
    safety: 'safe',
    areas: ['local', 'working'],
    summary: 'Reuse Recorded Resolution: auto-remember how you resolved merge conflicts.',
    description: 'When rebasing a long-running branch repeatedly or testing merges, resolving the exact same conflict ten times is painful. With rerere enabled, Git records your resolution the first time and automatically reapplies it if the exact conflict returns.',
    syntax: 'git config --global rerere.enabled true | git rerere [status|diff]',
    syntaxTokens: [
      { token: 'rerere.enabled true', desc: 'Turn on automatic conflict resolution recording' },
      { token: 'status', desc: 'Show conflicted files currently tracked by rerere' },
      { token: 'forget <path>', desc: 'Discard a wrongly recorded resolution for a file' }
    ],
    quickExample: 'git config --global rerere.enabled true',
    flags: [
      { flag: 'status', desc: 'List paths with recorded or pending resolutions.' },
      { flag: 'diff', desc: 'Inspect the saved conflict resolution patch.' },
      { flag: 'forget <path>', desc: 'Erase the stored resolution if it was incorrect.' },
      { flag: 'gc', desc: 'Remove old unused rerere records.' }
    ],
    examples: [
      {
        title: 'Enable globally (set it and forget it!)',
        cmd: 'git config --global rerere.enabled true\ngit config --global rerere.autoupdate true',
        output: '(Now Git automatically remembers and applies repeated conflict fixes)'
      },
      {
        title: 'Check which conflicted files have saved resolutions',
        cmd: 'git rerere status',
        output: 'src/routes.js'
      },
      {
        title: 'Inspect the patch rerere plans to reapply',
        cmd: 'git rerere diff',
        output: '--- a/src/routes.js\n+++ b/src/routes.js\n@@ -14,2 +14,3 @@\n+  { path: "/lab", component: Lab },'
      },
      {
        title: 'Forget a mistaken recorded resolution for a file',
        cmd: 'git rerere forget src/routes.js',
        output: "Updated preimage for 'src/routes.js'\nForgot resolution for src/routes.js"
      }
    ],
    tips: [
      'Always double-check auto-applied resolutions before committing — `autoupdate` stages them automatically.'
    ],
    pitfalls: [
      'Stored locally inside `.git/rr-cache/`, so resolutions aren’t shared with teammates.'
    ],
    undo: 'Run `git rerere forget <file>` to delete a bad recorded resolution.',
    related: ['git-rebase', 'git-merge', 'git-config'],
    keywords: ['remember conflict', 'auto resolve', 'repeated rebase', 'rr-cache']
  },
  {
    id: 'git-sparse-checkout',
    name: 'git sparse-checkout',
    level: 'advanced',
    category: 'Submodules & Worktrees',
    safety: 'safe',
    areas: ['working', 'local'],
    summary: 'Check out only the subfolders you need in massive monorepos.',
    description: 'Working inside a 20 GB monorepo with hundreds of services? sparse-checkout limits your working directory to just the directories you specify, making `git status`, builds, and IDE indexing dramatically faster.',
    syntax: 'git sparse-checkout init --cone | set <dir>... | disable',
    syntaxTokens: [
      { token: 'init --cone', desc: 'Enable fast directory-based sparse checkout mode' },
      { token: 'set <dir>...', desc: 'Materialize only the listed folders (plus root files)' },
      { token: 'disable', desc: 'Restore the full working tree of the repository' }
    ],
    quickExample: 'git sparse-checkout set services/web packages/ui',
    flags: [
      { flag: 'init --cone', desc: 'Turn on modern optimized directory matching.' },
      { flag: 'set <dirs>', desc: 'Replace active sparse paths with a new list.' },
      { flag: 'add <dirs>', desc: 'Add additional directories without removing existing ones.' },
      { flag: 'list', desc: 'Show currently checked-out directories.' },
      { flag: 'disable', desc: 'Turn off sparse-checkout and restore all repo files.' }
    ],
    examples: [
      {
        title: 'Clone a huge monorepo keeping only one app folder',
        cmd: 'git clone --filter=blob:none --sparse https://github.com/org/mono.git\ncd mono\ngit sparse-checkout set apps/frontend',
        output: '(Only root config files and apps/frontend/ downloaded and checked out!)'
      },
      {
        title: 'Add a shared package without dropping your current folder',
        cmd: 'git sparse-checkout add packages/ui',
        output: '(packages/ui materialized alongside apps/frontend)'
      },
      {
        title: 'View which directories are currently checked out',
        cmd: 'git sparse-checkout list',
        output: 'apps/frontend\npackages/ui'
      },
      {
        title: 'Disable sparse-checkout and restore the full repo',
        cmd: 'git sparse-checkout disable',
        output: '(All repository directories restored to disk)'
      }
    ],
    tips: [
      'Pair `--sparse` with `--filter=blob:none` (partial clone) so Git doesn’t even download file contents outside your chosen folders!'
    ],
    pitfalls: [
      'Forgetting to add shared sibling packages (`packages/types`) when your app imports them locally.'
    ],
    undo: 'Run `git sparse-checkout disable` to bring every folder back anytime.',
    related: ['git-clone', 'git-worktree', 'git-submodule'],
    keywords: ['monorepo', 'partial clone', 'huge repo', 'subset', 'performance']
  },
  {
    id: 'git-notes',
    name: 'git notes',
    level: 'advanced',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local', 'remote'],
    summary: 'Attach extra annotations to existing commits without changing their SHA hashes.',
    description: 'Stores metadata (review links, CI benchmarks, security sign-offs, post-merge corrections) in a separate ref (`refs/notes/commits`) attached to commit hashes. Because the commits themselves aren’t touched, history and hashes remain 100% immutable.',
    syntax: 'git notes add -m "<text>" [<commit>] | list | show [<commit>]',
    syntaxTokens: [
      { token: 'add -m "<text>"', desc: 'Attach a note to a commit (defaults to HEAD)' },
      { token: 'show', desc: 'View the note attached to a commit' },
      { token: 'remove', desc: 'Delete the note from a commit' }
    ],
    quickExample: 'git notes add -m "Verified on staging by QA"',
    flags: [
      { flag: 'add -m "<msg>"', desc: 'Add a note (fails if one exists unless -f is passed).' },
      { flag: 'append -m "<msg>"', desc: 'Append text to an existing note.' },
      { flag: 'list', desc: 'List all note objects and their target commit SHAs.' },
      { flag: 'remove <commit>', desc: 'Remove a note from a commit.' }
    ],
    examples: [
      {
        title: 'Add an annotation to HEAD and view it inside git log',
        cmd: 'git notes add -m "Closes perf regression #812"\ngit log -n 1',
        output: 'commit e4f5g6h\n    Optimize chart render\n\nNotes:\n    Closes perf regression #812'
      },
      {
        title: 'Append an extra follow-up line to an existing note',
        cmd: 'git notes append -m "Load tested at 10k req/s"',
        output: '(Note updated without altering commit SHA)'
      },
      {
        title: 'Push and fetch notes explicitly with origin',
        cmd: 'git push origin refs/notes/*\ngit fetch origin refs/notes/*:refs/notes/*',
        output: 'To github.com:maya/app.git\n * [new reference]   refs/notes/commits -> refs/notes/commits'
      },
      {
        title: 'List all notes and remove one when obsolete',
        cmd: 'git notes list\ngit notes remove e4f5g6h',
        output: 'Removing note for object e4f5g6h'
      }
    ],
    tips: [
      'Push notes explicitly with `git push origin refs/notes/*` (they are NOT pushed by default!).'
    ],
    pitfalls: [
      'Notes don’t transfer automatically on `git rebase` unless `notes.rewriteRef` is configured, and many hosting UIs don’t display them prominently.'
    ],
    undo: 'Run `git notes remove <commit>` to delete a note.',
    related: ['git-log', 'git-tag', 'git-show'],
    keywords: ['annotate', 'metadata', 'immutable', 'comment commit', 'extra info']
  },
  {
    id: 'git-bundle',
    name: 'git bundle',
    level: 'advanced',
    category: 'Remote & Collaboration',
    safety: 'safe',
    areas: ['local', 'remote'],
    summary: 'Pack branches and history into a single portable file for offline transfer.',
    description: 'Creates a self-contained `.bundle` file that behaves like a real remote Git repository! You can email it, put it on a USB drive, verify it, and `git clone` or `git pull` straight from it in air-gapped or offline environments.',
    syntax: 'git bundle create <file.bundle> --all | verify <file.bundle>',
    syntaxTokens: [
      { token: 'create <file>', desc: 'Write selected branches/tags/history into a bundle file' },
      { token: 'verify <file>', desc: 'Confirm a bundle is valid and check prerequisites' },
      { token: '--all', desc: 'Include every branch, tag, and HEAD' }
    ],
    quickExample: 'git bundle create repo.bundle --all',
    flags: [
      { flag: 'create <file> <refs>', desc: 'Pack specified refs or commit ranges into one file.' },
      { flag: 'verify <file>', desc: 'Check integrity and list required prerequisite commits.' },
      { flag: 'list-heads <file>', desc: 'Display all branches/tags contained in the bundle.' }
    ],
    examples: [
      {
        title: 'Create an offline backup bundle and clone from it',
        cmd: 'git bundle create backup.bundle --all\n# On another offline machine:\ngit clone backup.bundle my-project',
        output: "Cloning into 'my-project'...\nReceiving objects: 100% (412/412), done."
      },
      {
        title: 'Verify a received bundle file before applying it',
        cmd: 'git bundle verify update.bundle',
        output: 'The bundle contains this ref:\n8f9e0d1 refs/heads/main\nupdate.bundle is okay'
      },
      {
        title: 'Create a tiny incremental bundle since tag v1.0',
        cmd: 'git bundle create patch-v1.bundle v1.0..main',
        output: 'Enumerating objects: 18, done.\nTotal 18 (delta 9), reused 0 (delta 0)'
      },
      {
        title: 'Pull new commits directly from a bundle file',
        cmd: 'git pull patch-v1.bundle main',
        output: 'From patch-v1.bundle\n * branch            main       -> FETCH_HEAD\nUpdating a1b2c3d..8f9e0d1\nFast-forward'
      }
    ],
    tips: [
      'You can create tiny incremental bundles containing just new commits: `git bundle create update.bundle v1.0..main`.'
    ],
    pitfalls: [
      'Make sure the target repo has the prerequisite commit when applying an incremental bundle (`git bundle verify` tells you!).'
    ],
    undo: 'Safe — simply delete the `.bundle` file.',
    related: ['git-archive', 'git-clone', 'git-fetch'],
    keywords: ['offline', 'usb', 'air-gapped', 'backup', 'portable repo', 'transfer']
  },
  {
    id: 'git-cat-file',
    name: 'git cat-file',
    level: 'advanced',
    category: 'Plumbing & Internals',
    safety: 'safe',
    areas: ['local'],
    summary: 'Inspect the raw internal Git objects: blobs, trees, commits, and annotated tags.',
    description: 'Under the hood, Git is just a content-addressable key-value database with 4 object types: blob (file contents), tree (directory listing), commit, and tag. git cat-file lets you peek straight inside `.git/objects/` to truly understand how Git works.',
    syntax: 'git cat-file <-t | -s | -p> <object>',
    syntaxTokens: [
      { token: '-t', desc: 'Print object type (blob, tree, commit, or tag)' },
      { token: '-s', desc: 'Print uncompressed object size in bytes' },
      { token: '-p', desc: 'Pretty-print the raw internal content of the object' }
    ],
    quickExample: 'git cat-file -p HEAD',
    flags: [
      { flag: '-t <obj>', desc: 'Show object type: blob, tree, commit, or tag.' },
      { flag: '-s <obj>', desc: 'Show object size in bytes.' },
      { flag: '-p <obj>', desc: 'Pretty-print object contents.' },
      { flag: '-e <obj>', desc: 'Exit 0 silently if the object exists (useful in scripts).' }
    ],
    examples: [
      {
        title: 'Peek inside the HEAD commit object itself',
        cmd: 'git cat-file -p HEAD',
        output: 'tree 4b825dc642cb6eb9a060e54bf8d69288fbee4904\nparent a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0\nauthor Maya Patel <maya@example.com> 1766716800 +0530\ncommitter Maya Patel <maya@example.com> 1766716800 +0530\n\nAdd mobile drawer transitions'
      },
      {
        title: 'Inspect the directory tree of HEAD',
        cmd: 'git cat-file -p HEAD^{tree}',
        output: '100644 blob 9c1f2a... index.html\n040000 tree 3d7e4b... js\n100644 blob 5e8a1c... styles.css'
      },
      {
        title: 'Check object type and uncompressed byte size',
        cmd: 'git cat-file -t HEAD\ngit cat-file -s HEAD:index.html',
        output: 'commit\n21480'
      },
      {
        title: 'Verify an object exists in scripts (via exit code)',
        cmd: 'git cat-file -e v1.0.0 && echo "Tag exists!"',
        output: 'Tag exists!'
      }
    ],
    tips: [
      'Running `git cat-file -p HEAD` and then inspecting its `tree` hash demystifies Git forever in 30 seconds!'
    ],
    pitfalls: [
      'This is a low-level plumbing command — for normal daily reading, `git show` is usually friendlier.'
    ],
    undo: 'Read-only command.',
    related: ['git-rev-parse', 'git-show', 'git-fsck'],
    keywords: ['internals', 'plumbing', 'blob', 'tree', 'object database', 'sha']
  },
  {
    id: 'git-rev-parse',
    name: 'git rev-parse',
    level: 'advanced',
    category: 'Plumbing & Internals',
    safety: 'safe',
    areas: ['local'],
    summary: 'Resolve branch names, refs, and repository paths for scripts and automation.',
    description: 'Translates human-friendly Git expressions (like `HEAD`, `main~2`, or `origin/main`) into full 40-character SHA hashes and answers crucial scripting questions like "where is the repo root?" or "are we inside a Git worktree?".',
    syntax: 'git rev-parse [--short] [--show-toplevel] <ref>',
    syntaxTokens: [
      { token: '--short', desc: 'Output abbreviated commit hash instead of full 40 chars' },
      { token: '--show-toplevel', desc: 'Print absolute path of the repository root directory' },
      { token: '--abbrev-ref HEAD', desc: 'Print the current branch name cleanly' }
    ],
    quickExample: 'git rev-parse --short HEAD',
    flags: [
      { flag: '--short[=n]', desc: 'Abbreviate the resulting SHA hash.' },
      { flag: '--show-toplevel', desc: 'Print absolute path of the repo root folder.' },
      { flag: '--git-dir', desc: 'Print path to the `.git` directory.' },
      { flag: '--abbrev-ref HEAD', desc: 'Print current branch name (or "HEAD" if detached).' },
      { flag: '--is-inside-work-tree', desc: 'Prints `true` if inside a Git working tree.' }
    ],
    examples: [
      {
        title: 'Common scripting checks',
        cmd: 'git rev-parse --show-toplevel\ngit rev-parse --abbrev-ref HEAD\ngit rev-parse --short HEAD',
        output: '/home/maya/projects/git_for_all\nmain\ne4f5g6h'
      },
      {
        title: 'Resolve relative refs into full 40-char commit SHAs',
        cmd: 'git rev-parse HEAD~2',
        output: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0'
      },
      {
        title: 'Guard a shell script to only run inside a Git repo',
        cmd: 'git rev-parse --is-inside-work-tree',
        output: 'true'
      },
      {
        title: 'Find the actual .git directory (works inside worktrees)',
        cmd: 'git rev-parse --git-dir',
        output: '.git'
      }
    ],
    tips: [
      'A staple in CI pipelines, Git hooks, shell prompts, and Docker build scripts.'
    ],
    pitfalls: [
      'If HEAD is detached, `git rev-parse --abbrev-ref HEAD` prints literally `HEAD` — check `git branch --show-current` if you want an empty string instead.'
    ],
    undo: 'Read-only command.',
    related: ['git-cat-file', 'git-describe', 'git-show'],
    keywords: ['plumbing', 'sha', 'hash', 'script', 'root path', 'ci', 'hooks']
  }
];
