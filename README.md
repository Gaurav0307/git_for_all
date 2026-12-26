<div align="center">

<img src="assets/banner.svg" alt="Git For All — Interactive Command Atlas Banner" width="100%" />

<br />

[![Version](https://img.shields.io/badge/VERSION-2.0.0-e05a33?style=for-the-badge)](package.json)
[![Node.js](https://img.shields.io/badge/NODE.JS-%E2%89%A5%2018-16a34a?style=for-the-badge&logo=node.js&logoColor=white)](server.js)
[![PWA Ready](https://img.shields.io/badge/PWA-OFFLINE%20READY-7c3aed?style=for-the-badge&logo=pwa&logoColor=white)](manifest.webmanifest)
[![Zero Dependencies](https://img.shields.io/badge/DEPS-ZERO-0d9488?style=for-the-badge)](package.json)
[![Mobile First](https://img.shields.io/badge/DESIGN-MOBILE%20FIRST-d97706?style=for-the-badge)](styles.css)
[![License: MIT](https://img.shields.io/badge/LICENSE-MIT-2563eb?style=for-the-badge)](package.json)

<br />

**[🚀 Quick Start](#-quick-start)** &nbsp;·&nbsp; **[✨ Features](#-feature-highlights)** &nbsp;·&nbsp; **[🧪 Interactive Lab](#-interactive-lab)** &nbsp;·&nbsp; **[📚 Commands](#-command-atlas)** &nbsp;·&nbsp; **[⌨️ Shortcuts](#%EF%B8%8F-keyboard-shortcuts)** &nbsp;·&nbsp; **[📱 PWA & Server](#-pwa--nodejs-server)** &nbsp;·&nbsp; **[🗂️ Structure](#%EF%B8%8F-project-structure)**

</div>

<br />

<img src="assets/divider.svg" alt="" width="100%" />

## 🌟 Why Git For All?

> **Learning Git shouldn't mean memorizing cryptic flags — or panicking after a bad reset.**

**Git For All** is a fast, zero-build, mobile-first **Progressive Web App** powered by a tiny zero-dependency **Node.js server**. Every command is broken down with **plain-English explanations**, **visual commit graphs**, **interactive flag builders**, **real terminal output**, **safety ratings**, and **how to undo mistakes**.

<div align="center">

```mermaid
flowchart LR
    A["📂 Working Dir<br/><b>Your edited files</b>"]
    B["🧺 Staging Area<br/><b>Ready for snapshot</b>"]
    C["🗂️ Local Repo<br/><b>Committed history</b>"]
    D["☁️ Remote Repo<br/><b>GitHub · GitLab</b>"]

    A -->|"git add"| B
    B -->|"git commit"| C
    C -->|"git push"| D
    D -.->|"git pull / fetch"| C
    C -.->|"git restore / reset"| A

    style A fill:#0f2321,stroke:#2dd4bf,stroke-width:2px,color:#ccfbf1
    style B fill:#241b0c,stroke:#fbbf24,stroke-width:2px,color:#fef3c7
    style C fill:#1c1430,stroke:#a78bfa,stroke-width:2px,color:#ede9fe
    style D fill:#2b140d,stroke:#f0714d,stroke-width:2px,color:#ffedd5
```

</div>

<img src="assets/levels.svg" alt="Beginner 16, Intermediate 16, Advanced 15 Commands" width="100%" />

<br />

<img src="assets/divider.svg" alt="" width="100%" />

## 🚀 Quick Start

No `npm install`, no bundler, no frameworks — just **Node.js 18+**.

```bash
# 1. Start the zero-dependency Node.js server
npm start

# 2. Open in your browser
# → http://127.0.0.1:3000
```

<table>
  <tr>
    <td><strong>🔁 Watch Mode (Dev)</strong></td>
    <td><code>npm run dev</code></td>
    <td>Auto-restarts via <code>node --watch server.js</code></td>
  </tr>
  <tr>
    <td><strong>🌐 Custom Host / Port</strong></td>
    <td><code>HOST=127.0.0.1 PORT=8080 npm start</code></td>
    <td>Configurable via environment variables</td>
  </tr>
  <tr>
    <td><strong>📄 Zero-Server Preview</strong></td>
    <td>Open <code>index.html</code> directly</td>
    <td>Works over <code>file://</code> (PWA & feedback need HTTP)</td>
  </tr>
</table>

<img src="assets/divider.svg" alt="" width="100%" />

## ✨ Feature Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🧭 Smart Command Atlas</h3>
      <p>Search and filter <strong>47 essential commands</strong> by level, category, safety rating (<code>Safe</code> / <code>Caution</code> / <code>Destructive</code>), Git stage, saved bookmarks, or unlearned status.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🪟 Centered Detail Modal</h3>
      <p>Clean, centered pop-up on both desktop and mobile featuring syntax token anatomy, flags table, copyable examples with terminal output, pro tips, pitfalls, undo hints & prev/next navigation.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📊 Before → After SVG Graphs</h3>
      <p>See exactly what happens to commit pointers and SHAs for <code>merge</code>, <code>rebase</code>, <code>rebase -i</code>, <code>reset</code>, <code>revert</code>, and <code>cherry-pick</code>.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🛠️ Interactive Flag Builders</h3>
      <p>Toggle flags live inside detail modals for <code>log</code>, <code>clone</code>, <code>reset</code>, <code>stash</code>, <code>clean</code>, <code>diff</code>, and <code>filter-repo</code> and copy the assembled command.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>⚡ Command Palette (<code>⌘K</code> / <code>/</code>)</h3>
      <p>Spotlight launcher from any tab with keyboard arrow navigation to jump straight to any command, workflow, or Lab tool.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🧠 Quiz v2 + Daily Streak</h3>
      <p><strong>18 real-world scenarios</strong> across <strong>Multiple Choice</strong>, <strong>Type-the-Command</strong> (with synonym & combined short-flag tolerance), and <strong>Review Missed</strong> modes.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🛤️ Learning Path & Deep Links</h3>
      <p>Toggle recommended study ordering per level, share direct links like <code>/?cmd=git-rebase-i</code>, and check <strong>macOS / Linux</strong> vs <strong>Windows</strong> shell notes.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🌓 Themes, Print & Backup</h3>
      <p>OS-aware Dark & Light themes, print-ready <strong>Cheat Sheet PDF</strong> layout, and one-click <strong>JSON Export / Import</strong> for all learned progress & streaks.</p>
    </td>
  </tr>
</table>

<img src="assets/divider.svg" alt="" width="100%" />

## 🧪 Interactive Lab

Five hands-on tools bundled right inside the **Lab** tab:

| Tool | What You Can Do |
| :--- | :--- |
| 🖥️ **Mini Git Sandbox** | Run real commands in an in-memory repo with a **live SVG commit graph**, status pills, quick-try chips, single/double quotes & `↑`/`↓` history |
| 🚑 **Emergency Undo Wizard** | Answer 1–2 quick questions to land on the safest recovery command with one-tap copy & guide link |
| ⚖️ **Side-by-Side Comparisons** | Compare `merge` vs `rebase`, `reset` vs `revert` vs `restore`, `fetch` vs `pull`, `switch`/`restore` vs `checkout` & `stash pop` vs `apply` |
| ⚔️ **Merge Conflict Trainer** | Resolve 3 realistic conflicted files (*Accept Ours*, *Accept Theirs*, *Keep Both*, or custom edit) with live marker checks |
| 🧰 **Tools & Guides** | Live **`.gitignore` Pattern Tester**, **Conventional Commits Builder**, **SSH Key Setup** (Unix & Windows), **Pre-commit Secret Guard Hook** & **Git Aliases Pack** |

<details>
<summary><strong>🎮 Supported Commands in the Mini Git Sandbox</strong> <em>(click to expand)</em></summary>
<br />

```text
git init                 git status                    git add <file|.>
git commit -m "msg"      git log --oneline             git branch [name]
git switch [-c] <name>   git checkout [-b] <name>      git merge <branch>
git rebase <branch>      git reset [--soft|--mixed|--hard] HEAD~1
git revert HEAD          git restore --staged <file>   git stash [list|pop]
git reflog               touch <file>                  ls | clear | help
```

</details>

<img src="assets/divider.svg" alt="" width="100%" />

## 📚 Command Atlas

<details open>
<summary><strong>Browse All 47 Commands by Skill Level</strong></summary>
<br />

<table>
  <thead>
    <tr>
      <th>🟢 Beginner · 16</th>
      <th>🟡 Intermediate · 16</th>
      <th>🟣 Advanced · 15</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td valign="top">
        <code>git config</code><br/>
        <code>git init</code><br/>
        <code>git clone</code><br/>
        <code>git status</code><br/>
        <code>git add</code><br/>
        <code>git commit</code><br/>
        <code>git diff</code><br/>
        <code>git log</code><br/>
        <code>git branch</code><br/>
        <code>git switch</code><br/>
        <code>git checkout</code><br/>
        <code>git merge</code><br/>
        <code>git remote</code><br/>
        <code>git push</code><br/>
        <code>git pull</code><br/>
        <code>git fetch</code>
      </td>
      <td valign="top">
        <code>git restore</code><br/>
        <code>git reset</code><br/>
        <code>git revert</code><br/>
        <code>git stash</code><br/>
        <code>git tag</code><br/>
        <code>git show</code><br/>
        <code>git rm</code><br/>
        <code>git mv</code><br/>
        <code>git clean</code><br/>
        <code>git cherry-pick</code><br/>
        <code>git rebase</code><br/>
        <code>git blame</code><br/>
        <code>git shortlog</code><br/>
        <code>git describe</code><br/>
        <code>git archive</code><br/>
        <code>git grep</code>
      </td>
      <td valign="top">
        <code>git rebase -i</code><br/>
        <code>git reflog</code><br/>
        <code>git bisect</code><br/>
        <code>git worktree</code><br/>
        <code>git submodule</code><br/>
        <code>git filter-repo</code><br/>
        <code>git gc</code><br/>
        <code>git fsck</code><br/>
        <code>git range-diff</code><br/>
        <code>git rerere</code><br/>
        <code>git sparse-checkout</code><br/>
        <code>git notes</code><br/>
        <code>git bundle</code><br/>
        <code>git cat-file</code><br/>
        <code>git rev-parse</code>
      </td>
    </tr>
  </tbody>
</table>

</details>

<details>
<summary><strong>🔀 8 Real-World Step-by-Step Workflows</strong> <em>(click to expand)</em></summary>
<br />

1. **First-Time Project Setup & Push** — From `git init` to your first GitHub/GitLab push
2. **Daily Feature Branch Workflow** — Clean branching, diffing, staging & PR flow
3. **Undo a Commit Safely** — Unstage, amend, `reset --soft` (local) vs `revert` (pushed)
4. **Pause Work for an Urgent Hotfix** — Shelve WIP with `git stash -u` and jump back smoothly
5. **Polish Messy Commits Before PR Review** — `rebase -i`, `range-diff` & `--force-with-lease`
6. **Emergency Rescue: Recover a Lost Commit** — Rescue work with `reflog` & `fsck`
7. **Hunt Down Which Commit Broke Production** — Binary-search bugs in `O(log n)` via `bisect`
8. **Purge an Accidentally Committed Secret** — Rotate first, ignore, then scrub via `filter-repo`

</details>

<img src="assets/divider.svg" alt="" width="100%" />

## ⌨️ Keyboard Shortcuts

| Keys | Action |
| :---: | :--- |
| `/` or `⌘K` / `Ctrl+K` | Open Quick Command Palette from anywhere |
| `↑` / `↓` | Move through Palette matches or Sandbox command history |
| `Enter` | Open selected Command Palette result |
| `←` / `→` | Navigate Previous / Next command inside the detail modal |
| `Esc` | Close active modal, feedback dialog, or Command Palette |

<img src="assets/divider.svg" alt="" width="100%" />

## 📱 PWA & Node.js Server

<div align="center">

![SW Cache](https://img.shields.io/badge/Service%20Worker-git--for--all--v7-6d28d9?style=flat-square)
![Compression](https://img.shields.io/badge/Compression-Brotli%20%2F%20Gzip-0d7a64?style=flat-square)
![ETag](https://img.shields.io/badge/Caching-ETag%20%2F%20304-0284c7?style=flat-square)
![Security](https://img.shields.io/badge/Dotfiles-403%20Blocked-be123c?style=flat-square)

</div>

### Installable Offline-First App
- **Full precaching** via [`sw.js`](sw.js) (`{ cache: 'reload' }`) with safe `event.waitUntil()` background refresh & Google Fonts runtime caching.
- **App manifest** ([`manifest.webmanifest`](manifest.webmanifest)) with `any` & `maskable` PNG icons, Apple touch icon, and **4 quick shortcuts**:
  `/?view=lab` · `/?view=workflows` · `/?view=cheatsheet` · `/?view=quiz`
- **Built-in lifecycle UI:** Install button (`beforeinstallprompt`), **Offline Ready** badge (shown only once active), live offline indicator pill, and update **Reload** banner.

### Server Endpoints ([`server.js`](server.js))

| Method | Route | Behavior |
| :---: | :--- | :--- |
| `GET` | `/` | Serves app shell with `ETag` / `304`, `Brotli`/`Gzip`, and `no-cache` for instant updates |
| `GET` | `/health` | Returns `{ status: "ok", app: "git-for-all", version: "2.0.0", uptime }` |
| `POST` | `/api/feedback` | Validates object JSON, allowlists `type`, caps at `8 KB`, appends to `data/feedback.jsonl` |
| `GET` | `/data/*`, `/server.js`, `/package.json`, `**/.*` | Returns `403 Forbidden` (blocks root and nested dotfiles) |

> **Deploy tip:** Serve behind **HTTPS** on remote domains to unlock full mobile PWA installation prompts (`localhost` and `127.0.0.1` already qualify as secure contexts).

<img src="assets/divider.svg" alt="" width="100%" />

## 🗂️ Project Structure

```text
git_for_all/
├── 📄 index.html                  # Semantic app shell, nav, centered modal & overlays
├── 🎨 styles.css                  # Mobile-first design system, themes & print CSS
├── 🖥️ server.js                   # Zero-dep Node.js server (br/gzip, ETag, feedback API)
├── 📦 package.json                # Scripts & metadata (Node >= 18, zero deps)
├── 📱 manifest.webmanifest        # PWA manifest, adaptive icons & shortcuts
├── ⚙️ sw.js                       # Offline-first Service Worker (git-for-all-v7)
├── 🖼️ assets/
│   ├── banner.svg                 # README hero banner
│   ├── levels.svg                 # Three-tier command summary graphic
│   └── divider.svg                # Gradient section divider
├── 🔷 icons/
│   ├── icon.svg                   # Crisp vector app mark
│   ├── icon-192.png               # Standard PWA icon (192×192)
│   ├── icon-512.png               # Standard PWA icon (512×512)
│   ├── maskable-512.png           # Adaptive maskable icon (512×512)
│   └── apple-touch-icon.png       # iOS home-screen icon (180×180)
└── 🧠 js/
    ├── app.js                     # State, search, modal, palette, quiz & PWA lifecycle
    ├── lab.js                     # Sandbox, Undo Wizard, Compare, Conflicts & Tools
    └── data/
        ├── beginner.js            # 16 Beginner Git commands
        ├── intermediate.js        # 16 Intermediate Git commands
        ├── advanced.js            # 15 Advanced Git commands
        ├── workflows.js           # 8 real-world workflows + 18 quiz scenarios
        └── extras.js              # SVG diagrams, builders, OS notes, conflicts & guides
```

<img src="assets/divider.svg" alt="" width="100%" />

## 🤝 Contributing & Customization

- **Report a typo or suggest a command:** Use the built-in **Feedback** button in the app footer (writes to `data/feedback.jsonl` when running via `npm start`).
- **Add a new command:** Append a command object to [`js/data/beginner.js`](js/data/beginner.js), [`js/data/intermediate.js`](js/data/intermediate.js), or [`js/data/advanced.js`](js/data/advanced.js), add its ID to `GIT_RECOMMENDED_ORDER` in [`js/data/extras.js`](js/data/extras.js), and bump `CACHE_VERSION` in [`sw.js`](sw.js).

<br />

<div align="center">

<img src="assets/divider.svg" alt="" width="100%" />

<br />

### **Happy committing!** 🚀

Made for learners everywhere · Zero dependencies · MIT License

[![Back to Top](https://img.shields.io/badge/%E2%86%91%20Back%20to%20Top-1e293b?style=for-the-badge)](#-why-git-for-all)

</div>
