window.GIT_COMMANDS_INTERMEDIATE = [
  {
    id: 'git-restore',
    name: 'git restore',
    level: 'intermediate',
    category: 'Undoing & Recovery',
    safety: 'caution',
    areas: ['working', 'staging'],
    summary: 'Unstage files or discard uncommitted working-tree changes safely.',
    description: 'Introduced in Git 2.23 as the clear, dedicated replacement for file-restoring uses of git checkout and git reset. Use --staged to unstage without losing edits, or omit --staged to revert a file back to the staged/HEAD snapshot.',
    syntax: 'git restore [--staged] [--source=<commit>] <file>...',
    syntaxTokens: [
      { token: '--staged', desc: 'Unstage files without touching working directory edits' },
      { token: '--source=<commit>', desc: 'Restore file contents from a specific commit or branch' },
      { token: '<file>...', desc: 'One or more file paths (or `.` for all)' }
    ],
    quickExample: 'git restore --staged index.html',
    flags: [
      { flag: '--staged / -S', desc: 'Remove changes from staging area (keeps your working file edits intact).' },
      { flag: '--worktree / -W', desc: 'Restore working tree file (default when --staged is omitted).' },
      { flag: '--source / -s <ref>', desc: 'Copy file state from another commit, branch, or tag.' },
      { flag: '-p / --patch', desc: 'Interactively choose which hunks to unstage or discard.' }
    ],
    examples: [
      {
        title: 'Unstage a file you added by mistake (safe)',
        cmd: 'git restore --staged .env.local',
        output: '(File stays untouched on disk, just removed from staging)'
      },
      {
        title: 'Restore a deleted or broken file from main',
        cmd: 'git restore --source=main src/config.js',
        output: '(src/config.js restored to the exact version on main)'
      },
      {
        title: 'Discard unstaged edits in a single file (irreversible)',
        cmd: 'git restore styles.css',
        output: '(styles.css reset back to the last staged/committed snapshot)'
      },
      {
        title: 'Interactively undo only specific hunks in a file',
        cmd: 'git restore -p app.js',
        output: '@@ -22,3 +22,4 @@\n+console.log("temp");\n(1/1) Discard this hunk from worktree [y,n,q,a,d,?]? '
      }
    ],
    tips: [
      'Pass both `--staged --worktree` to unstage AND discard edits in one command.',
      'Use `git restore -p <file>` to undo only specific debug lines while keeping the rest of your edits.'
    ],
    pitfalls: [
      'Running `git restore <file>` (without `--staged`) permanently deletes uncommitted changes — Git cannot recover them.'
    ],
    undo: 'Unstaging (`--staged`) is reversed with `git add`. Discarding working edits (`--worktree`) cannot be undone by Git.',
    related: ['git-switch', 'git-reset', 'git-clean', 'git-checkout'],
    keywords: ['unstage', 'discard', 'undo file', 'revert file', 'working tree']
  },
  {
    id: 'git-reset',
    name: 'git reset',
    level: 'intermediate',
    category: 'Undoing & Recovery',
    safety: 'destructive',
    areas: ['working', 'staging', 'local'],
    summary: 'Move HEAD and your current branch pointer backward to undo commits.',
    description: 'Rewinds the current branch to a target commit. Its three modes control what happens to the commits’ changes: --soft keeps them staged, --mixed (default) keeps them unstaged in your working directory, and --hard deletes them completely.',
    syntax: 'git reset [--soft | --mixed | --hard] <commit>',
    syntaxTokens: [
      { token: '--soft', desc: 'Keep changes staged (best for redoing/combining commit)' },
      { token: '--mixed', desc: 'Default: keep edits in working directory, unstage them' },
      { token: '--hard', desc: 'WARNING: discard staged AND working directory changes' }
    ],
    quickExample: 'git reset --soft HEAD~1',
    flags: [
      { flag: '--soft', desc: 'Move branch pointer only; staging area & working files stay unchanged.' },
      { flag: '--mixed', desc: 'Move pointer and reset staging area; working files stay intact (default).' },
      { flag: '--hard', desc: 'Move pointer AND wipe staging area and working tree to match target.' },
      { flag: '--merge', desc: 'Reset safely while preserving unrelated local modifications.' }
    ],
    examples: [
      {
        title: 'Undo the last commit but keep changes staged',
        cmd: 'git reset --soft HEAD~1',
        output: '(HEAD moved back 1 commit; edits remain ready to re-commit)'
      },
      {
        title: 'Discard last 2 local commits completely (destructive!)',
        cmd: 'git reset --hard HEAD~2',
        output: 'HEAD is now at a1b2c3d Add base layout'
      },
      {
        title: 'Undo commit AND unstage edits, keeping them in editor',
        cmd: 'git reset --mixed HEAD~1',
        output: 'Unstaged changes after reset:\nM\tsrc/app.js'
      },
      {
        title: 'Move last commit onto a new branch cleanly',
        cmd: 'git branch feature/oops\ngit reset --hard HEAD~1\ngit switch feature/oops',
        output: "HEAD is now at a1b2c3d Initial commit\nSwitched to branch 'feature/oops'"
      }
    ],
    tips: [
      'Think of `HEAD~1` as "one commit before HEAD".',
      'Use `git reset --soft` when you committed too early on the wrong branch: reset, `git switch` to the right branch, and commit!'
    ],
    pitfalls: [
      'Never `git reset --hard` commits that were already pushed to a shared branch — use `git revert` instead.',
      '`--hard` also destroys any uncommitted tracked changes right away.'
    ],
    undo: 'Committed work erased by `--hard` can usually be recovered via `git reflog` and `git reset --hard <old-hash>` for ~30 days.',
    related: ['git-revert', 'git-restore', 'git-reflog', 'git-commit'],
    keywords: ['undo commit', 'rewind', 'soft', 'mixed', 'hard', 'head~1']
  },
  {
    id: 'git-revert',
    name: 'git revert',
    level: 'intermediate',
    category: 'Undoing & Recovery',
    safety: 'safe',
    areas: ['local', 'working'],
    summary: 'Safely undo a commit by creating a new inverse commit (shared-branch safe).',
    description: 'Unlike git reset, git revert does NOT erase or rewrite history. It computes the exact opposite changes of an earlier commit and records a brand-new commit that undoes it — making it completely safe for pushed and shared branches like main.',
    syntax: 'git revert [--no-commit] [-m 1] <commit>',
    syntaxTokens: [
      { token: '<commit>', desc: 'Commit hash (or range) whose changes should be reversed' },
      { token: '--no-commit / -n', desc: 'Apply inverse changes to staging without committing yet' },
      { token: '-m 1', desc: 'Required when reverting a merge commit (1 = mainline parent)' }
    ],
    quickExample: 'git revert HEAD',
    flags: [
      { flag: '-n / --no-commit', desc: 'Stage the reverted changes so you can combine multiple reverts or edit first.' },
      { flag: '-m <parent-num>', desc: 'Select which parent to keep when reverting a merge commit (usually 1).' },
      { flag: '--no-edit', desc: 'Accept Git’s auto-generated "Revert ..." commit message.' },
      { flag: '--abort', desc: 'Cancel an in-progress revert if conflicts occur.' }
    ],
    examples: [
      {
        title: 'Safely undo a pushed commit on main',
        cmd: 'git revert 7c9d2e1 --no-edit',
        output: '[main b8a7f6e] Revert "Break payment webhook"\n 1 file changed, 2 insertions(+), 14 deletions(-)'
      },
      {
        title: 'Revert a merge commit on main',
        cmd: 'git revert -m 1 f4e5d6c',
        output: '[main 2a3b4c5] Revert "Merge pull request #42"'
      },
      {
        title: 'Combine multiple reverts into a single commit',
        cmd: 'git revert -n a1b2c3d e4f5g6h\ngit commit -m "Revert broken v1.3 experiments"',
        output: '[main 9c8d7e6] Revert broken v1.3 experiments'
      },
      {
        title: 'Undo the very latest pushed commit quickly',
        cmd: 'git revert HEAD --no-edit',
        output: '[main 4f5e6d7] Revert "Update API retry timeout"'
      }
    ],
    tips: [
      'Rule of thumb: Local/private history? `reset` or `rebase`. Already pushed/shared? Always `revert`.'
    ],
    pitfalls: [
      'Reverting a merge commit removes its changes from `main` — if you later re-merge the same branch, you must revert the revert first!'
    ],
    undo: 'You can literally `git revert <revert-commit-hash>` to bring the original changes back.',
    related: ['git-reset', 'git-merge', 'git-log', 'git-cherry-pick'],
    keywords: ['undo pushed', 'safe undo', 'rollback', 'inverse commit', 'main']
  },
  {
    id: 'git-stash',
    name: 'git stash',
    level: 'intermediate',
    category: 'Stashing & Patching',
    safety: 'safe',
    areas: ['working', 'staging', 'stash'],
    summary: 'Temporarily shelve uncommitted changes so you can switch tasks cleanly.',
    description: 'Saves your dirty working directory and staging area onto a hidden stack (like a clipboard for unfinished work) and restores a clean working tree. Once you finish your urgent hotfix or branch switch, pop your stash back.',
    syntax: 'git stash [push -m "<msg>" | list | pop | apply | drop]',
    syntaxTokens: [
      { token: 'push -m', desc: 'Save current changes with a helpful description' },
      { token: 'pop', desc: 'Reapply the latest stash and remove it from the stack' },
      { token: 'apply', desc: 'Reapply a stash but keep it in the stack' }
    ],
    quickExample: 'git stash push -m "WIP: dashboard filters"',
    flags: [
      { flag: 'push -m "<msg>"', desc: 'Create a labeled stash entry.' },
      { flag: '-u / --include-untracked', desc: 'Also stash brand-new untracked files.' },
      { flag: '-p / --patch', desc: 'Interactively stash only selected hunks.' },
      { flag: 'list', desc: 'List all saved stashes (stash@{0}, stash@{1}, ...).' },
      { flag: 'pop / apply', desc: 'Restore latest stash (pop deletes it; apply keeps it).' },
      { flag: 'drop stash@{n}', desc: 'Delete a specific stash entry.' }
    ],
    examples: [
      {
        title: 'Save unfinished work including new files, then inspect',
        cmd: 'git stash push -u -m "WIP: invoice PDF"\ngit stash list',
        output: 'Saved working directory and index state On feature/pdf: WIP: invoice PDF\nstash@{0}: On feature/pdf: WIP: invoice PDF'
      },
      {
        title: 'Restore stashed work onto your branch',
        cmd: 'git stash pop',
        output: 'On branch feature/pdf\nChanges not staged for commit:\n\tmodified:   pdf.js\nDropped refs/stash@{0} (4c2a1f9...)'
      },
      {
        title: 'Preview what is inside a stash before applying it',
        cmd: 'git stash show -p stash@{0}',
        output: 'diff --git a/pdf.js b/pdf.js\n@@ -4,1 +4,2 @@\n+export const pageSize = "A4";'
      },
      {
        title: 'Turn a stash into a brand-new branch cleanly',
        cmd: 'git stash branch feature/from-stash stash@{0}',
        output: "Switched to a new branch 'feature/from-stash'\nDropped stash@{0}"
      }
    ],
    tips: [
      'Always use `-m "label"` so you don’t end up with five mysterious `WIP on main` stashes.',
      'Use `git stash show -p stash@{0}` to preview what’s inside a stash before applying it.',
      'Create a branch straight from a stash with `git stash branch new-branch stash@{0}` if popping causes conflicts.'
    ],
    pitfalls: [
      'Forgetting `-u` leaves newly created untracked files sitting in your working directory.'
    ],
    undo: 'Even after `git stash drop`, you can often find dangling stash commits using `git fsck --unreachable`.',
    related: ['git-switch', 'git-worktree', 'git-pull', 'git-restore'],
    keywords: ['shelve', 'temporary', 'save wip', 'hotfix', 'pop', 'apply']
  },
  {
    id: 'git-tag',
    name: 'git tag',
    level: 'intermediate',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local', 'remote'],
    summary: 'Mark important commits (like v1.0.0 releases) with permanent labels.',
    description: 'Tags pin human-readable names to specific commits. Unlike branches, tags don’t move as new commits are added. Annotated tags (-a) store tagger name, date, and message and are recommended for software releases.',
    syntax: 'git tag [-a <tag> -m "<msg>"] | [-d <tag>] | [-l]',
    syntaxTokens: [
      { token: '-a <tag>', desc: 'Create an annotated tag object (recommended for releases)' },
      { token: '-m "<msg>"', desc: 'Release note or annotation message' },
      { token: '-d <tag>', desc: 'Delete a local tag' }
    ],
    quickExample: 'git tag -a v1.2.0 -m "Release version 1.2.0"',
    flags: [
      { flag: '-a <name>', desc: 'Create an annotated tag (recommended over lightweight tags).' },
      { flag: '-m "<msg>"', desc: 'Provide the tag annotation message inline.' },
      { flag: '-l "<pattern>"', desc: 'List tags matching a wildcard (e.g. "v2.*").' },
      { flag: '-d <name>', desc: 'Delete a tag locally.' },
      { flag: '--sort=-v:refname', desc: 'List semantic version tags newest-first.' }
    ],
    examples: [
      {
        title: 'Create an annotated release tag and push it',
        cmd: 'git tag -a v2.0.0 -m "Major v2 redesign"\ngit push origin v2.0.0',
        output: 'To github.com:maya/app.git\n * [new tag]         v2.0.0 -> v2.0.0'
      },
      {
        title: 'List version tags in descending order',
        cmd: 'git tag --sort=-v:refname',
        output: 'v2.0.0\nv1.4.1\nv1.4.0\nv1.0.0'
      },
      {
        title: 'Tag an older commit retroactively',
        cmd: 'git tag -a v1.0.1 9a8b7c6 -m "Patch release 1.0.1"',
        output: '(Annotated tag v1.0.1 created at commit 9a8b7c6)'
      },
      {
        title: 'Delete a mistaken tag locally and on remote',
        cmd: 'git tag -d v2.0.0-draft\ngit push origin --delete v2.0.0-draft',
        output: "Deleted tag 'v2.0.0-draft'\n - [deleted]         v2.0.0-draft"
      }
    ],
    tips: [
      'Plain `git push` does NOT push tags! Push a single tag with `git push origin v2.0.0` or all with `git push --tags`.'
    ],
    pitfalls: [
      'Avoid moving/force-updating a release tag after others downloaded it — tag a patch release (`v2.0.1`) instead.'
    ],
    undo: 'Delete locally with `git tag -d v2.0.0` and on remote with `git push origin --delete v2.0.0`.',
    related: ['git-describe', 'git-push', 'git-show', 'git-archive'],
    keywords: ['release', 'version', 'semver', 'milestone', 'bookmark commit']
  },
  {
    id: 'git-show',
    name: 'git show',
    level: 'intermediate',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local'],
    summary: 'Display full metadata and diff for any commit, tag, or Git object.',
    description: 'Inspects a single commit (defaults to HEAD), showing author, date, full message, and patch diff. You can also use it to print the exact contents of any file at an older commit using `<commit>:<path>`.',
    syntax: 'git show [<commit> | <tag> | <commit>:<file>]',
    syntaxTokens: [
      { token: '<commit>', desc: 'Commit SHA, branch, or relative ref like HEAD~2' },
      { token: '<commit>:<file>', desc: 'Read a file’s exact contents at that commit' }
    ],
    quickExample: 'git show HEAD',
    flags: [
      { flag: '--stat', desc: 'Show summary of modified files instead of full diff.' },
      { flag: '--name-only', desc: 'List only the paths changed in that commit.' },
      { flag: '-s / --no-patch', desc: 'Display commit metadata and message without the diff.' },
      { flag: '--pretty=fuller', desc: 'Show both author and committer dates.' }
    ],
    examples: [
      {
        title: 'Inspect the latest commit quickly',
        cmd: 'git show --stat HEAD',
        output: 'commit e4f5g6h (HEAD -> main)\nAuthor: Maya Patel <maya@example.com>\nDate:   Thu Dec 26 08:10:00 2026\n\n    Add mobile drawer transitions\n\n styles.css | 28 ++++++++++++++++++++--------\n 1 file changed, 20 insertions(+), 8 deletions(-)'
      },
      {
        title: 'Print a file as it existed 3 commits ago',
        cmd: 'git show HEAD~3:package.json',
        output: '{\n  "name": "git-for-all",\n  "version": "0.9.0"\n}'
      },
      {
        title: 'View only the commit message and metadata (no diff)',
        cmd: 'git show -s --pretty=fuller e4f5g6h',
        output: 'commit e4f5g6h\nAuthor:     Maya Patel\nAuthorDate: Thu Dec 26 08:10:00 2026\nCommit:     Maya Patel\n\n    Add mobile drawer transitions'
      },
      {
        title: 'List just the filenames touched by a release tag',
        cmd: 'git show --name-only --pretty="" v1.2.0',
        output: 'index.html\njs/app.js\nstyles.css'
      }
    ],
    tips: [
      'Pipe `git show HEAD~3:src/app.js > old-app.js` to compare or copy an old file without switching branches.'
    ],
    pitfalls: [
      'Remember the colon `:` between commit and path has NO spaces (`HEAD:index.html`).'
    ],
    undo: 'Read-only command — never changes repository state.',
    related: ['git-log', 'git-diff', 'git-cat-file', 'git-tag'],
    keywords: ['inspect', 'view commit', 'old file', 'patch', 'details']
  },
  {
    id: 'git-rm',
    name: 'git rm',
    level: 'intermediate',
    category: 'Snapshotting',
    safety: 'caution',
    areas: ['working', 'staging'],
    summary: 'Delete a tracked file or stop tracking it while keeping it on disk.',
    description: 'Removes files from Git’s staging area and (by default) also deletes them from your working directory. With --cached, it untrack files (like an accidentally committed .env or dist folder) without deleting your local copy.',
    syntax: 'git rm [--cached] [-r] <file|dir>...',
    syntaxTokens: [
      { token: '--cached', desc: 'Untrack from Git ONLY — keep the file safely on your disk' },
      { token: '-r', desc: 'Remove directories recursively' },
      { token: '-f', desc: 'Force removal when file has unstaged modifications' }
    ],
    quickExample: 'git rm --cached .env',
    flags: [
      { flag: '--cached', desc: 'Remove from Git index only; leave your local file untouched.' },
      { flag: '-r', desc: 'Allow recursive removal of folders.' },
      { flag: '-n / --dry-run', desc: 'Preview which files would be removed.' },
      { flag: '-f / --force', desc: 'Override safety check for files with local modifications.' }
    ],
    examples: [
      {
        title: 'Stop tracking a secret .env file without deleting it locally',
        cmd: 'echo ".env" >> .gitignore\ngit rm --cached .env\ngit commit -m "Stop tracking .env"',
        output: "rm '.env'\n[main 6b7c8d9] Stop tracking .env"
      },
      {
        title: 'Preview removing an unused directory',
        cmd: 'git rm -r -n legacy/',
        output: "rm 'legacy/old.js'\nrm 'legacy/helper.js'"
      },
      {
        title: 'Untrack an entire accidentally committed build folder',
        cmd: 'echo "dist/" >> .gitignore\ngit rm -r --cached dist/',
        output: "rm 'dist/app.min.js'\nrm 'dist/styles.min.css'"
      },
      {
        title: 'Delete a tracked file both from Git and disk',
        cmd: 'git rm deprecated-api.js\ngit commit -m "Remove deprecated API helper"',
        output: "rm 'deprecated-api.js'\n[main 1f2e3d4] Remove deprecated API helper"
      }
    ],
    tips: [
      'Always add the pattern to `.gitignore` when using `git rm --cached`, otherwise it shows up as untracked immediately.'
    ],
    pitfalls: [
      'Without `--cached`, `git rm` deletes the file from your disk as well.',
      'Removing a secret with `git rm --cached` does NOT erase it from past commits — rotate exposed credentials and use `git filter-repo` if needed.'
    ],
    undo: 'Before committing: `git restore --staged <file>` and `git restore <file>`.',
    related: ['git-mv', 'git-clean', 'git-filter-repo', 'git-restore'],
    keywords: ['delete', 'remove', 'untrack', 'cached', 'gitignore']
  },
  {
    id: 'git-mv',
    name: 'git mv',
    level: 'intermediate',
    category: 'Snapshotting',
    safety: 'safe',
    areas: ['working', 'staging'],
    summary: 'Move or rename a tracked file/folder and stage the change in one step.',
    description: 'Renames or relocates a file on disk and immediately stages the deletion of the old path and addition of the new path. Git automatically detects the rename and keeps its history traceable with `git log --follow`.',
    syntax: 'git mv <source> <destination>',
    syntaxTokens: [
      { token: '<source>', desc: 'Current path of the tracked file or directory' },
      { token: '<destination>', desc: 'New filename or destination directory' }
    ],
    quickExample: 'git mv old-name.js new-name.js',
    flags: [
      { flag: '-f / --force', desc: 'Allow renaming even if the destination already exists.' },
      { flag: '-n / --dry-run', desc: 'Show what would be moved without moving it.' },
      { flag: '-v / --verbose', desc: 'Report names of moved files.' }
    ],
    examples: [
      {
        title: 'Rename a file and fix case sensitivity (macOS/Windows)',
        cmd: 'git mv header.js Header.js',
        output: '(Rename staged — verify with git status)'
      },
      {
        title: 'Move a file into a subdirectory',
        cmd: 'git mv styles.css css/styles.css',
        output: '(Moved and staged automatically)'
      },
      {
        title: 'Preview moving multiple files with dry run',
        cmd: 'git mv -n *.test.js tests/',
        output: 'Checking rename of \'app.test.js\' to \'tests/app.test.js\'\nRenaming app.test.js to tests/app.test.js'
      },
      {
        title: 'Rename an entire folder',
        cmd: 'git mv components ui-components',
        output: '(All tracked files inside staged under ui-components/)'
      }
    ],
    tips: [
      'On case-insensitive filesystems (macOS/Windows), `git mv file.js File.js` works cleanly where plain `mv` can confuse Git.'
    ],
    pitfalls: [
      'Don’t combine a big rename and big code edits inside the same commit — Git’s rename detection works best when moves are committed separately.'
    ],
    undo: 'Just run `git mv <destination> <source>` to rename it right back.',
    related: ['git-rm', 'git-log', 'git-status'],
    keywords: ['rename', 'move', 'relocate', 'case sensitive']
  },
  {
    id: 'git-clean',
    name: 'git clean',
    level: 'intermediate',
    category: 'Undoing & Recovery',
    safety: 'destructive',
    areas: ['working'],
    summary: 'Delete untracked files and folders from your working directory.',
    description: 'Removes files that Git is NOT tracking (such as stray build outputs, temp logs, or failed generators). Because untracked files were never committed, deletions are PERMANENT — always run with -n (dry run) first!',
    syntax: 'git clean -n [-f] [-d] [-x]',
    syntaxTokens: [
      { token: '-n', desc: 'Dry run: preview every file that would be deleted' },
      { token: '-f', desc: 'Force: actually perform the deletion' },
      { token: '-d', desc: 'Include untracked directories too' },
      { token: '-x', desc: 'Also delete .gitignore’d files (like node_modules!)' }
    ],
    quickExample: 'git clean -nd',
    flags: [
      { flag: '-n / --dry-run', desc: 'ALWAYS run first to preview deletions safely.' },
      { flag: '-f / --force', desc: 'Required to actually delete files.' },
      { flag: '-d', desc: 'Also remove untracked directories.' },
      { flag: '-i / --interactive', desc: 'Interactive menu to pick or filter what gets deleted.' },
      { flag: '-x', desc: 'Delete ignored files too (e.g. .env, dist/, node_modules/).' }
    ],
    examples: [
      {
        title: 'Safe dry-run preview first',
        cmd: 'git clean -nd',
        output: 'Would remove debug.log\nWould remove temp-assets/'
      },
      {
        title: 'Execute after confirming the preview',
        cmd: 'git clean -fd',
        output: 'Removing debug.log\nRemoving temp-assets/'
      },
      {
        title: 'Interactively choose which untracked files to keep/delete',
        cmd: 'git clean -di',
        output: 'Would remove the following items:\n  debug.log  notes.txt\n*** Commands ***\n    1: clean   2: filter by pattern   3: select by numbers   4: quit'
      },
      {
        title: 'Preview cleaning ignored build outputs too (be careful!)',
        cmd: 'git clean -ndx',
        output: 'Would remove dist/\nWould remove coverage/\nWould remove .env'
      }
    ],
    tips: [
      'Build the muscle memory: type `git clean -nd`, inspect the list, then replace `n` with `f`.'
    ],
    pitfalls: [
      '`git clean -fdx` will wipe your `.env` secrets and `node_modules/` instantly — use with extreme care.',
      'Files deleted by `git clean` do NOT go to the Trash or Recycle Bin.'
    ],
    undo: 'Irreversible — Git never stored untracked files, so there is no undo or reflog recovery.',
    related: ['git-restore', 'git-reset', 'git-stash'],
    keywords: ['delete untracked', 'cleanup', 'wipe', 'remove junk', 'dry run']
  },
  {
    id: 'git-cherry-pick',
    name: 'git cherry-pick',
    level: 'intermediate',
    category: 'Branching & Merging',
    safety: 'caution',
    areas: ['local', 'working'],
    summary: 'Apply one or more specific commits from another branch onto your current branch.',
    description: 'Copies the diff of a chosen commit and creates a NEW commit (with a new SHA hash) on top of your current HEAD. Super handy for backporting a hotfix from main into a release branch without merging everything else.',
    syntax: 'git cherry-pick [--no-commit] <commit>...',
    syntaxTokens: [
      { token: '<commit>...', desc: 'One or more commit hashes (or A^..B range)' },
      { token: '-n / --no-commit', desc: 'Apply changes to staging without committing yet' },
      { token: '-x', desc: 'Append "(cherry picked from commit ...)" to the message' }
    ],
    quickExample: 'git cherry-pick a1b2c3d',
    flags: [
      { flag: '-n / --no-commit', desc: 'Apply the commit’s changes to staging without creating a commit.' },
      { flag: '-x', desc: 'Record the source commit hash inside the new commit message (great for release branches).' },
      { flag: '--continue / --abort', desc: 'Continue or cancel if cherry-pick triggers a merge conflict.' }
    ],
    examples: [
      {
        title: 'Backport a bugfix commit onto a release branch',
        cmd: 'git switch release/v1.4\ngit cherry-pick -x 9f8e7d6',
        output: '[release/v1.4 3c4d5e6] Fix Safari date parsing\n 1 file changed, 3 insertions(+), 1 deletion(-)'
      },
      {
        title: 'Cherry-pick a range of commits without committing yet',
        cmd: 'git cherry-pick -n a1b2c3d^..e4f5g6h',
        output: '(All changes staged together — ready for one commit)'
      },
      {
        title: 'Grab multiple non-adjacent commits at once',
        cmd: 'git cherry-pick c1d2e3f 9f8e7d6',
        output: '[release/v2 4a5b6c7] Fix null pointer\n[release/v2 8d9e0f1] Patch CSV export'
      },
      {
        title: 'Cancel a cherry-pick cleanly after conflicts',
        cmd: 'git cherry-pick --abort',
        output: '(Working directory restored to pre-cherry-pick state)'
      }
    ],
    tips: [
      'Use `-x` when backporting fixes so future readers know exactly where the commit originated.'
    ],
    pitfalls: [
      'Cherry-picking creates a duplicate commit with a different SHA, which can cause confusing diffs when branches are later merged normally.'
    ],
    undo: 'During conflict: `git cherry-pick --abort`. After commit: `git reset --hard HEAD~1` (if not pushed).',
    related: ['git-rebase', 'git-merge', 'git-revert', 'git-log'],
    keywords: ['copy commit', 'single commit', 'backport', 'hotfix', 'apply commit']
  },
  {
    id: 'git-rebase',
    name: 'git rebase',
    level: 'intermediate',
    category: 'Branching & Merging',
    safety: 'caution',
    areas: ['local', 'working'],
    summary: 'Replay your branch’s commits on top of another branch for a linear history.',
    description: 'Lifts the commits unique to your current branch and re-applies them one by one onto the tip of a target branch (like main). Unlike merge, it avoids extra merge commits and creates a clean straight-line history — but rewrites your commit SHAs.',
    syntax: 'git rebase <base-branch> | --continue | --abort',
    syntaxTokens: [
      { token: '<base-branch>', desc: 'Branch to move your commits on top of (e.g. main)' },
      { token: '--continue', desc: 'Resume rebasing after resolving a conflict' },
      { token: '--abort', desc: 'Cancel and restore the branch to its exact pre-rebase state' }
    ],
    quickExample: 'git rebase main',
    flags: [
      { flag: '-i / --interactive', desc: 'Open interactive editor to squash, reorder, or edit commits (see Advanced).' },
      { flag: '--continue', desc: 'Proceed to next commit after staging conflict resolutions.' },
      { flag: '--abort', desc: 'Safely bail out and undo the in-progress rebase.' },
      { flag: '--skip', desc: 'Skip the current conflicting commit and move on.' },
      { flag: '--autostash', desc: 'Automatically stash uncommitted work before rebasing and pop afterward.' },
      { flag: '--onto <new> <old> <branch>', desc: 'Transplant a subset of commits onto a different base branch.' }
    ],
    examples: [
      {
        title: 'Update your feature branch with latest main',
        cmd: 'git fetch origin\ngit switch feature/search\ngit rebase origin/main',
        output: 'Successfully rebased and updated refs/heads/feature/search.'
      },
      {
        title: 'Resolve conflict during rebase and continue',
        cmd: 'git add conflicted-file.js\ngit rebase --continue',
        output: '[detached HEAD 4e5f6a7] Add search highlight\nSuccessfully rebased and updated refs/heads/feature/search.'
      },
      {
        title: 'Rebase safely even with uncommitted edits (autostash)',
        cmd: 'git rebase --autostash origin/main',
        output: 'Created autostash: 7c8d9e0\nSuccessfully rebased and updated refs/heads/feature/ui.\nApplied autostash.'
      },
      {
        title: 'Transplant a sub-branch directly onto main with --onto',
        cmd: 'git rebase --onto main feature/old feature/new',
        output: 'Successfully rebased and updated refs/heads/feature/new.'
      }
    ],
    tips: [
      'Golden Rule of Rebase: **never rebase commits that others are actively basing work on** (like `main`).',
      'After rebasing your own pushed PR branch, update it safely with `git push --force-with-lease`.'
    ],
    pitfalls: [
      'In a rebase conflict, "ours/HEAD" is the *base branch* and "theirs" is *your commit* — the opposite of merge!'
    ],
    undo: 'In progress: `git rebase --abort`. After finishing: `git reflog` shows `ORIG_HEAD` — run `git reset --hard ORIG_HEAD`.',
    related: ['git-rebase-i', 'git-merge', 'git-push', 'git-reflog', 'git-rerere'],
    keywords: ['linear history', 'replay', 'update branch', 'onto', 'rewrite']
  },
  {
    id: 'git-blame',
    name: 'git blame',
    level: 'intermediate',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local'],
    summary: 'See which commit, author, and date last modified every single line of a file.',
    description: 'Annotates each line of a file with the commit SHA, author name, and timestamp that last touched it. Essential for finding *why* a weird line exists before you refactor or delete it.',
    syntax: 'git blame [-L <start>,<end>] [-w] <file>',
    syntaxTokens: [
      { token: '-L <start>,<end>', desc: 'Inspect only a specific line range (e.g. -L 20,45)' },
      { token: '-w', desc: 'Ignore whitespace-only reformatting commits' },
      { token: '<file>', desc: 'Path to the file to inspect' }
    ],
    quickExample: 'git blame -L 10,30 src/app.js',
    flags: [
      { flag: '-L <start>,<end>', desc: 'Limit blame output to a line range or function name.' },
      { flag: '-w', desc: 'Ignore whitespace/indentation changes.' },
      { flag: '-C / -M', desc: 'Detect lines copied or moved from other files/locations.' },
      { flag: '-e', desc: 'Show author email instead of name.' }
    ],
    examples: [
      {
        title: 'Inspect lines 15–22 ignoring formatting commits',
        cmd: 'git blame -w -L 15,22 src/auth.js',
        output: '7c9d2e1a (Maya Patel 2026-10-12 14:22) if (token.expired) {\n4a1b8f0c (Sam Lee    2026-11-03 09:05)   return refreshSession();\n7c9d2e1a (Maya Patel 2026-10-12 14:22) }'
      },
      {
        title: 'Blame a specific JavaScript function by name',
        cmd: 'git blame -L :calculateTax src/billing.js',
        output: '5e6f7a8b (Elena Ortiz 2026-09-18) function calculateTax(amount) {\n5e6f7a8b (Elena Ortiz 2026-09-18)   return amount * 0.18;'
      },
      {
        title: 'Detect lines copied or moved from another file',
        cmd: 'git blame -C -M -L 1,25 src/utils.js',
        output: '2a3b4c5d src/legacy.js (Sam Lee 2025-11-02) export function slugify(s) {'
      },
      {
        title: 'Inspect a file as it was on another branch or commit',
        cmd: 'git blame v1.0.0 -- index.html',
        output: 'a1b2c3d4 (Maya Patel 2026-08-01) <!DOCTYPE html>'
      }
    ],
    tips: [
      'Pass the commit hash from `git blame` directly into `git show <hash>` to read the full story and commit message!',
      'Configure `.git-blame-ignore-revs` to hide repo-wide Prettier/lint formatting commits.'
    ],
    pitfalls: [
      'Despite its name, `git blame` is for finding *context*, not pointing fingers.'
    ],
    undo: 'Read-only command — safe to run anytime.',
    related: ['git-log', 'git-show', 'git-grep', 'git-bisect'],
    keywords: ['author', 'line history', 'who wrote', 'annotate', 'context']
  },
  {
    id: 'git-shortlog',
    name: 'git shortlog',
    level: 'intermediate',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local'],
    summary: 'Summarize commit counts and commit titles grouped by author.',
    description: 'Transforms `git log` into a clean contributor summary — ideal for release changelogs, contribution reports, or checking who has been working in a specific directory.',
    syntax: 'git shortlog [-sn] [--no-merges] [<range>]',
    syntaxTokens: [
      { token: '-s', desc: 'Summary only: suppress commit messages, show counts' },
      { token: '-n', desc: 'Sort authors by number of commits (highest first)' },
      { token: '--no-merges', desc: 'Exclude merge commits from counts' }
    ],
    quickExample: 'git shortlog -sn --no-merges',
    flags: [
      { flag: '-s / --summary', desc: 'Show only commit counts per author.' },
      { flag: '-n / --numbered', desc: 'Sort output by number of commits descending.' },
      { flag: '-e / --email', desc: 'Display author emails alongside names.' },
      { flag: '--no-merges', desc: 'Exclude merge commits for cleaner stats.' },
      { flag: '--since="1 month ago"', desc: 'Limit summary to a time window.' }
    ],
    examples: [
      {
        title: 'Contributor leaderboard without merge commits',
        cmd: 'git shortlog -sn --no-merges',
        output: '   142\tMaya Patel\n    87\tSam Lee\n    34\tElena Ortiz'
      },
      {
        title: 'Generate release notes since last tag',
        cmd: 'git shortlog --no-merges v1.1.0..HEAD',
        output: 'Maya Patel (3):\n      Add mobile bottom nav\n      Fix dark mode contrast\n      Add keyboard search shortcut'
      },
      {
        title: 'Show contributors with email addresses in the last month',
        cmd: 'git shortlog -sne --since="1 month ago" HEAD',
        output: '    28\tMaya Patel <maya@example.com>\n    14\tSam Lee <sam@example.com>'
      },
      {
        title: 'See top contributors for a specific folder only',
        cmd: 'git shortlog -sn --no-merges HEAD -- js/',
        output: '    52\tMaya Patel\n    19\tElena Ortiz'
      }
    ],
    tips: [
      'Use a `.mailmap` file at repo root to merge duplicate author names/emails belonging to the same person.'
    ],
    pitfalls: [
      'Running `git shortlog` with no range inside a non-interactive script can wait on stdin; pass `HEAD` explicitly (`git shortlog -sn HEAD`).'
    ],
    undo: 'Read-only command.',
    related: ['git-log', 'git-describe', 'git-tag'],
    keywords: ['contributors', 'stats', 'summary', 'changelog', 'count commits']
  },
  {
    id: 'git-describe',
    name: 'git describe',
    level: 'intermediate',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['local'],
    summary: 'Generate a human-readable version string based on the nearest reachable tag.',
    description: 'Finds the most recent tag reachable from a commit and formats a build identifier showing the tag name, how many commits have happened since, and the abbreviated commit hash (e.g. `v1.2.0-4-g8f9a1b2`).',
    syntax: 'git describe --tags [--always] [--dirty]',
    syntaxTokens: [
      { token: '--tags', desc: 'Include lightweight tags (default only uses annotated tags)' },
      { token: '--always', desc: 'Fall back to short commit hash if no tags exist' },
      { token: '--dirty', desc: 'Append "-dirty" if working tree has uncommitted edits' }
    ],
    quickExample: 'git describe --tags --always --dirty',
    flags: [
      { flag: '--tags', desc: 'Use any tag, not just annotated release tags.' },
      { flag: '--always', desc: 'Show abbreviated commit hash when no tag is found.' },
      { flag: '--dirty', desc: 'Append `-dirty` when local uncommitted changes exist.' },
      { flag: '--abbrev=0', desc: 'Print only the nearest tag name itself.' }
    ],
    examples: [
      {
        title: 'Generate a unique build version string in CI',
        cmd: 'git describe --tags --dirty',
        output: 'v1.2.0-4-g8f9a1b2'
      },
      {
        title: 'Print only the nearest tag name cleanly',
        cmd: 'git describe --tags --abbrev=0',
        output: 'v1.2.0'
      },
      {
        title: 'Safe fallback to short SHA when repo has no tags yet',
        cmd: 'git describe --tags --always',
        output: '8f9a1b2'
      },
      {
        title: 'Describe an older commit or branch',
        cmd: 'git describe --tags origin/release-1.x',
        output: 'v1.1.3-2-gc4d5e6f'
      }
    ],
    tips: [
      'Output `v1.2.0-4-g8f9a1b2` means: 4 commits ahead of tag `v1.2.0`, at commit `8f9a1b2` (the `g` stands for Git!).'
    ],
    pitfalls: [
      'Fails with exit code 128 in shallow clones (`--depth 1`) if no tag is reachable without `--always`.'
    ],
    undo: 'Read-only command.',
    related: ['git-tag', 'git-rev-parse', 'git-shortlog'],
    keywords: ['version', 'build number', 'nearest tag', 'ci', 'release']
  },
  {
    id: 'git-archive',
    name: 'git archive',
    level: 'intermediate',
    category: 'Stashing & Patching',
    safety: 'safe',
    areas: ['local'],
    summary: 'Export a clean .zip or .tar.gz snapshot of a commit without the .git folder.',
    description: 'Packages the tracked files at any branch, tag, or commit into an archive file. Unlike zipping your folder manually, it automatically excludes `.git`, untracked scratch files, and `.gitignore` items.',
    syntax: 'git archive --format=<zip|tar.gz> -o <file> <ref>',
    syntaxTokens: [
      { token: '--format=zip', desc: 'Output archive type (zip, tar, tar.gz)' },
      { token: '-o <file>', desc: 'Destination output filename' },
      { token: '<ref>', desc: 'Branch, tag, or commit to package (e.g. HEAD or v1.2.0)' }
    ],
    quickExample: 'git archive --format=zip -o release.zip HEAD',
    flags: [
      { flag: '-o / --output <file>', desc: 'Write archive to the specified file path.' },
      { flag: '--format=<fmt>', desc: 'Choose zip, tar, or tar.gz (inferred from -o extension).' },
      { flag: '--prefix=<dir>/', desc: 'Wrap archived files inside a top-level folder.' }
    ],
    examples: [
      {
        title: 'Export a clean zip of tag v2.0.0 wrapped in a folder',
        cmd: 'git archive --prefix=my-app-2.0/ -o my-app-v2.0.zip v2.0.0',
        output: '(Created clean my-app-v2.0.zip without .git or untracked files)'
      },
      {
        title: 'Create a gzipped tarball of HEAD',
        cmd: 'git archive --format=tar.gz -o dist-source.tar.gz HEAD',
        output: '(Created dist-source.tar.gz containing all tracked files)'
      },
      {
        title: 'Export only a single subdirectory (e.g. docs/)',
        cmd: 'git archive -o docs.zip HEAD:docs/',
        output: '(Created docs.zip containing only the docs/ directory)'
      },
      {
        title: 'Pipe directly into tar to unpack in another folder',
        cmd: 'git archive HEAD | tar -x -C /tmp/deploy-build',
        output: '(Extracted clean HEAD snapshot straight into /tmp/deploy-build)'
      }
    ],
    tips: [
      'Use `export-ignore` inside `.gitattributes` to exclude tests or docs from release archives automatically.'
    ],
    pitfalls: [
      'Only includes *committed* tracked files — uncommitted local edits won’t be packaged.'
    ],
    undo: 'Safe — simply delete the generated archive file.',
    related: ['git-tag', 'git-bundle', 'git-describe'],
    keywords: ['export', 'zip', 'tar', 'package', 'release artifact', 'clean copy']
  },
  {
    id: 'git-grep',
    name: 'git grep',
    level: 'intermediate',
    category: 'History & Inspection',
    safety: 'safe',
    areas: ['working', 'local'],
    summary: 'Blazingly fast text/regex search across tracked files or any past commit.',
    description: 'Searches only Git-tracked files (automatically skipping `node_modules/`, `.git/`, and ignored artifacts). Even better, it can search directly inside old branches, tags, or commits without checking them out.',
    syntax: 'git grep [-n] [-i] "<pattern>" [<ref>]',
    syntaxTokens: [
      { token: '-n', desc: 'Show line numbers next to matches' },
      { token: '-i', desc: 'Case-insensitive search' },
      { token: '<ref>', desc: 'Optional commit/branch/tag to search inside' }
    ],
    quickExample: 'git grep -ni "TODO"',
    flags: [
      { flag: '-n / --line-number', desc: 'Print line numbers for each match.' },
      { flag: '-i / --ignore-case', desc: 'Match ignoring uppercase/lowercase.' },
      { flag: '-l / --files-with-matches', desc: 'Print only filenames containing matches.' },
      { flag: '-E / --extended-regexp', desc: 'Use extended regular expressions.' },
      { flag: '-C <num>', desc: 'Show N lines of context around each match.' }
    ],
    examples: [
      {
        title: 'Find every case-insensitive TODO with line numbers',
        cmd: 'git grep -ni "TODO"',
        output: 'src/api.js:44:  // TODO: add retry backoff\nsrc/ui.js:112:  // todo: localize toast message'
      },
      {
        title: 'Search inside an old release tag without switching branches',
        cmd: 'git grep -n "apiEndpoint" v1.0.0',
        output: 'v1.0.0:config.js:8:export const apiEndpoint = "/v1";'
      },
      {
        title: 'List only matching filenames inside src/',
        cmd: 'git grep -l "localStorage" -- "src/*.js"',
        output: 'src/state.js\nsrc/theme.js'
      },
      {
        title: 'Search with 2 lines of surrounding context using regex',
        cmd: 'git grep -n -E -C 2 "fetch\\(.*api"',
        output: 'src/api.js-12-export async function load() {\nsrc/api.js:13:  const res = await fetch("/api/items");\nsrc/api.js-14-  return res.json();'
      }
    ],
    tips: [
      'Combine with `-- "src/*.js"` to narrow results to specific file patterns.'
    ],
    pitfalls: [
      'Does not search untracked or `.gitignore`’d files unless you add `--untracked` or `--no-index`.'
    ],
    undo: 'Read-only command.',
    related: ['git-log', 'git-blame', 'git-show'],
    keywords: ['search code', 'find text', 'regex', 'todo', 'fast search']
  }
];
