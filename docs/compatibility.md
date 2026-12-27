# DSH 兼容性核对

本文件按核对时间从新到旧排列。每条记录写明核对对象、一手源码位置、真实宿主证据与未覆盖范围；历史记录不因新版本发布而扩大其验证范围。

## 1.4.0：主题切换与会话/面板交互性能优化（2026-12-27）

核对对象为本机 DSH Desktop 内置 `DSH 0.4.0-rc.1` 真实窗口（`http://127.0.0.1:26431`，新开 headless Chrome 1920×1020 页加载仓库 link 代码）与仓库 `lib/client.js`（UTF-8）。`package.json` 版本 `1.4.0`，部署标记 `48`，`BUILD = "20261227-0055"`，`engines.dsh` 保持 `^0.3.0-rc.1 || ^0.4.0-rc.1`。

### 目标与保留项

- 用户反馈切换主题、长会话中点切会话/工作区/其他面板按键体感卡顿，要求在不改变或破坏现有实现效果的前提下优化，且版本号升级为 1.4.0 开头。
- 保持深浅色视觉、极光/鲸鱼/星座/会话叠鲸动效、默认配置、设置面板保存流程与宿主契约不变；玻璃材质原值保留（深色 `blur(12px)`，浅色 `blur(20px) saturate(1.45)`）。

### 实现

- 全局过渡 `body.dsh-ds-theme-anim *` 改为仅壳层容器（侧栏/主列/右栏、根壳层、对话容器、输入卡片、气泡/代码块、主题与设置按钮）；玻璃/卡片颜色改为 body CSS 变量，取值与 1.3.10 内联颜色逐字一致。
- `applyThemeClass` 暂停 700ms 并改用轻量 `__dshDsRefreshTheme()` → `scheduleShell(false, true, "theme")`，不再触发 deep scan；`requestThemeFlip` 在 `setTheme` 前先暂停 700ms。
- 交互暂停：capture 被动监听 `pointerdown/touchstart`（320ms）与 `wheel`（240ms），不监听键盘；星座暂停时不排 rAF，恢复时由 `resumeTimer` 续跑；极光/鲸鱼共享帧泵同步暂停。
- punch 只扫布局标签并跳过已处理节点，slice 3ms、取消旧任务不再链式重扫；`quickPunch` 读后批写、合并根；`sweepSoon` 4 帧；会话内 `rootObserver` 只判动画面板选择器；主题/浮动按钮与 motion watch 轮询降频并接入 shell-change/resize 事件。

### 验证（headless Chrome 1920×1020，本机 0.4.0-rc.1）

| 检查 | 实测结果 |
| --- | --- |
| 语法/版本/加载 | `node --check` 通过；长会话页面 `#dsh-ds-bg` 部署标记 `48`、`theme` 正常；无 pageerror；首页静止 3s Task 0.568s / Recalc 0.119s |
| 长会话静止 3s | DOM 6,732；Task 0.908s、Script 0.028s、Recalc 0.194s、Layout 0.002s；animTicks 约 30Hz、animRenders 约 60/s；无 long task；scans 8、slow 0 |
| 主题切换（本地模拟，1.6s） | Task 0.786s（旧 2.245s，−65%）；Recalc 0.381s（旧 2.038s，−81%）；long tasks `[69]ms`（旧 `[89,1003,868]ms`）；scans 8→9、deepScans 6→6、slow 0 |
| 主题按钮真实点击（1.6s） | 首次 dark→light：Task 0.798s、Recalc 0.265s、long task `[91]ms`；随后连续点击可 light→dark→light→dark 循环，无 console error；结束时恢复 dark |
| 交互暂停 | `pointerdown` 后 180ms 内 animTicks/animRenders 为 0；结束后 500ms 恢复 16 ticks / 32 renders（约 30Hz） |
| 玻璃与截图 | composer `::before` 深色 blur(12px)、浅色 blur(20px) saturate(1.45)；bannerWrap inline `var(--dsh-ds-glass-bg)`，计算值深色 rgba(13,15,19,0.55)、浅色 rgba(255,255,255,0.1)；侧栏 inline transparent + `var(--dsh-ds-side-border)`；深/浅色首页与长会话截图已目视检查，与旧版一致 |

### 边界与未覆盖

- 旧数据在 DOM 13,406 的长会话采集，新数据在同机新开页面 DOM 6,732 采集，非同规模严格对照；真实点击 1.6s 窗口内仍有 1 次 91ms 长任务（<50ms 目标未达成），残留主要来自宿主重写 body 令牌与 React 更新。
- 未测原生 Windows Desktop 窗口 GPU 帧时间、整机 CPU；未重跑设置保存、鲸跃云澜触发与移动端回归（历史证据保留，不并计为本版实测）。
- 公开分发核验（发布后补记，2026-12-27）：发布提交 `0e7bb029d0dd2febbeac128c0698bf9253750271`、附注标签 `v1.4.0`（tag 对象 `576670ab7b86d72295f737b12ef66895ae6b85b7`）；GitHub [v1.4.0 Release](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.4.0)（id `499353202`）的 5 个附件公开下载 sha256 全部与本地附件一致（tgz 3,585,347 B、zip 3,589,620 B、COMPATIBILITY 108,469 B、性能截图 1,134,028 B、SHA256SUMS 364 B）。npm `Publish to npm` run `52084439466` / job `161048531820` 成功，`1.4.0` 于 `2026-12-27T08:57:27.667Z` 上线且为 `latest`；registry tarball（3,585,296 B，sha256 `0042006f3a8a91849192e6f9df2c6b8540de2c572617abfc6396cee09ace70be`）的 shasum/integrity 校验通过，18 个文件解包 4,020,871 B、`package.json` 为 `1.4.0`、`gitHead` 与发布提交一致，包内文件按 CRLF/LF 归一后与仓库一致，并含 publish v0.1 与 SLSA provenance v1 两条 attestations。镜像仓库已同步至最新 `main`（相较发布提交仅包含 `README.md`、`CHANGELOG.md`、`docs/compatibility.md` 文档修正）且工作区干净；desktop profile 的 link 已实际加载 1.4.0 与仓库一致的客户端。原始报告见 `backups/v1.4.0/public-verification.json`。

## 1.3.10：侧边栏恢复彻底透明（2026-12-27）

核对对象为本机 DSH Desktop 内置 `DeepSeek Harness 0.4.0-rc.1` 真实窗口与仓库 `lib/client.js`（UTF-8）。`package.json` 版本 `1.3.10`，部署标记 `47`，`BUILD = "20261227-0035"`，`engines.dsh` 保持 `^0.3.0-rc.1 || ^0.4.0-rc.1`。

### 问题与根因

- 用户再次反馈侧栏仍有一层明显底色，要求回到 GitHub Releases 中旧版本（1.3.6 及更早）那种彻底透明融入大背景的效果。检查 1.3.6 备份 `docs/preview-conversation-whale-dots.png`：浅色下侧栏无蒙版、无模糊，背景渐变与鲸鱼直接透出，仅有一条右侧细描边。
- 1.3.8/1.3.9 中 `::before` 的 `backdrop-filter: blur(18px) saturate(1.4)` 在 `isolation: isolate` 生效后真正开始工作：`#dsh-ds-bg-dark` 的径向渐变在左缘很暗（`rgb(8,15,24)`），被 18px 模糊抹平后形成一块均匀深色磨砂板，与主区清晰锐利的网格/极光对比明显，视觉上就是「多出来的一层底色」。1.3.6 的模糊因缺少堆叠上下文实际未生效，所以旧版是彻底透明。

### 修复内容

- 删除深色与浅色 `.mP3x-q_sidebarCol::before` 整条规则，并移除侧栏的 `isolation: isolate; z-index: 20`；保留 `background: transparent !important` 与右侧描边（浅色保留高光 `box-shadow`）。
- `apply()` 对侧栏只写 `background: transparent` 与 `border-right-color`，不再设置任何 `backdrop-filter` 或玻璃底色。
- 未改动输入卡片/气泡的玻璃材质，未改动弹窗堆叠与动效。

### 验证与未覆盖范围

- `node --check lib/client.js` 通过；Playwright 本机 GUI 核对 `.mP3x-q_sidebarCol` 计算背景透明、无模糊伪元素、内联透明；与 1.3.6 备份预览视觉一致（侧栏底图直接透出）。未重跑完整设置面板/保存流程交互回归。

### 公开发布核验（2026-12-27）

- **GitHub：** 主提交 `6f22946806e3322b0885e72f6fd0eccb9d879336`、附注标签 `v1.3.10`（`efffd35414833566c4f7305b4ce818560917d6a6`）；Release id `499334494`（`draft: false`、`prerelease: false`），五个附件上传后 GitHub digest 与本地 SHA-256 全部一致：tgz `a909ef03589c83a82b940b85eef823382feaa73e80e1e3c09f39074da3761a64`（3,577,513 字节）、zip `acda9fb87e9fdda75a32d4ac90bba8c49f3ec8b555b2a6837f92af5d8d3bd034`（3,581,691 字节）、COMPATIBILITY `ea7e7049490ea87c58691e0ab6e035b5013daf50e6e6d0efb767da091b0695b1`（103,463 字节）、截图 `4d383d15369ec27689da01bb44015b09c2b8d655ccea28472e24e3ae0f027f3f`（949,711 字节）。
- **npm：** `Publish to npm` run `52081736913`（job `161039905743`，`Publish: success`）；registry 已收录 `1.3.10`，官方 tarball 3,999,152 字节 / 18 文件，SHA-256 `4d54ee3ed4883722265032d8c24e7c0e0f08c02b4e8b52cec1a083ccee85c69d`，`shasum=429f2300691864e5599c11ac581ca812a03bc931`，`integrity=sha512-pBET4+u9IIuqNF5n0JknR4dgCkHlzAZvlgrNa0bo51FDV5hWRqIzSVXzj8IvYqV/6JQdrVahlxQohQUwt2w1WA==`。
- 备份归档于 GitHub 文件夹 `backups/v1.3.10/`（Release 附件、release notes、github-release.json、backup-manifest-1.3.10.txt）。

## 1.3.9：去掉侧边栏残余的半透明底色蒙版（2026-12-27）

核对对象为本机 DSH Desktop 内置 `DeepSeek Harness 0.4.0-rc.1` 真实窗口与仓库 `lib/client.js`（UTF-8）。`package.json` 版本 `1.3.9`，部署标记 `46`，`BUILD = "20261227-0030"`，`engines.dsh` 保持 `^0.3.0-rc.1 || ^0.4.0-rc.1`。

### 问题与根因

- 用户在 `1.3.8` 上仍看到侧栏有一层底色。逐层核对：`.mP3x-q_sidebarCol` 计算背景已透明、`::before` 模糊生效，但 `apply()` 每次普通扫描（`deep=false`）都执行 `side.style.setProperty("background", glassBg, "important")` 写回 `rgba(13,15,19,.55)`（浅色 `rgba(255,255,255,.10)`），而 `punchSlice` 分片任务之后又写 `transparent`；普通扫描不调用 `punchThrough()`，两套写法互相覆盖，取决于最后一次写入，侧栏时而透明、时而出现一块半透明底色。
- 同时 `#dsh-ds-bg-dark` 的径向渐变在左侧边缘本身为深蓝近黑（`radial-gradient(165% 115% at 50% -8%, #14385c 0%, #102a45 22%, #0b1a2b 45%, #080f18 70%)`），会放大人眼对「底色」的感知；它属于背景画布，不是新增蒙版。

### 修复内容

- `body[data-ds-dark-theme] .mP3x-q_sidebarCol` 与 `body:not([data-ds-dark-theme]) .mP3x-q_sidebarCol` 的背景统一改为 `transparent !important`（浅色保留 `box-shadow` 高光描边）；`apply()` 内联也固定写 `transparent`，与穿透任务不再冲突。
- 保留 `1.3.8` 的 `isolation: isolate; z-index: 20` 与 `::before` 模糊（深色 `blur(18px) saturate(1.4)`、浅色 `blur(18px) saturate(1.5)`），不改变弹窗/设置面板的堆叠与输入卡片玻璃材质。

### 验证与未覆盖范围

- `node --check lib/client.js` 通过；Playwright 连接本机 GUI 核对计算样式：侧栏背景透明、`::before` 模糊生效、内联固定透明；截图见 `.tmp_diag/state-current.png`（未随包提交）。未重跑完整设置面板/保存流程交互回归。

## 1.3.8：修复侧边栏玻璃模糊失效与陈旧选择器（2026-12-27）

核对对象为本机 DSH Desktop 内置 `DeepSeek Harness 0.4.0-rc.1` 真实窗口与仓库 `lib/client.js`（UTF-8）。`package.json` 版本 `1.3.8`，部署标记 `45`，`BUILD = "20261227-0016"`，`engines.dsh` 保持 `^0.3.0-rc.1 || ^0.4.0-rc.1`。

### 问题与根因

- 用户实拍截图中左侧侧边栏呈现深色不透明块、背景星座网格锐利穿透，文字直接压在高对比网格上。逐像素采样：侧栏 = `rgba(13,15,19,0.55)` 深色 tint 与背景的混合（侧栏 (19,33,50)，主区 (18,50,86)），并非皮肤未加载。
- 原因：`1.3.7` 把 `backdrop-filter: blur(12px)` 放在 `.mP3x-q_sidebarCol::before { z-index: -1 }`，而 `.mP3x-q_sidebarCol` 没有创建堆叠上下文。伪元素逃逸到根堆叠上下文并先于 `#dsh-ds-bg`（`position: fixed; z-index: -1`，后追加到 body）绘制，采样不到极光/鲸鱼底图，模糊失效；侧栏半透明 tint 仍让未模糊的背景直接透出。对比之下输入卡片带 `isolation: isolate`，其 `::before` 模糊正常生效。

### 修复内容

- `.mP3x-q_sidebarCol`（深色与浅色两套规则）加入 `isolation: isolate; z-index: 20;`，把 `::before` 的模糊关进侧栏自己的堆叠上下文；`z-index` 保证侧栏内部的 `fixed` 设置弹窗仍压在主内容之上，`isolation` 不会像 `backdrop-filter`/`transform` 那样把 `fixed` 后代的包含块改成侧栏。
- 深浅两套主题统一由 `::before` 承载 `backdrop-filter: blur(18px) saturate(1.4)`（深色）/ `blur(18px) saturate(1.5)`（浅色）；浅色列上原先直接的 `backdrop-filter` 移除，避免浅色下 `fixed` 弹窗被压成侧栏宽度。深色 tint 保持 `rgba(13,15,19,0.55)`、浅色保持 `rgba(255,255,255,0.18)` 与原有描边/高光，不改动视觉设计方向。
- 移除 `0.4.0-rc.1` 客户端 bundle 中不存在的 `.an3wZg_composerSeat`、`.an3wZg_root`，统一使用 `[data-composer-seat]` 与 `[class*="_root"][data-phase]`。
- 版本同步：`lib/client.js` 两处 `version` → `1.3.8`、部署标记 `44 → 45`、`BUILD "20261227-0748" → "20261227-0016"`；`package.json` → `1.3.8`；README、NOTICE、CHANGELOG、本文件同步。

### 验证与未覆盖范围

- `node --check lib/client.js` 通过。
- 本机 DSH Desktop `0.4.0-rc.1` 真实窗口（`1920×1020`）截图：修复前侧栏为深色半透块、背景网格锐利穿透、无模糊；编辑后侧栏刷新为深蓝磨砂玻璃，极光与鲸鱼点阵被模糊成柔和光斑，文字与图标清晰可读，主区/右栏布局不变。截图归档见 GitHub 文件夹 `backups/v1.3.8/`。
- 本版未重跑完整 Playwright 端到端回归；设置面板、保存确认与触发逻辑未改动，其验证仍属历史版本证据。升级后已打开的窗口需刷新或重启以加载新客户端脚本。

## 1.3.7：适配 DSH 0.4.0-rc.1 的类名迁移与兼容范围（2026-12-27）

核对日期：2026-12-27（Asia/Shanghai）。核对对象为本机 DSH Desktop 内置 `DeepSeek Harness 0.4.0-rc.1`（`E:\DeepSeek Harness\resources\app.asar` 解出的 `dsh` 客户端资源）与本仓库 `lib/client.js`（518,986 字节，SHA-256 `BE246D7BE99177C4E21DD28602E465A44E872661B84DBF099CF6079AD4DCF8E0`）。

### 问题与根因

- DSH `0.4.0-rc.1` 把前端 CSS Modules 类名整体换成新的构建哈希：0.3.x 的 `pI_x6G_*` / `wSkVaW_*` / `hHd-Xa_*` / `qDHVXG_*` / `gdEzaW_*` / `ydkMvW_*` 不再存在，对应改为 `mP3x-q_*` / `V4vHZW_*` / `wtg9ga_*` / `GAkraW_*` / `acoR2W_*` / `an3wZg_*` 等；代码块类名改为 `YktDMq_block` / `x0dOuG_block` / `VIGPSq_*` / `CZiK_q_*` / `AhNOcG_*` / `dAOQIW_block` / `x5c08G_body` / `twcAya_body`。
- 同时 `engines.dsh: ^0.3.0-rc.1` 在宿主按 `includePrerelease` 做 semver 判定时**不**接受 `0.4.0-rc.1`，所以 `plugin_manager list_bundles` 报 `dsh-official-skin` 1.3.6 为 `incompatible-version` 而未加载。

### 修复内容

- 迁移 `lib/client.js` 中注入样式与运行时查询的全部布局 / 侧边栏 / 会话 / 气泡 / 代码块选择器到 0.4.0-rc.1 新类名，保留 `[data-slot]`、`[data-composer-seat]`、`[data-composer-card="true"]` 兜底并新增 `[class$="_block"]` / `[class$="_bubble"]` / `[class$="_bannerWrap"]` / `[class$="_copyButton"]` 属性兜底。
- `package.json`：`version` 1.3.7、`engines.dsh` 改为 `^0.3.0-rc.1 || ^0.4.0-rc.1`；`lib/client.js` 两处 `version` 1.3.7、部署标记 44、`BUILD = "20261227-0748"`。
- 视觉效果、动效调度、默认配置、设置面板、`lib/index.js`、`cordis.patch.yml` 与依赖均未改动。

### 验证与未覆盖范围

- `node --check lib/client.js` 通过；对 0.4.0-rc.1 客户端 bundle 文本逐个核对新类名存在、旧类名已不在客户端 CSS 中；`plugin_manager list_bundles` 复核 `dsh-official-skin` 不再报不兼容。
- 本版未执行完整的浏览器端 Playwright 端到端回归；等价于「静态类名核对 + 语法检查 + 宿主兼容判定」，不等同于真实 GPU / 原生窗口视觉或真实模型对话端到端验证。`1.3.6` 及更早版本的验证数据仅作为历史记录保留，不扩大其覆盖范围。
- 升级后需刷新或重启已打开的 DSH 窗口以加载新客户端脚本。

### 公开发布与分发核验（2026-12-27）

- **GitHub：** 主发布提交 `0aea12259543ab41da694713a16d9dadbd581010` 已推送到 `main`；附注标签 `v1.3.7`（tag object `31a5c75139455d5052f8653ea534dcddfae3d55f`）已推送，指向该提交。[v1.3.7 Release](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.3.7) id `499302820`，`draft: false`、`prerelease: false`、`make_latest: true`，发布于 `2026-12-27T07:47:46Z`（Asia/Shanghai 15:47:46）。
- **Release 附件（均从公开下载 URL 重新下载并与本地 SHA-256 核对一致）：** `dsh-official-skin-1.3.7.tgz` 3,404,186 字节 `ed4f0ef15ba7f4ad572cff51a22619cf2b211f8a93711186ac746bce5debe2d6`；`dsh-official-skin-1.3.7.zip` 3,408,887 字节 `33017141fba9a70df00e7646519c478fbc87f34b08b3e30dc23e7a6c2599f4d9`；`COMPATIBILITY-1.3.7.md` 94,031 字节 `0e62b424c3295844b8932a68838f5b367280cbb66995aad0e281d7bd25491624`；`SHA256SUMS-2026-12-27.txt` 277 字节 `c553680e6ee62063edfb6950172ce81c9e7f1e412a0d5e4c3c51d663f1f2be5c`。解包 `.tgz`（17 个文件）与 `.zip`（21 个文件）后 `package.json` 均为 `1.3.7`，`lib/client.js` 均为 `BE246D7BE99177C4E21DD28602E465A44E872661B84DBF099CF6079AD4DCF8E0`。
- **npm：** Release 发布事件触发 `Publish to npm` 工作流 run [52077150368](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/52077150368)，job `161025070957`，`completed / success`，日志确认 `Publishing to https://registry.npmjs.org/ with tag latest and public access`、`+ dsh-official-skin@1.3.7` 与 Sigstore provenance 发布（logIndex 4595763644）。registry `dist-tags.latest = 1.3.7`；官方 tarball `https://registry.npmjs.org/dsh-official-skin/-/dsh-official-skin-1.3.7.tgz` 3,404,130 字节，SHA-256 `f9c57fc56a6c78cc23644ff87b87aa8920c071b847538eb8baab01af23d6e61f`，`shasum = a4081a963aa7a57b7094e7b21c8646ae4d30db88`、`integrity = sha512-a9LyMNbDsyl/ygLawjlfhA33w4oRcywvTCm4eQwTzMXb2UMwE0XerI5QfSlZvVA5KiwZ7bzZh9SfatnSpXat9A==`（重新计算 SHA-1 / SHA-512 均一致），解包 17 个文件、`package.json` 版本 `1.3.7`、`engines.dsh: ^0.3.0-rc.1 || ^0.4.0-rc.1`、`lib/client.js` 与源哈希一致；同时附带 publish attestation 与 SLSA provenance v1。
- **本机 profile：** `plugin_manager list_bundles` 中 `dsh-official-skin` 为 `version 1.3.7`、`enabled: true`、`installed: true`、`source: link:C:\Users\Klein\Desktop\Plugin test\dsh-official-skin`，不再报 `incompatible-version`。
- 公开核验记录另见 GitHub 文件夹归档 `backups/v1.3.7/public-verification.json`；`v1.3.7` 标签不移动，发布后回填文档的提交仅在 `main` 上。

## 1.3.6：共享 30Hz 动画帧泵与界面切换扫描重构（2026-12-26）

核对日期：2026-12-26（Asia/Taipei）。包版本与诊断 API 为 `1.3.6`，部署副本标记 `43`，`BUILD "20261226-0225"`，验收用 `lib/client.js` 为 518,156 字节、SHA-256 `0DA3446CD2E47AEAD6DE29166EFC8FF422604EAB3C81BA98A10A66B658248714`（仓库与 staging 一致）。环境为基于本机已安装 DSH `0.3.0-rc.5` 服务端、客户端 bundle 与真实 Cordis fiber 的隔离 Web profile，由 Playwright 驱动 Chrome 无头（144Hz，`--enable-gpu --ignore-gpu-blocklist --use-angle=d3d11`）。**隔离 Web / 无头 / 合成 DOM 证据不等同于原生 Windows Desktop 窗口、真实 GPU 帧时间或真实模型对话端到端。**

### 目标与保留项

- 用户要求按“保留现有外观和效果”优先优化：先改动画调度，把 144Hz 每个显示帧都执行的两个回调改成真正按约 30Hz 到期调度，保持原帧率与画面；再优化切换扫描（合并结构变更、限制观察范围、读写分相、避免取消后重跑与每轮重复检查对话框 / 祖先样式）；玻璃层仅在仍卡时再评估，不默认削减效果，不关闭 GPU 加速。
- 极光与粒子鲸鱼的帧率、节奏、着色器、混合方式、透明度、颜色、主题 300ms 交叉淡入、会话叠鲸 24fps / 5.7 秒、设置面板与草稿 + 「保存设置」确认契约、默认配置、公开 API、`engines.dsh`、`lib/index.js`、`cordis.patch.yml`、依赖与素材均未改。
- **每个玻璃气泡独立的 `backdrop-filter: blur(12px)` 原样保留**；未删除 / 合并 / 降低模糊，未关闭 GPU 加速或切换到软件渲染。硬件路径本来已启用，本次减少的是每个显示帧的无效回调 / WebGL 提交与重复扫描的工作量。

### 实现

- **共享帧泵**：`lib/client.js` 把极光与粒子鲸鱼的两条常驻 rAF 合并为一条共享帧泵。每任务按自己的 `interval`（当前两项均为 33.33ms）维护 `nextDue` / `grid`；`onFrame(now)` 先收集本轮到期任务 `dueTasks`，为空时只续下一帧（不计 `animTicks`、不调用 `setTimeout(0)`、不提交绘制）；有到期任务时递增 `animTicks`、同步绘制并累计 `animRenders`，随后用 `Math.floor((t + 0.5) / interval) * interval + interval` 栅格等距对齐下一到期点。可见模态弹窗 / 不可见时沿用原门控且不注册 rAF，关闭恢复；卸载仍幂等清理帧、定时器与状态。
- **切换扫描**：`MutationObserver` 同轮变更合并、观察范围限制到皮肤关心的自身节点 / 会话容器 / 对话框边界；读取几何 / 样式 / 布局与写入 `data-dsh-skin`、内联样式、大底板打透等分相，读取结果当轮复用；玻璃标记异步到提交阶段批量应用且仍为每个气泡设置 `blur(12px)`；对话框可见性与祖先样式检查按帧缓存、按需与节流复用，避免每轮重复 `getComputedStyle` / 布局查询。
- **版本同步**：`package.json`、`lib/client.js` 两处 `version` 升为 `1.3.6`，诊断版 `dataset.version = "43"`，`BUILD = "20261226-0225"`；`README.md`、`CHANGELOG.md`、`NOTICE.md`、本记录同步，README 新增 CPU / GPU 占用实测与玻璃成本取舍说明。未改视觉素材、着色器、默认值、设置面板、`lib/index.js`、`cordis.patch.yml` 或依赖。

### 帧调度、暂停与外观回归

`node --check lib/client.js` 通过。最终客户端复制到 staging（SHA-256 一致）后重新部署并验收；脚本与报告位于本轮 ops `evidence/perf-20261226/`（`verify-136.json`、`verify-pause-136.json`、`verify-visual-reduced-136.json`）。以下为本轮最终数据：

| 检查 | 实测结果 |
| --- | --- |
| 浅色常驻帧节拍（`verify-136.cjs`） | 部署标记 `43`；5 秒窗口 `delta.ticks = 150`（约 30/s）、`renders = 300`（60/s，两项任务各 30fps）；`errors: []` |
| 切换 / 玻璃标记回归 | 新增合成气泡 `bubbleBf: "blur(12px)"`、`bubbleSkin: "light"`；大底板打透 `viewBg: "transparent"`、`innerBg: "transparent"`；`domTest.scans: 6`、`slow: 0`、`maxScanMs: 1.4`；窗口内 `scansAdd: 1` |
| 可见弹窗暂停（`verify-pause-136.cjs`） | 打开时 `whileDialogOpen.ticks = null`、`renders = null`（帧泵未启动、无 rAF / 无 tick 增量，1.5 秒观测）；关闭后 3 秒 `ticksPerSec: 29.91`、`rendersPerSec: 59.82`；`scansAfterClose: 2`；`errors: []` |
| 浅 / 深外观（`verify-visual-reduced-136.cjs`） | 深色 `darkClass: true`、`bgClass: "dsh-ds-dark"`、`bodyDark: true`、`whaleOpacity: "1"`、`whaleBlend: "screen"`，极光与鲸鱼 canvas 1440×900；`errors: []`；截图 `after-light.png` / `after-dark.png` 人工查看与旧版外观一致 |
| 减少动态上下文 | 4 秒窗口约 `36.14` tick/s、`42.12` render/s：极光按较低帧率、鲸鱼仍 30fps，两条不同间隔任务由同一泵按并集唤醒，属于原节奏保持而非提速；`errors: []` |

修改前基线节拍约为 `animTicks` 149 / `animRenders` 298（5 秒），但旧实现另有每个显示帧都被唤醒的空跑 rAF；新实现 `animTicks` 只统计实际有任务到期并提交的帧，空转帧不再计 tick / 渲染，也不触发 `setTimeout(0)` 重唤醒。

### CPU / GPU 基准（隔离无头，单次前后对比）

同一台机器、同一隔离 Web 宿主与无头 Chrome（144Hz，`--enable-gpu --ignore-gpu-blocklist --use-angle=d3d11`），本轮修改前基线与最终 `1.3.6` 客户端复测；脚本 `bench-loops-136.cjs` / `bench-stream-136.cjs`，原始数据 `bench-loops.json`、`bench-loops-136.json`、`bench-stream.json`、`bench-stream-136.json`。**只代表该隔离无头环境，不是所有机器的保证，也不是原生 Windows Desktop 或真实模型对话的端到端数字。**

| 场景（时窗） | 指标 | `1.3.5` 基线 | `1.3.6` | 变化 |
| --- | --- | --- | --- | --- |
| 深色常驻极光 + 粒子鲸鱼（7 秒） | 主线程任务 | 0.8509s | 0.6683s | 约 −21% |
| 同上 | Script / RecalcStyle | 0.3669s / 0.1049s | 0.2995s / 0.0782s | −18% / −25% |
| 同上 | 渲染进程 CPU / GPU 进程 CPU | 1.268s / 1.892s | 1.086s / 1.465s | −14% / −23% |
| 同上 | WebGL `drawArrays`（极光 / 鲸鱼） | 462 / 231 | 462 / 231 | 相同（未减绘制帧） |
| 合成流式，18 个 `blur(12px)` 气泡（8 秒） | 主线程任务 | 1.5403s | 1.0786s | 约 −30% |
| 同上 | Script / RecalcStyle | 0.4818s / 0.3209s | 0.3133s / 0.2346s | −35% / −27% |
| 同上 | 渲染进程 CPU / GPU 进程 CPU | 2.396s / 4.253s | 1.81s / 2.812s | −24% / −34% |
| 同上 | 长任务 / 扫描次数 / 页面错误 | 1 次（最长 52ms）/ 5 / 0 | 0 次 / 5 / 0 | 扫描次数未增，0 错误 |
| 同上 | 合成气泡玻璃 / 数量 | `blur(12px)` / 18 | `blur(12px)` / 18 | 原样保留 |

**GPU 成本结论**：合成流式测试中每个消息气泡各自独立的 `backdrop-filter: blur(12px)` 仍是最大的 GPU 进程成本之一；本次没有为了数字删掉、合并或降低玻璃模糊，也没有关闭 GPU 加速。如果后续在真实桌面 / 真实流式对话里仍卡顿，再单独评估保留视觉的玻璃实现（共享背景层 / 缓存模糊等）或提供由用户主动选择的性能档，不默认削减效果。

### 边界与未覆盖项

- 本轮未重跑 `1.3.5` 的 25 / 25 设置保存与命名验收及更早的 37 / 37 触发专项，不把历史通过数计为 `1.3.6` 结果；`1.3.6` 重跑的帧节拍、弹窗暂停、浅 / 深主题切换与减少动态检查均 0 页面错误。
- 无头 Chrome 的 GPU 进程 / 渲染进程 CPU 为浏览器进程指标，不等同于真实 GPU 时间线或帧时间；隔离 Web 宿主不等同于原生 Windows Desktop 窗口或真实模型对话端到端。合成流式使用测试侧创建的 DOM 与只读快照，不发真实提示词，也不消耗模型。

### 公开发布与分发核验

核对时间：2026-12-26（Asia/Taipei）。**GitHub、npm registry 与 npm 包内的客户端脚本均已核验为最终 `1.3.6`；公开发布均已成功。**

- **Git / GitHub：** `main` 发布提交 `402140075adda08cb3668125251fd023508f244e`（`perf: share 30Hz animation pump and phase switch scans (v1.3.6)`）已推送；附注标签 `v1.3.6`（tag object `0850a485b6d7a3433dfcf66dcd34f956f2057c16`）已推送。公开仓库 `default_branch = main`，公开 `lib/client.js` 重新拉取后 SHA-256 与最终一致；发布后回填文档的 `main` 提交另行记录。
- **GitHub Release：** [v1.3.6](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.3.6) id `497609072`，name `dsh-official-skin v1.3.6`，`draft: false`、`prerelease: false`、`make_latest: true`，target commit `4021400…`，`published_at: 2026-12-25T18:33:09Z`（Asia/Taipei 2026-12-26 02:33:09）。`releases/latest` 返回 `v1.3.6`。
- **Release 附件（4 个 `state: uploaded`，均从公开 `browser_download_url` 重新下载并比对）：**
  | 附件 | 字节数 | asset id | SHA-256（下载值 = 本地文件 = `SHA256SUMS-2026-12-26.txt`） |
  | --- | --- | --- | --- |
  | `dsh-official-skin-1.3.6.tgz` | 3,398,594 | `942126916` | `a8ac1d146c4d1b585ea5b88b576c5bf69a34760a88419eb992b29b802cc054fa` |
  | `dsh-official-skin-1.3.6.zip` | 3,403,229 | `942127129` | `e320e05b42cd6e1b7f7ee67bcc95945e30b9619abd6f3c8a38df9e8f9341c138` |
  | `COMPATIBILITY-1.3.6.md` | 87,841 | `942127262` | `d6835cddb25990ce5202e57df5a9eaee98cba5a921ccdc447cf72d2bf77ac3ba` |
  | `SHA256SUMS-2026-12-26.txt` | 280 | `942127351` | `1de9f8403577b4ea5b6b11ddead0a8fd914ff270cdcfbdf45385e822cc08f7b2` |
  解包 GitHub `.tgz` / `.zip` 的 `lib/client.js` 均为 518,156 字节、SHA-256 `0DA3446CD2E47AEAD6DE29166EFC8FF422604EAB3C81BA98A10A66B658248714`；`.zip` 清单与 `v1.3.6` tag 跟踪文件一致。
- **GitHub Actions：** run [51829868637](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/51829868637)（`Publish to npm`，event `release`，head branch `v1.3.6`，head_sha `402140075adda08cb3668125251fd023508f244e`）`completed / success`；job `160235955224` success，步骤 `Check tag matches package.json version` 与 `Publish` 均 success。日志：`+ dsh-official-skin@1.3.6`、`Publishing to https://registry.npmjs.org/ with tag latest and public access`、`publish Signed provenance statement`，`logIndex=4584935965`。
- **npm：** `npm view dsh-official-skin version` → `1.3.6`，`dist-tags.latest = 1.3.6`。官方 registry 元数据 version `1.3.6`、`dist.tarball = https://registry.npmjs.org/dsh-official-skin/-/dsh-official-skin-1.3.6.tgz`、`shasum = 4a59d720a61152c4239f6aace5a58b3846d54b78`、`integrity = sha512-Nouzvqc4+V2nzQFgEb1JnCC8XVtsfhrGTKFDn1p+ymiZuUqbgW5nGA8OJFLQqXC8s3+t8VdldOm4LHxuo3aUWQ==`、`unpackedSize = 3801237`、`fileCount = 17`。重新下载 registry tarball（3,398,552 字节；registry 重新打包，字节数与 GitHub 附件略异但内容相同），独立计算 SHA-512 base64 与 integrity 完全一致；解包 `package.json` 版本 `1.3.6`、`package/lib/client.js` SHA-256 与最终客户端一致。`/-/npm/v1/attestations/dsh-official-skin@1.3.6` 返回 publish bundle 与 `https://slsa.dev/provenance/v1` 两条 statement，已保存为 `release-v1.3.6/npm-attestations-1.3.6.json`。
- **本地 / 镜像同步：** 本地 `desktop` profile 的插件目录仍为指向主工作区的 SymbolicLink，读取到的 `lib/client.js` 已是最终哈希（已重启宿主加载到标记 `43` 的隔离验收实例；用户的原有桌面窗口刷新或重启后生效）。GitHub 上传文件夹镜像仓同步同一提交并在独立备份目录保留 `backups/v1.3.5/` 与 `backups/v1.3.6/`。机器可读核验报告：`release-v1.3.6/public-verification.json`（`ok: true`）。

## 1.3.5：「鲸跃云澜」/ Whale over Cloud Waves 正式命名（2026-12-24）

核对日期：2026-12-24（America/Los_Angeles）。包版本与诊断 API 为 `1.3.5`，部署副本标记 `42`，`BUILD "20261224-0636"`，验收用 `lib/client.js` SHA-256 `D4D6FC0840B2E362460C7DDFE34B0891084833E4CFCC25ABAE526EC517DACADE`（仓库与 staging 一致）。环境为基于本机已安装 DSH `0.3.0-rc.5` 服务端、客户端 bundle 与真实 Cordis fiber 的隔离 Web profile，由 Playwright 驱动 Chromium。**隔离 Web 证据不等同于原生 Windows Desktop 窗口、真实 GPU 帧时间或真实模型对话端到端。**

### 变更范围与保留项

- 用户要求确认动画名字为「鲸跃云澜」/ `Whale over Cloud Waves` 并完整同步发布。`package.json`、`lib/client.js`、设置卡片、README、更新日志、兼容性记录、通知与设置截图均更新到新名称，不把含旧名的历史版本截图宣称为 `1.3.5`。
- 中文卡片标题为「鲸跃云澜 · 触发设置」，说明使用「鲸跃云澜」；发送 / 回复选显式写出该名称，预览按钮为「预览鲸跃云澜」；「保存设置」「恢复默认」、蓝色主按钮与保存状态行继续保留。英文标题为 `Whale over Cloud Waves · triggers`，发送 / 回复选项为 `Whale over Cloud Waves · after sending` / `after a reply`，说明、预览及外层诊断标签使用英文新名；保存按钮和流程不变。
- 保留 `1.3.4` 的草稿 / 已保存配置分离、显式保存、关闭或 Escape 或外点放弃、重置需确认、越界拦截与原配置不变；保留 `1.3.3` 的浅色首页官方原生自动重播 / 手动点击、发送后 / 回复结束后 / 预览的官方同源背景叠鲸，以及深色、减少动态、隐藏、模态、草稿与卸载门控。默认配置、归档视觉、公开 API、`lib/index.js`、`engines.dsh`、`cordis.patch.yml` 及依赖列表未改；没有添加鱼群或额外后台循环。内部 CSS / `data-*` / 素材键保持内部标识，不承诺用户依赖其拼写。

### 25 / 25 项专项隔离验收：全部通过

`node --check lib/client.js` 与验收脚本语法检查通过；验收报告：本轮 ops 工作区外 `evidence/settings-save-qa-135/report.json`，`passed:25, total:25, runtimeErrors:[]`，进程退出码 0，开始时间 `2026-12-24T14:37:27.939Z`。证据位于同一目录，包含 `settings135-default.png`、`settings135-draft.png`、`settings135-saved.png`、`settings135-invalid.png`、`settings135-mobile.png`、`settings135-en-default.png`、`settings135-en-mobile.png`。仓库 `docs/preview-whale-settings.png` 取自上述中文默认截图（265669 bytes，SHA-256 `7C94EB47D97C2606FABED4D79BC99E62791915C0BA73AA30B34F674381E3500D`）。

| 检查组 | 实测结果 |
| --- | --- |
| 上一版保存流程回归 | 原 22 项全部保留并通过：默认三项全开与值；蓝色「保存设置」在 Preview → Reset 后可见可操作；修改全部控件不提前应用或落盘；脏提示；关闭放弃与重开；保存写运行配置、存储与回填；绿色成功提示；整页重载回填；「恢复默认」只填草稿、关闭保留旧值、再保存才确认；越界单错 / 双错拦截与修正清错；Enter 保存；中文 `430×840` 窄屏无溢出保存可用 |
| 中文正式名称 | 浅色卡片加载 `version:"1.3.5"`；标题、说明、发送 / 回复选项与预览按钮使用「鲸跃云澜」/「鲸跃云澜 · 触发设置」；面板文本无旧动效名残留；保存流程可完成 |
| 英文正式名称 | 隔离测试页加载语言设为 `en-US` 时，标题、说明、选项、预览与诊断使用 `Whale over Cloud Waves`；无旧动效名残留，`Save settings` 可见可用 |
| 英文窄屏 | 英文界面 `430×840` 下卡片、控件与保存按钮都在视口内，无横向溢出，保存可用 |
| 运行错误 | 全程 0 个未捕获页面错误或控制台错误 |

未覆盖：本轮没有重跑 `1.3.3` 的 37 项触发 / 主题专项或 `1.3.0` 的首页调度专项；英文通过隔离页的语言环境核对，不是完整原生多语言安装；未测真实模型回复端到端与 GPU 帧时间。`1.3.4` 的独立 22 / 22 与公开分发证据仍是历史记录，不并入本轮数字。

### 公开发布与分发核验：30 / 30 项通过

`2026-12-24` 发布 `v1.3.5`：GitHub 标签、Release 与 npm `latest` 都指向发布提交 `45380cfc5407833da0ffb15cd3b8a9c6632f0293`。GitHub Release `496238140` 于 `2026-12-24T14:44:15Z` 发布，四个附件为 `dsh-official-skin-1.3.5.tgz`、`dsh-official-skin-1.3.5.zip`、`COMPATIBILITY-1.3.5.md` 与 `SHA256SUMS-2026-12-24.txt`。

同一发布事件触发 [Trusted Publishing 工作流 run 51607420550](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/51607420550)（job `159510931550`）成功；npm 于 `2026-12-24T14:46:44.302Z` 完成发布，发布者为 `GitHub Actions / trusted publisher github`。npm tarball 为 `3,384,821` 字节，SHA-256 `f985d5fcb133d0a6429eebaa2b1836ed99f150ed8728b3a2b3902e081e056d3b`，解包 `lib/client.js` 与已验收源码字节一致；发布 provenance 与 SLSA attestations 已公开且绑定该 tarball 的 SHA-512 与正确的仓库、标签、工作流。

独立公开核验脚本于 `2026-12-24T14:47:47Z` 完成 **30 / 30** 项：工作流与发布元数据、npm 完整性、provenance 及签名、GitHub 四个附件实际下载与校验和、历史 `v1.3.1` 撤回警示、公开标签和包内文档一致性全部通过。npm 包与 GitHub tarball 解包后 17 个文件内容实质相同（15 个逐字节一致，`package/cordis.patch.yml`、`package/lib/index.js` 仅平台换行差异）。本记录与发布状态回填属于发布后文档同步，不改已发布标签、tarball 内容或已验收客户端源码。

## 1.3.4：鲸跃云澜设置「保存设置」确认与草稿 / 校验（2026-12-24 发布）

核对日期：2026-12-24（America/Los_Angeles）。包版本与诊断 API 为 `1.3.4`，部署副本标记 `41`，`BUILD "20261224-0558"`，最终 `lib/client.js` SHA-256 `E6F78E391C8782BB831B7E838E366CE853D21823C5BAC451BE433B7EA17BD24E`。核对环境仍是基于本机已安装 DSH `0.3.0-rc.5` 服务端、客户端 bundle 与真实 Cordis fiber 的隔离 Web profile，staging 指向同哈希的 `lib/client.js`，由 Playwright 驱动 Chrome 无头。**隔离 Web 证据不等同于原生 Windows Desktop 窗口、真实 GPU 帧时间或真实模型对话端到端。**

### 目标与保留项

- 用户要求给鲸跃云澜触发设置卡片增加明确的「保存设置」按钮，进一步确保确认修改状态后才生效。
- `1.3.4` 保留 `1.3.3` 的全部既有触发与视觉：浅色空白首页官方原生周期自动 + 手动点击；发送后、回复结束与预览的官方同源图集背景叠鲸；深色 / 减少动态 / 模态 / 隐藏 / 草稿 / 卸载保护。未新增鱼群、未改宿主文件、未改变默认配置。
- 未发布和已撤回的 `1.3.1` / `1.3.2` 不作为当前行为参考；`1.3.3` 的旧验证仍作为历史证据保留在下方。

### 实现与边界

- **草稿、已保存配置与提示状态分离。** `getDefaultConfig()` 给出三项全开、间隔 `9000ms`、首轮 `1800ms`、发送 `650ms`、回复 `700ms`；打开面板或重载回填上次已保存配置。input / change 只更新 `draft`，不调用 `setConfig`、不写存储、不重排定时器；状态行对未保存修改显示“有未保存的修改 · 点击‘保存设置’后生效”，`data-tone="dirty"`。关闭、Escape、点击面板外放弃草稿，重新打开回到已保存值。
- **显式保存是唯一的面板提交动作。** 右下角蓝色「保存设置」是 `type="button"`，位于「预览鲸跃云澜」「恢复默认」之后；点击或数字输入框按 Enter 才执行 `saveDraft()`。校验通过后把两个数值规范到毫秒并回填，写入已保存配置与独立 `localStorage` 键，重排当前调度定时器，展示绿色“已保存并生效”及当前周期 / 开关状态。保存不重载页面、不重复创建面板或动画，重复保存幂等。
- **恢复默认与预览不绕过确认。** 「恢复默认」仅用默认值填草稿，显示尚未保存；必须再点“保存设置”才回到默认配置并持久化 / 清除旧配置。预览仍以已保存配置为门控并立即试播一轮，不修改草稿、开关、数值或存储，不触发任何模型调用。
- **校验先于写入。** 空闲间隔只接受 `5–120` 秒，首次等待只接受 `0.5–60` 秒；空值、NaN、无穷、非数字和越界不会应用或写存储，对应输入框 `aria-invalid="true"` 标红并给出合法范围，旧运行配置保持不变；任一输入修正后即时清除其错误，所有错误清除且合法后保存成功。保存后的回显、存储与运行配置一致，避免“看似改了但没生效”。
- **范围控制。** 修改只在 `lib/client.js` 的鲸跃云澜设置配置 / 面板渲染 / 交互逻辑及版本标记；`lib/index.js`、`engines.dsh`、`cordis.patch.yml`、依赖列表、宿主文件不变。`setConfig()` 等程序化诊断入口保留；新增草稿并不增加后台定时循环。`README.md`、`CHANGELOG.md`、`NOTICE.md`、`package.json`、本记录与 `docs/preview-whale-settings.png` 随版本同步。

### 22 / 22 项专项隔离验收：全部通过

`node --check lib/client.js` 与 QA 脚本语法检查通过；仓库与 staging SHA-256 一致。基于 rc.5 真实隔离宿主运行 `ops/tools/settings-save-qa.cjs`：报告 `passed:22, total:22, runtimeErrors:[]`，进程退出码 0；起止时间 `2026-12-24T13:58:23.307Z`–`2026-12-24T13:58:32.202Z`。证据位于工作区外 `C:\Users\Klein\Desktop\Purge test\dsh-official-skin-ops-20261223-2309\evidence\settings-save-qa`，包括 `report.json`、`settings134-default.png`、`settings134-draft.png`、`settings134-saved.png`、`settings134-invalid.png`、`settings134-mobile.png`。

| 检查组 | 实测证据 |
| --- | --- |
| 默认状态与控件 | API `version:"1.3.4"`；读取浅色与默认配置成功；仅一张面板与一个触发按钮；面板顺序 Preview → Reset → Save；蓝色「保存设置」可见、文本正确、可操作；默认三项全开、间隔 `9`、首轮 `1.8`；初态无脏标记、无校验错误、无横向溢出 |
| 草稿不提前生效 | 同时取消发送 / 回复开关并把间隔改 `12s`、首轮改 `2.5s`：运行配置与 `localStorage` 仍为初始默认三项全开、`9000 / 1800ms`；状态行显示未保存并指向“保存设置”，字段标红状态为空 |
| 关闭放弃与重开 | 有未保存草稿时关闭面板，运行配置没有改变；再次打开表单回到上次已保存值、状态清除，说明关闭没有偷存草稿 |
| 保存后持久化与反馈 | 点保存后存储与运行配置同步为所选值（自动化最终配置 `intervalMs:7000, firstDelayMs:1500, homeAuto:true, onSend:true, onReplyComplete:true`），状态绿色显示“已保存并生效”，并正确描述当前周期 / 发送 / 回复；回填规范化显示值 |
| 整页重载 | reload 后仍为已保存的配置，重新打开面板回填数值且无脏标记 / 校验错误，存储值保持 |
| 恢复默认 | 点击“恢复默认”只把草稿填回默认并提示尚未保存；运行配置和存储保持此前非默认值；再保存后才恢复默认 |
| 非法与多错误 | 越界数字（间隔 `1s`、首轮 `999s`）被阻止保存，两字段同时标红并给出范围，旧配置与存储保持不变；修正间隔为 `13s` 后再次保存，仍拦截 `999s` 且只标红首轮字段；全部纠正后才允许成功保存。空值与有限性也由同一 `saveDraft()` 校验拒绝（`Number("")` / 非有限数不能通过范围检查），但专项自动化输入样本为上述越界值，不将空值列为已单独实测。 |
| 键盘与反馈恢复 | 数字输入合法时按 Enter 提交成功并显示已保存；继续编辑会清除已保存 / 错误提示进入新草稿状态；再次保存成功后恢复绿色确认 |
| 窄屏 | `430×840` 下卡片、三项开关、两个数字框与底部 Preview / Reset / Save 全部在视口内，无横向溢出，保存仍可操作并生效 |

### 未覆盖与注意

- 本轮的 22 项证据针对设置保存专项；未重新跑完整首页原生舞台、发送 / 回复动画像素和移动触摸的全量旧回归。保留它们来自 `1.3.3` 的 37 / 37 历史证据，但不声称为 `1.3.4` 全量重跑。保存回调在独立隔离宿主真实点击与键盘输入，不消耗真实模型、不发提示词。
- 未做原生 Windows Desktop 窗口手工全流程、真实 GPU 帧时间或长期稳定性基准。桌面上的旧页面要刷新 / 重启才注入新客户端；已保存的设置存于本机浏览器，不随代码同步迁移，不清空用户配置。
- 官方鲸鱼图集与品牌素材的许可边界未变，见 [NOTICE.md](../NOTICE.md)；下方 `1.3.3` 记录中的“立即生效 / 实时写存储”是当时契约，已被本版的显式保存取代。

### 正式发布与 30 / 30 项公开分发核验（2026-12-24）

- **GitHub Release 已发布**：`v1.3.4` tag 指向提交 `c04a0150536c24b0ab3075406a756b9fed44b222`；[Release v1.3.4](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.3.4)（id `496193440`）于 `2026-12-24T14:05:51Z` 发布，`draft:false`、`prerelease:false`，四个公开附件为 `.tgz`、`.zip`、`COMPATIBILITY-1.3.4.md` 与 `SHA256SUMS-2026-12-24.txt`。公开下载实得字节数与 Release digest 及本地 SHA-256 全部一致：`.tgz` `89abd4e961b96d526102874d533aa36c480a262fe53ff122f8113b8d4ab4415e`（3333447 bytes）、`.zip` `b58d83e22b0b65b6d26200527dd68e97919e218f5aa6489c29b52d545183c33f`（3334897 bytes）、兼容性附件 `45394184ae2f386367d00cd22aefc64168705ffb936db68784f5dbd5937fa4a8`（70370 bytes）、校验和附件摘要 `f6a7b5b8acc64cbecb5169d380ff0f4f7ac30436529faeb65760c38216c5936e`。校验和附件列出前三项，逐项计算均匹配。
- **npm 已由 Trusted Publishing 发布**：`npm view` 与直接 registry 查询的 `dist-tags.latest` 为 `1.3.4`，`_npmUser.name:"GitHub Actions"`、`trustedPublisher.id:"github"`、有 `oidcConfigId`；`gitHead` 等于上述提交，npm `time["1.3.4"]` 为 `2026-12-24T14:08:53.162Z`。GitHub Actions 工作流 [run 51600943700](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/51600943700) 的 `publish` job `159489264925` 及其 Checkout / 版本匹配 / `Publish` 步骤均为 `success`，运行日志确认 `npm publish --access public --provenance`、17 files、3.3 MB、provenance 已写入透明日志。registry tarball 为 3333391 bytes，SHA-256 `980bb6c800111dc849242feb2a74c1568307294a8d139d280716c7a6cc5e104b`，实测 SHA-512/SHA-1、`dist.integrity`、`dist.shasum` 相符；npm Sigstore attestations 的 publish 与 SLSA v1 两份 bundle 均有签名，subject 的 SHA-512 绑定下载的 registry tarball；SLSA 记录本仓库 `refs/tags/v1.3.4` 与 `.github/workflows/publish-npm.yml`。
- **包内容与源码等价**：公开 npm tarball 内 `package/lib/client.js` SHA-256 正是本轮验收的 `e6f78e391c8782bb831b7e838e366ce853d21823c5bac451be433b7ea17bd24e`；包内 README / CHANGELOG / NOTICE / 兼容性与发布 tag 文件一致。Linux CI 的 npm 打包与 Windows 本地 `npm pack` 的 gzip 字节不同：逐文件解包 17 项，15 项字节完全相同，`package/cordis.patch.yml` 与 `package/lib/index.js` 仅 CRLF→LF，实质内容无差异；这是已知平台打包差异，不将 GitHub `.tgz` 与 registry `.tgz` 声称为逐字节相同。
- **证据与桌面状态**：`verify-public-1.3.4.cjs` 在 `2026-12-24T14:11:40.624Z` 完成，**30 / 30 项通过、退出码 0**；报告位于工作区外 `ops/release-v1.3.4/public-verification.json`，包含 registry / npm attestations / SLSA / GitHub 下载与逐文件比较结果。本机 `C:\Users\Klein\.dsh\profiles\desktop` 的 `dsh-official-skin` 依赖为指向仓库的 `link:`，其 `node_modules\dsh-official-skin\package.json` 已解析为 `1.3.4`，`lib\client.js` 哈希等于上列验收源码；已有运行窗口仍须刷新 / 重启才会重新加载客户端，公开分发核验不等于原生窗口手工全流程。

## 1.3.3：官方同源点阵 / 代码叠鲸 + 默认发送 / 回复触发（2026-12-24 发布）

核对日期：2026-12-24（America/Los_Angeles）。包版本与诊断 API 为 `1.3.3`，部署标记 `40`，`BUILD "20261224-0444"`，最终 `lib/client.js` SHA-256 `AE4E27606A2EDC0A7BCDE1E3D8F111B9B98F2F1F0249808C80A860F6867E8E0E`。核对环境仍是基于本机已安装 DSH `0.3.0-rc.5` 服务端、客户端 bundle 与真实 Cordis fiber / `uiSession` 的隔离 Web profile，测试 staging 指向同哈希的 `lib/client.js`，由 Playwright 驱动 Chrome 无头。**隔离 Web 证据不等同于原生 Windows Desktop 窗口、真实 GPU 帧时间或真实模型对话端到端。**

### 目标与保留项

- 用户确认保留 `1.3.0` 的浅色空白新会话首页：官方 `canvas[data-home-whale]` 原生鲸鱼、自动约 9s 空闲间隔重播与标题空白手动点击，均未换成自画版本。
- 用户要求恢复并默认启用会话页叠鲸：真实发送后、当前回复结束后均出现与首页相同的点阵 / 代码两阶段画面，并保留预览、设置面板与可配置周期。`1.3.1` 是旧自研回退且默认关，不是本版；`1.3.2` 是临时仅首页修正，也不是本版。旧记录保留在下方，仅代表历史。
- 其他保护不变：仅浅色、系统允许动态；输入框与按钮仍可交互，深色、减少动态、模态遮罩、隐藏页、离开首页 / 会话或卸载时取消待播与在播。未加入鱼群、第二条官方首页组件、网络素材或模型调用。

### 实现与边界

- **官方同源图集，不是官方首页节点。** `OFFICIAL_ATLAS` 为官方 `PixelWhale` 的 `breach-atlas.webp`，192×108、12 列、137 帧；`OFFICIAL_ARTWORK` 包含 `frameRate:24`、`fontSize:7`、`activeOpacity:.65` 及从官方渲染器提取的短代码短语。二者随 `lib/client.js` 本地打包；来源、权利归属与非 MIT 范围见 [NOTICE.md](../NOTICE.md)。宿主原生首页画布继续由宿主管理，皮肤不替换、不重绘。
- **会话层。** `launchOfficial(source)` 创建 `canvas#dsh-ds-official-whale-overlay`（`aria-hidden="true"`、`pointer-events:none`、绝对铺满背景、`z-index:3`），挂到皮肤 `#dsh-ds-bg`，不插入消息文字或输入区。`data-leap-engine="official-overlay"`、`data-leap-trigger`、`data-leap-surface="conversation"` 用于诊断。CSS 默认 `opacity:.42`、`grayscale(1) brightness(.50) sepia(1) saturate(6) hue-rotate(185deg)` 与蓝墨投影，可通过 `--dsh-ds-overlay-whale-opacity` / `--dsh-ds-overlay-whale-filter` 调参；透明度与着色是为浅色会话可读性做的皮肤取舍，不是官方首页 computed style 的逐值复制。
- **两阶段与清理。** `paintOfficial(progress, now)` 限至 24fps：前段逐帧遍历图集 alpha / 半径画点阵弧点；后段用 `officialCode` 字符蒙版及官方短语绘制代码鲸，再按 `progress` 淡出。真实播放约 `5.7s`，结束时 `cancelAnimationFrame`、清像素、移除 canvas、复位 `active` / 引擎；首页路径不创建该 canvas。开始前 `officialAtlasPixels()` 确保内嵌图集解码可用，无需下载网络帧。
- **触发与配置。** `DEFAULT_CONFIG` 恢复 `onSend:true`、`onReplyComplete:true`、`homeAuto:true`，并保留 `intervalMs:9000`、`firstDelayMs:1800`、`sendDelayMs:650`、`replyDelayMs:700`；数值夹限与非法值回退沿用。设置按钮、一个 `role="dialog"` 面板、三个 checkbox、两个数字输入、预览与恢复默认保持；UI/API 修改立即写独立 `localStorage` 键并可在整页重载回填。`trigger("preview")` 与真实事件共用同一官方叠层路径。
- **宿主事件桥。** 继续订阅 `uiSession` 当前真实 `Session` 的公开快照（实际绑定 `notifier.onHostSessionSnapshot`），仅投影 `sessionId / running / pendingSubmissions.length / lastEvent`；不调用发送服务、不读取 / 保存正文。新 pending 或空闲直接进入 running 发出 `send`；`running:true→false`（含完成 / 停止 / 失败的统一结束信号）发出 `reply`。发送与回复分别默认约 `650ms`、`700ms` 延迟；在播时新事件只占一个待播槽，回复优先，当前轮自然结束后续播。切会话 / 初次绑定只建基线。宿主以后更改 Session / notifier 内部结构可能使桥不可用，不会伪造触发。
- **门禁与资源。** 会话叠层与预览要求浅色、动态允许、无模态、在会话界面且图集可用；首页原生舞台要求官方画布可见且首页空白无草稿。深色 / reduce / 模态 / 隐藏 / 离开即清待播与在播；媒体查询 `120ms` 对账只读比较、不绘制，随客户端生命周期运行并在卸载清理。空闲无会话叠层 rAF / canvas；真实绘制期间一条 rAF，至多 24fps。`getState()` 仍提供 `engine / trigger / activeSource / queuedSource / playbackSurface / config / host`，另报告 `officialAtlasReady` 与 `activeEngine`；API `version:"1.3.3"`。`engines.dsh`、`lib/index.js`、`cordis.patch.yml`、依赖清单无改动。

### 37 / 37 项最终隔离验收：全部通过

最终候选同步到 staging（源 / staging SHA-256 一致），在真实隔离宿主上以 Node 执行 `official-whale-qa.cjs`，**报告 `passed:37, failed:0, total:37, errors:[]`**，进程退出码 0，报告时间 `2026-12-24T12:48:25.334Z`。结果文件 `evidence/official133-qa-report.json`、原始日志 `evidence/official133-final-qa-console.log`，均位于工作区外 `C:\Users\Klein\Desktop\Purge test\dsh-official-skin-ops-20261223-2309`。截图 `evidence/official133-home-native.png`、`official133-conversation-dots.png`、`official133-conversation-code.png`、`official133-reply-dots.png`、`official133-reply-code.png`、`official133-panel-light.png`、`official133-mobile-dots.png` 等。

| 检查组 | 实测证据 |
| --- | --- |
| 默认值 / 设置面板 | API `1.3.3`、`officialAtlasReady:true`；首页、发送、回复默认均开；`intervalMs:9000`、`firstDelayMs:1800`、`sendDelayMs:650`、`replyDelayMs:700`。单个面板和按钮、文案说明首页与对话共用官方美术且不请求模型，3 个 checkbox 全勾，数字输入显示 9 / 1.8，无横向溢出 |
| 交互 / 持久化 / 边界 | 改两个事件开关、空闲间隔 12s、首轮 2.5s 即时生效并保存；整页 reload 回填；恢复默认三项全开；非法布尔回退；间隔夹到 5s / 120s，首轮夹到 60s，延迟夹到 0 / 5000ms |
| 首页原生保留 | 浅色首页 `engine:"native-fused"`、`overlay:false`；实际一轮 `5652ms`，配置间隔 5s 时下一轮空档 `5010ms`；深色取消、reduce 停播、normal 恢复 |
| 会话桥 / 预览 | 真实 `Session` 已接线、默认空闲、listener found；点击预览按钮 `trigger:"preview"`、`activeSource:"preview"`、`engine:"official-overlay"`、背景父节点 `dsh-ds-bg`、非旧自研；`pointer-events:none`、`aria-hidden`、`z-index:3`、`opacity:.42`；一轮预览 `5763ms` 后归零并清理 |
| 点阵 / 代码像素 | `1440×900` canvas backing 同尺寸；点阵阶段 `nonzero27587 / maxA102 / meanAlpha41.44`，代码阶段 `nonzero74536 / maxA115 / meanAlpha26.87`；无旧自研 `#dsh-ds-leap` / 自研 canvas；截图显示图集鲸形由点阵切换成蓝灰字符 |
| 发送 / 回复 / 排队 | 测试侧向真实 Session 监听器合成**只读**快照，不提交提示词。新 pending → `send` + `official-overlay`，发送阶段像素 `nonzero12439`；随后 running 去重；发送在播时合成回复结束 → `queuedSource:"reply"` 单槽；发送自然结束后 `reply` 接续（`queued:null`），回复点阵 `nonzero32402`、代码 `nonzero74220`，最后回空闲并清 canvas。空闲直接 running 的只读兜底也能触发 send |
| 独立开关 / 防护 | 仅回复开可触发 reply；仅发送开可触发 send；切深色立即取消并拒绝重播；reduce 取消并拒绝重播；可见模态遮罩取消在播 canvas |
| 清理 / 错误 | reload 后唯一面板 / 按钮、无残留叠层、默认配置回归；全程 `pageerror` 与插件 console error 为 0 |
| 响应式 / DPR2 | 移动 `390×844` + dpr2：canvas backing `780×1688`、CSS `390×844`、点阵 `nonzero49729`、`opacity:.42`、按钮不溢出 |

**真实时钟补充证据：** `official-whale-timing.cjs` 不截图阻塞播放、只读状态与临时像素，事件 `send` 后在默认延迟附近激活，发送口径一轮约 `5.708s`；回复在发送结束后自然衔接，回复口径约 `5.724s`，随后回空闲。见 `evidence/official133-timing.log`。本证据仍用只读合成快照，不等同于真实模型生成或真实用户界面录制。

### 未覆盖与注意

- 本版自动化证明当前隔离宿主下内嵌官方图集可见、两阶段切换、触发、排期与清理；没有独立人工美术评审、真实 GPU 帧时间基准或长期播放稳定性保证。截图取自隔离无头 Chromium，用户实际 Windows Desktop 的 GPU、缩放与字体可能略有差异。
- 会话验收是合成 Session 状态；没有向模型发出提示词或消耗额度。真实发送 / 回复请按 README 在浅色对话页实际观察。恢复的只是首页保留的既有行为，未对正在使用的用户窗口做强制刷新。
- 内嵌图集与短语来自第三方官方安装资源，许可与再分发边界见 NOTICE；插件 MIT 不覆盖鲸鱼美术 / 品牌。`README.md` 的示例账号、历史市场记录与旧版本记录不属于 `1.3.3` 的当前验证范围。

## 1.3.1：可配置触发、设置面板与会话事件回退鲸（2026-12-24 发布，已撤回）

> **历史记录。** 本版会话叠鲸为旧自研回退且默认关，已由 `1.3.3` 取代；不要把下文的 38 项、默认关、回退画布或部署标记 38 当作当前状态。

核对日期：2026-12-24（America/Los_Angeles）。包版本 `1.3.1`，诊断 API `version: "1.3.1"`，部署标记 `38`，收尾 `BUILD 20261224-0346`。环境沿用 `1.3.0` 的真实隔离宿主：本机 DSH `0.3.0-rc.5` 安装资源的服务端、客户端 bundle 与 Cordis fiber 在隔离 Web 入口运行，由 Playwright 驱动 Chromium 无头；staging 使用本仓库最终 `lib/client.js`（SHA-256 `BCDF6AE6B6FBBD9DCE8490FFEFC7AF03CB67A60B2C83EE990099CF92D96EC382`）。**这是隔离 Web 证据，不等同于原生 Windows Desktop 窗口、实体设备、真实 GPU 帧时间，或真实模型对话端到端。**

### 实现与宿主边界

- `engines.dsh` 保持 `^0.3.0-rc.1`，`lib/index.js`、`cordis.patch.yml`、包依赖与宿主文件未改，无新增依赖。改动都在客户端皮肤：`startLeapWhale()` 的触发调度 / 回退、只读 `uiSession` 订阅、属性 / 样式 / 设置面板与诊断 API。深色皮肤绘制和官方画布处理不增加新视觉；不增加鱼群或第二块官方鲸。
- **配置**：`DEFAULT_CONFIG = { homeAuto:true, onSend:false, onReplyComplete:false, intervalMs:9000, firstDelayMs:1800, sendDelayMs:650, replyDelayMs:700 }`，存浏览器 `localStorage` 的独立 `CONFIG_KEY`；`normalizeConfig` 对布尔值严格回退默认，对数值做夹限：`intervalMs 5000..120000`、`firstDelayMs 500..60000`、`sendDelayMs/replyDelayMs 0..5000`。`setConfig(patch)` 只接受已知字段并即时写回 / 保存，`resetConfig()` 删存储回默认，切主题不重置。面板输入只覆盖周期、首轮等待与三个开关；发送 / 回复微调延迟仅由 API 设置。
- **设置 UI**：皮肤在主题按钮左侧注入唯一一个滑杆按钮 `aria-label="鲸跃云澜触发设置"`（英文环境对应 label），`aria-haspopup="dialog"` / `aria-expanded` 随开关变化；一个 `role="dialog"` 面板含三个原生 checkbox、两个 `input[type=number]`（step 0.5 秒 / 1 秒）、预览与恢复默认按钮，Escape 关闭并更新 `aria-expanded`；没有实现把键盘焦点显式送回滑杆按钮，也未做完整键盘焦点圈测试。按钮只在主题服务可用、插件活跃时工作；面板不阻止真实发送。隔离验收核对唯一性、默认值与持久化、无横向溢出；不声明做了独立的人工美学 / 对比度审查。
- **首页周期**：保持 `1.3.0` 的原生优先路线。`armAuto(firstDelayMs)` 在浅色、正常动态、可见、非模态、首页且已有可见官方 `canvas[data-home-whale]` 时起一条 `setTimeout`；到期条件成立才 `triggerNative('auto')` 向官方画布发送合成主按钮点击，记录 `native-fused / auto`。官方正常播放由自身持续约 5.7 秒，皮肤通过 `MutationObserver` / rAF 观察并让位白鲸，消退后等 `intervalMs` 再排下一轮；不使用固定从起播计时的 interval。`manualTrigger("preview")` / 内部触发统一互斥：手动点、自动、预览或事件不会同时叠两条；播放中的事件按源码规则排一次。原生舞台缺画布、深色、减少动态、草稿、隐藏标签页或模态遮罩不会自动开播，条件消失清理定时器并复原白鲸。
- **发送 / 回复事件**：`setupHostBridge()` 通过 `themeService` 注入的 `uiSession` 找到当前 adapter / session；不调用发送服务，不读取消息字符。订阅真实 `Session` 变更（实际绑定含 `notifier.onHostSessionSnapshot`），只投影 `sessionId / running / pendingSubmissions.length / lastEvent`。`running=false` 时新增 pending（或空闲直接进入 running）作为一次 `send` 信号；`running=true→false` 作为一次 `reply` 信号，含正常结束、停止或失败对应的统一完成信号；初次绑定与切 session 只建基线。信号触发前默认延迟 650 / 700ms，最终经与回退相同的门控创建皮肤 `#dsh-ds-leap` 2D canvas（`skin-fallback`，`playbackSurface:"conversation"`），结束后清理、恢复白鲸；首页且有官方 canvas 时仍可优先用官方舞台。会话内不会用皮肤画布冒充官方 `native-fused`，且回退位于独立背景层。
- **待播 / 防护**：若 `send` 回退在播时收到 `reply`，只记一个 `queuedSource="reply"`，不创建第二个 canvas；当前动画自然结束后消费这一槽并播回复。再次事件不累加。关闭对应开关不发信号；两个都关，即使真实 Session 变化也不绘制。深色 / reduce / hidden / 模态 / 非可用会话使该次排期或绘制被取消；主题与媒体变化触发 `cancel()` / 重新同步周期。无宿主桥、非交互页面或会话尚未绑定，状态显示 `available:false` 并安全降级为仅首页 / 手动，不伪造回复。
- **减少动态对账**：Chromium 偶发漏发 `matchMedia('(prefers-reduced-motion: reduce)')` 的 change 时会恢复不了排期。最终客户端在生命周期内保留一条每 `120ms` 的 `setInterval` 对比当前媒体值与缓存值，不一致时调用 `onMotionPreference()`（停播 / 取消并等允许后重排）；正常事件路径照常工作。这条检查随客户端启用，在深色与空闲也存在，但只做轻量比较，不绘制或驱动鲸鱼；`dispose()` 清理 interval、事件、rAF、超时与回退 canvas / 诊断对象。它不是空闲零 timer；首页默认空闲时除此之外只有一条重播 `setTimeout`，动画 rAF 只在真实播放时存在。
- **API 与兼容性边界**：公开诊断对象在原有 `getState()` 等之外增加 `cancel()`、`getConfig()`、`setConfig(patch)`、`resetConfig()`、`openSettings()`、`trigger("preview")`。宿主会话桥使用本机 rc.5 宿主已有的 `uiSession` 注入服务与 `Session` 公共快照 / notifier；若未来 DSH 改内部字段、notifier 或注入契约，需要重跑本表。`getState()` 上报 `engine / trigger / activeSource / queuedSource / playbackSurface / config / host`，便于确认触发来自原生自动、手动、预览、send 还是 reply。

### 38 项隔离验收：全部通过

`node --check lib/client.js`、`node --check lib/index.js` 与 QA 脚本语法复检通过。最终 staging 上以 `node multi-trigger-qa.cjs` 运行，报告 `passed:38, failed:0, total:38, pageerrors / plugin console errors: 0`，收尾复跑报告时间 `2026-12-24T11:50:26.840Z`、进程退出码 0。产物在工作区外 `C:\Users\Klein\Desktop\Purge test\dsh-official-skin-ops-20261223-2309\evidence\multi131-qa-report.json`、原始运行日志 `multi131-qa-run.log`，以及收尾复跑日志 `multi131-final-qa.log`。

| 检查组 | 验收内容与实测证据 |
| --- | --- |
| 宿主与初始状态 | 关闭隔离首次运行登录对话框后浅色 / normal-motion 可用；`host.available:true`、`running:false`、`pendingCount:0`；恰好 1 个隐藏设置面板和 1 个皮肤滑杆按钮，原有 localStorage 键未被替换 |
| 设置 UI / 持久化 | 点击打开 dialog、`aria-expanded` 正确；默认勾选 homeAuto，onSend/onReplyComplete 关，interval `9`、first `1.8`；三 checkbox 与两数字输入即时写入配置；`localStorage` 保存，整页 reload 后重开面板仍回填；恢复默认回到 9000/1800/650/700 与三开关默认；Escape 关闭并更新 aria-expanded；深色下仍可打开且状态提示不活跃；无横向溢出 |
| 输入规范化 | 非法布尔回退；5 / 120 秒间隔边界与 0.5 / 60 秒首轮边界、发送 / 回复延迟 `0..5000ms` 夹限 |
| 自动首轮 / 周期 | 用 `firstDelayMs:500, intervalMs:5000` 实测首轮 `trigger:auto, engine:native-fused, playbackSurface:home`，自然结束一轮 `5626ms`（约 5.7 秒），下一轮从自然结束到新起播空档 `5019ms`（约 5 秒），不是每 5 秒强行重起 |
| 自动主题 / 动态 | 切深色立即 `active:false, stageActive:false, autoArmed:false`，继续观察保持空闲；切回浅色 `autoArmed:true`；reduce 停播且不排，保持空闲，normal 恢复后 `autoArmed:true` |
| 手动控制与预览 | 隐藏原生 canvas 后 `trigger("preview")` 走 `skin-fallback`、`playbackSurface:home`、`active:true`、`stageActive:false`，约 5.7 秒自然结束后恢复 `active:false` 且 canvas 数回 4；`cancel()` 同时排空 active/autoArmed |
| 模态遮罩 | 添加可见 `role=dialog aria-modal=true`（真实宿主首次登录层场景）后，首页自动暂停且 `trigger("preview")` 被拒绝，不创建在播回退 |
| 真实 Session 接线 | 从宿主注入的 `uiSession` 取到真实当前 session，绑定其真实 `Session` 的监听回调（`listenerFound:true, baseSession:true`）；**状态变化由测试侧合成只读快照触发，未向服务器提交提示词** |
| 发送信号 | 空闲新增 pending 后触发 `send` 回退：`active:true, activeSource:"send", engine:"skin-fallback", playbackSurface:"conversation", trigger:"send"`；随后的 running=true 与上一发送重复，不产生第二次；空闲→running 无 pending 也能兜底触发一次 |
| 回复信号与单槽排队 | 发送回退仍在播时合成回复完成 → `activeSource:"send", queuedSource:"reply"`；当前自然结束后变 `activeSource:"reply", trigger:"reply", queuedSource:null`，只排一次；仅开回复开关时也能由回复结束触发 |
| 关闭开关 / 重载 | 两事件开关均关时发送与回复变化后 `active:false, stageActive:false`，不绘制；reload 后仅剩 1 面板 / 1 按钮、api 1.3.1、配置回归默认 |
| 页面与插件错误 | 全程 `pageerror / plugin console error` 为 0；无未清理测试 DOM 影响结果 |

### 未覆盖与注意

- 会话验收是**在真实浏览器 / 真实 Session 对象上合成只读状态**，证明监听接线、信号分类、去重与排队，不等于发送一次真实模型请求并等待真实 GPU 回复的端到端测试；没有消耗真实提示词，也没有验证外部模型结束事件的所有异常分支。真实使用时请按 README 步骤实际发送 / 等一次回复观察。若宿主未来改 `Session` 的 `running` / `pendingSubmissions` / notifier 结构，桥可能报 unavailable 或不再收到触发，这是兼容性边界而非代发回退。
- 本版未重做 `1.3.0` 的 14 项原生 5.7 秒视觉核对或更早的 21 项移动触屏 / 原生融合目视全套；新回归确认了原生自动调度仍在、主题 / 动态 / 周期 / 预览控制及回退清理，但新设置面板的 DOM 尺寸 / 可访问属性和无溢出是自动核对，不是独立人工视觉审计；未测高对比模式、超窄屏触屏、真实 GPU 帧时间与长时间常驻开销。
- 减少动态对账 interval 在整个客户端生命周期内运行（约 8.3 次/秒的媒体查询读取），不只在播放时；开销未单独做 CPU profile，不宣称零常驻 timer。卸载 / 热重载由最终复跑与普通 dispose 测试覆盖。
- 官方“是否多小鱼”仍是 `1.3.0` 源码巡检结论：52 个公开 release tag 可取得历史中没有浅色小鱼群；`1.3.1` 没有新增鱼群。新增的会话回退鲸是**皮肤自己的可选视觉**，与官方原画布严格区分，不声称官方发布过该效果。系统 Windows 动画设置仍由 `prefers-reduced-motion` 控制，页面刷新 / 重启才载入新客户端。

## 1.3.0：浅色原生官方鲸鱼融合 + 自动重播（2026-12-24 发布）

核对日期：2026-12-24。包版本 `1.3.0`，部署标记 `37`，`BUILD 20261224-0252`。环境：本机 DSH `0.3.0-rc.5` 安装资源在隔离 Web 宿主中真实运行（服务端、客户端 bundle 与 Cordis fiber），Playwright 驱动 Chrome 无头；隔离 profile 的 `node_modules/dsh-official-skin` 为测试 staging 副本。**不等同于原生 Windows Desktop 窗口、实体设备或真实 GPU 帧时间测试。**

### 决策与边界

- 在 `1.2.0` 皮肤基础上作答「把 dsh-official-skin 自身与真正的官网动效融合」。比较后发现宿主已提供 `canvas[data-home-whale]`（`data-home-whale` 属性、`aria-hidden="true"`、默认 backing `1160×860` on 1440×900，原生由宿主自己绘制并交替形态）。决定**原生优先、自研只作回退**，因为重画或叠第二条鲸会违背“真正官方动画”并造成双重运动。
- 皮肤把官方 canvas 当作真实原生动效舞台，仅在浅色、插件启用且合法空白点击后让皮肤自己的白鲸让位。它不 preventDefault / stopPropagation，不替换官方事件处理，不复制官方位图，不读取/修改宿主文件来改变动画内容。
- 原生路径只写 CSS 渲染样式和皮肤 `.dsh-ds-whale` 的 `style.opacity`，帧循环只读当前时间；不创建自研 canvas，不改变官方原有尺寸、交替逻辑、绘制内容或 DOM。缺原生时仍走旧自研路径，两条互斥。
- 样式选择器：`html[data-dsh-ds-native-leap="on"] body:not([data-ds-dark-theme]) canvas[data-home-whale]`，默认 `opacity:var(--dsh-ds-native-whale-opacity,.90)`、`filter:var(--dsh-ds-native-whale-filter,grayscale(1) brightness(.50) sepia(1) saturate(6) hue-rotate(185deg) drop-shadow(0 0 .38px rgba(2,36,82,.95)))`。后者是为极细代码字与点阵对比做的渲染强化，不是官方默认肤色。CSS 变量可实时覆盖，卸载清 `data-dsh-ds-native-leap`。
- 白鲸让位沿用 `1.2.0`：`envelope=smooth01(clamp01(p/.16))*(1-smooth01(clamp01((p-.80)/.20)))`，`resting=state.dark?1:.72`，`opacity=resting*(1-.88*envelope)`，`DURATION=5700`。原生在播时约 `0.0864`，到结束回 `.72`；深色、离开首页、reduce、dispose 即取消并复原。统计与测试证实原生路径零临时 canvas、零自研版鲸跃云澜节点、空闲零新增 rAF。
- `engines.dsh` 保持 `^0.3.0-rc.1`，`lib/index.js`、`cordis.patch.yml`、依赖与宿主 API 调用未新增。唯一运行时改动在客户端样式与 `startLeapWhale()`。

### 新增：空闲自动重播（部署标记 37）

- 自动调度只对**浅色空白新会话首页 + 可见的官方 `canvas[data-home-whale]`**生效：`armAuto(1800)` 后首次起表，`autoTick()` 在 `!dark && !reduce && visibleState!=='hidden' && !active && !pending && !stageActive && onHomeSurface() && 有官方画布` 时调用 `triggerNative('auto')`，再按 `AUTO_INTERVAL=9000ms` 续一条 `setTimeout`。每轮由官方自己持续约 `5.5～5.7s`，皮肤不重画也不产生自研版鲸跃云澜节点。
- 自动路径在诊断属性记 `data-leap-engine="native-fused"`、`data-leap-trigger="auto"`，向官方画布 `dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,button:0,detail:1}))`，复用官方 React 监听开始播放；手动空白路径仍直接由浏览器原生事件交给官方，**不写 `data-leap-trigger`、不派发合成事件**。两条路径都经过原有白鲸让位与蓝墨着色，不创建第二个鲸跃云澜舞台。事件失败则停止舞台清 trigger，不产生未捕获错误。
- 自动不作用于旧版缺官方画布的宿主；那里只有手动点击才走 `skin-fallback`。输入框有未发送草稿（`element.value`）或标签页隐藏时自动顺延，清空 / 回到前台下一个 tick 恢复；`prefers-reduced-motion` 在播放中变更会立即停舞台、恢复白鲸并清 timer；深色 / 离开首页 / 卸载清 timer 或让位。`cancel()` 不永久停止自动，`dispose()` 移除 media 监听并注销；切深色时 `cancel()`；切回浅色或允许动态调用 `resumeAuto()` 重新起表。发送消息或回复完成不会在会话页触发，因为官方舞台只存在于新会话首页。
- **官方并没有“多条小鱼一起游”**：核对 `dsh-v0.3.0-rc.5` 及可取历史（共检索 52 个 GitHub release / 53 个 tag，包含 v0.1.0-rc.7、v0.1.2-alpha.1、v0.1.5-alpha.1、v0.2.2-alpha.2、v0.2.3-alpha.1 等关键快照）后，`home-whale` 只有一块 `PixelWhale`，点阵 / 代码是同一条鲸的两个形态；`FishLogo` 是标题旁单枚悬停会动的鱼标，运行指示为单枚 `WhaleTail`。没有鱼群背景动画。README 只声明实际存在并经过验证的官方大鲸，不把单枚鱼标或忙碌指示说成鱼群。

### 自动调度隔离验收：14 项全部通过

`node --check lib/client.js`、`node --check lib/index.js`、`node --check tools/auto-whale-qa.cjs` 通过；在 staging 使用真实隔离宿主、真实 `canvas[data-home-whale]`、真实主题切换按钮、Playwright / Chrome 无头运行 `auto-whale-qa.cjs`，结果 `total:14, failed:0`，全程 0 页面错误。产物位于工作区外 `dsh-official-skin-ops-20261223-2309/evidence/auto-whale-qa/auto-whale-results.json`、截图 `auto-01-pixels.png` / `auto-02-code.png`、`evidence/auto-whale-qa.log`。

| 检查 | 实测结果 |
| --- | --- |
| A1 浅色空闲自动起播 | 页面就绪后无需点击，约 `1.8s`（页面 perf 约 `3.20s`）首次启动；诊断 `trigger:auto / engine:native-fused`；自研版鲸跃云澜节点不存在，零错误 |
| A2 周期 | 实测四轮起播时间，间隔 `8871 / 9109 / 8963ms`，与 9000ms 起表目标一致，允许浏览器主线程抖动 |
| A3 成形 / 消散 / 白鲸 | 四轮分别 `5517 / 5635 / 5617 / 5650ms`（正负采样帧容差）；峰值 raw 非零 `103520～112184`、`maxAlpha 115～131`；白鲸最低 `.0864`，结束 `raw=0`、`.72`；点阵 / 代码由官方交替 |
| A4 产物 | 连续两轮真实截图 `auto-01-pixels.png`、`auto-02-code.png`，无自研版鲸跃云澜 canvas、零页面错误 |
| A5 手动点击保留 | 真实空白点击 `(1400,840)`；`engine:native-fused`、`trigger:null`，一轮完整播放，自动标记不参与；原有手动路径未改成合成事件 |
| A6 输入抑制 | 点击官方输入框后 raw 全零、无 trigger、白鲸 `.72`、零错误 |
| B1 / B2 深色与回浅 | 深色观察超过一个周期（11s）零自动绘制，官方 `.18/grayscale(1)`、白鲸 `1`；切回浅色后自动重新起表、`resumeAuto()` 正常 |
| C1 / C2 / C3 减少动态 | reduce 时观察超过一个周期零绘制 / 零起表；允许动态后自动起表；播放中变 reduce 立即恢复白鲸 `.72`，之后不再触发 |
| D1 / D2 草稿互操作 | 焦点输入框写入“尚未发送的草稿”后，自动延续不触发；清空草稿下一个正常 tick 恢复自动播放，未调用发送接口 |
| E1 后台标签页 | `visibilityState=hidden` 时超过一个周期零自动绘制；切回 visible 触发 `visibilitychange` 后自动恢复 |

**边界**：本轮自动化覆盖隔离桌面 `1440×900` 的调度和官方兼容行为，未重做旧表里的移动触屏、缺原生回退、原生播放中 dispose 等项目；这些证据来自上一迭代 `36`（当时还是手动点击），代码只新增调度器等改动，原有测试资产保留。未对自动连播做 GPU 帧时间或长时间稳定性测量；普通 web 主线程 `setTimeout` 在页面节流、休眠或系统动画关闭时可能不按 9s 精确触发，这是有意让位给页面前后台与减少动态门控。实际使用仍建议系统开启 Windows「设置→辅助功能→视觉效果→动画效果」。

### 上一迭代（部署标记 36）的 21 项原生融合验收：保留的历史证据

以下为自动重播加入前，对手动原生融合、回退、移动与卸载的实测记录；旧记录中的“未发布”“空闲零 timer”等状态描述属于该次迭代，发布事实以顶部当前节为准。

运行 `node --check lib/client.js`、`node --check lib/index.js` 与验收脚本语法检查，然后以真实页面点击/悬停/主题按钮驱动隔离 rc.5 宿主。结果 `total:21, failed:0`，全部场景 `zero pageerror/console error`。脚本与证据在本工作区外 `C:\Users\Klein\Desktop\Purge test\dsh-official-skin-ops-20261223-2309\evidence\fusion-qa\fusion-results.json`、截图 `fusion-pixels.png` / `fusion-code.png` / `fusion-mobile-pixels.png` / `fusion-fallback-pixels.png` / `fusion-fallback-code.png`。

| 范围 | 结果 |
| --- | --- |
| 桌面浅色空闲 | 皮肤 version `36`、作用域 `on`；官方 canvas computed `opacity:.9`、蓝墨滤镜、rect `[280,40,1160,860]`、backing `[1160,860]`，原始 alpha 全零；白鲸 `.72/normal`；无自研版鲸跃云澜、无舞台启动（`data-leap-engine` 为空） |
| 官方 hover 小鱼 | `animate` 子节点 `0→1→0`，transform 由 none 到矩阵再到 none；未被融合改动 |
| 首轮点阵（第 1 次空白点击） | 450ms raw `nonzero428,maxA25,sumA2902`；1500ms raw `nonzero78317,maxA102,sumA2663075`（alpha 会随采样帧相位浮动，验收以合理区间+raw非零+目视确认）；后台 engine `native-fused`、无自研 overlay、白鲸 `.0864`；最终截图 `docs/preview-light.png` 目视复核蓝点清楚、标题/输入可读 |
| 首轮结束 | 官方原始 alpha 归零、无自研节点、MutationObserver `#dsh-ds-leap` 记录为空、白鲸恢复 `.72` |
| 第二轮代码（第 2 次空白点击） | 1500ms 官方原画布切到代码字符，raw 非零（实测峰值随帧相位变化，验收范围 `80..150`）、computed `.9`、白鲸 `.0864`、无自研节点；最终截图 `docs/preview-light-code.png` 目视复核蓝墨代码鲸可辨 |
| 第二轮结束 | 原生自行消散归零、白鲸 `.72`、两轮全程没有自研版鲸跃云澜节点增删 |
| 输入抑制 | 点击 composer input 后650ms raw 仍 `nonzero0,maxA0`、无 overlay，无错误 |
| 深色 | 官方 computed 恢复 `opacity:.18` / `grayscale(1)`；皮肤白鲸 `opacity1/screen`；深色点击空白官方仍按自己默认绘制、无皮肤 overlay；全程零自研版鲸跃云澜节点 |
| 回到浅色 | 官方 `.9` 蓝墨滤镜恢复、白鲸正常、无 overlay |
| CSS 调参 | `--dsh-ds-native-whale-opacity:.5` 与 `--dsh-ds-native-whale-filter:grayscale(1)` 即时生效；移除后回 `.9` 与原滤镜 |
| 减少动态 | `prefers-reduced-motion:reduce`：点击800ms 后 raw全零、无 overlay、无页面错误；小鱼 animate 0 |
| 缺原生回退 | 仅临时从页面 DOM 移除官方 canvas：自研 `skin-fallback` 首轮 `pixels`、backing `1440×900`、白鲸 `.0864`；结束干净移除回 `.72`；第二轮 `code`；两轮结束清理完成，Observer 恰 `added/removed` 两对，零错误。测试不改宿主源码/磁盘官方模块 |
| 空闲卸载 | `window.__dshDsDispose()` 后根节点/作用域/实例 `/leap` 归零，官方样式恢复 `.18/grayscale(1)`，零错误 |
| 移动触屏仿真 | `390×844@2x,isMobile,hasTouch`：官方 canvas rect `[0,40,390,804]`、backing `[780,1608]`，空白 `(350,784)` 点击1500ms 后 raw `nonzero125083,maxA102,sumA4800395`，computed `.9`、白鲸 `.0864`、无 overlay、零错误；已目视复核 `docs/preview-light-mobile.png` |
| 播放中离开首页 | 临时隐藏官方 hero `brand.mark` 的首个子元素令 `onHomeSurface()` 不再成立：1100ms 白鲸 `.0864`、raw非零；350ms 后白鲸 `.72`、无 overlay，原生仍继续自我播放后 raw归零，零错误 |
| 播放中切深色再切回 | 1000ms 舞台在播白鲸 `.0864`；切深色350ms 后白鲸 `1/screen`、官方 `.18/grayscale(1)`、无 overlay；切回浅色550ms 后白鲸 `.72`、官方 `.9`、无 overlay，零错误 |
| 播放中卸载 | 900ms 舞台在播白鲸 `.0869`；dispose 后皮肤/作用域/实例归零，官方保持 `.18/grayscale(1)` 并在其自身节奏下继续绘制后归零，皮肤不再写入，零错误 |

### 目视记录与未覆盖

- 实际检查了最终桌面点阵、代码、移动截图与回退截图。最终蓝墨滤镜是在隔离真实官方 canvas 上对比多个候选后选定（`ops/tools/fusion-tune.cjs` 与 `evidence/fusion-tune/`）；最初只调 `.9` 时原生点阵虽在但过淡、代码几乎难读，最终加投影与饱和度后清晰许多；常驻白鲸必须同步让位，否则最先的版本里其大块白点会盖过官方蓝鲸。
- 未对官方原生播放统计帧时间；`1.2.0` 的自研帧样本不适用于官方渲染器，不能宣称原生帧率性能。未在真实 Windows Desktop 窗口、实体手机、其他浏览器、真实GPU或长期重复播放压力下复测。调参截图仅作设计依据，不替代实际视觉验收。
- 宿主官方画布由 `data-home-whale` 属性与可见布局定位；若未来 DSH 改名、改结构或去掉画布，`findNativeHomeWhale()` 返回空，手动点击会走自研回退，自动调度只向官方画布派发事件因此不会在旧宿主伪造官方鲸，应在新宿主版本重新执行本表验收。本表记录部署标记 `36` 的手动原生融合历史证据；`1.3.0` 正式发布的定时调度与最终部署标记 `37` 的 14 项实测见顶部当前节。

## 1.2.0：浅色专属鲸跃云澜与 0.3.0-rc.5 回归

核对日期：2026-12-24（Asia/Taipei）。插件版本：1.2.0。宿主基线：本机 DSH `0.3.0-rc.5` 安装资源（真实服务端、客户端模块与 Cordis fiber），在隔离 Web 入口由 Playwright / Chromium 加载；不等同于原生 Windows Desktop 窗口或真实 GPU 设备的实机复测。

### 兼容结论

- 本次是客户端视觉与交互增强，**没有新增 DSH API、插槽、配置项或依赖**。`engines.dsh` 保持 `^0.3.0-rc.1`，`lib/index.js`、`cordis.patch.yml` 与包加载方式未改；`1.1.12` 的 `ctx.effect` 销毁清理、主题切换与弹窗门控逻辑继续保留。
- 鲸跃云澜只在浅色门禁内创建独立 2D canvas；深色分支、极光 / 星座 / 粒子鲸鱼着色器、玻璃主题样式与主题服务调用未被本版改写。QA 复核了深色点击不触发、播放中切深色立即取消并恢复 `opacity: 1` / `screen`，以及切回浅色无残留。
- 部署版本标记由 `34` 更新为 `35`；`window.__dshSkinStats` 仍为只读诊断字段。新的临时 canvas 在结束、取消或宿主销毁时移除，未增加 WebGL 上下文。NPM 包版本由 `1.1.12` 升为 `1.2.0`。

### 新效果的宿主定位与触发边界

| 项目 | 实现与核对结果 |
| --- | --- |
| 首页判定 | 使用真实宿主插槽 `[data-slot="conversation.hero.frame"]` 且检查其可见布局；会话页或没有首页 hero 时不触发，点击落在浮层上也不在 hero 内。未新增对哈希类名的依赖 |
| 主题判定 | 沿用 `body[data-ds-dark-theme]` / 本插件浅色类；`dark` 时不触发，切深色即时取消 |
| 点击过滤 | 监听 `document` 的 `click`（`passive: true`），检查 `closest` 交互元素（输入、按钮、链接、菜单、可编辑 / 选中文字等）与到主区域的命中；输入框、+ 按钮、侧栏、标题/标签、仅 hover 都不触发。只响应 `button === 0` 的主按钮空白点击 |
| 动态效果偏好 | `matchMedia("(prefers-reduced-motion: reduce)")` 为真时不触发；运行中变为 reduce 也会取消 |
| 连续点击 | 播放锁防止重入；结束后下一次点击切换形态（点阵 → 代码 → 点阵…），不累积实例 |
| 页面变化 | 离开首页、启动新会话或 `fiber.dispose` 时取消并移除 canvas；白鲸恢复浅色 `0.72` / `normal` 或深色 `1` / `screen` |
| 可访问性与输入 | 鲸跃云澜 canvas 设置 `pointer-events: none`、`aria-hidden="true"`，不抢焦点、不拦截输入；原有按钮和输入框保持可用 |
| 资源来源 | 鲸形来自同一 bundle 的 `WHALE_SVG` 并在浏览器内栅格化；点阵与代码由本地 2D canvas 实时绘制，不加载官方视频、图集、远程字体或新增图片请求 |

### 实际执行的回归与性能样本

测试脚本以真实隔离宿主的公开页面交互（键鼠点击、主题按钮、真实 `fiber.dispose`）运行，证据为 `qa.log`、`qa-results.json` 与截图；**22 项，全部通过，桌面场景 0 页面错误 / 0 控制台错误**。此外用独立脚本复跑 4 项播放中取消检查，全部通过，见下表“播放中取消”一行。

| 范围 | 结果 |
| --- | --- |
| 桌面 `1440×900` 触发与抑制 | 浅色空闲无鲸跃云澜；输入框、+ 按钮、侧栏、标题/标签、仅 hover 均不触发；第一次空白点击 `pixels`，下一轮点击 `code` |
| 生命周期与白鲸让位 | 单次 5.7 秒，结束后自动移除 canvas、无实例残留；白鲸在跃起时最低约 `0.086`，结束后恢复 `opacity 0.72` / `normal`；播放中重复点击被忽略 |
| 完整帧时间采样 | 5.8 秒收到 835 帧；平均间隔 `6.97ms`、p95 `7ms`、最大 `27.7ms`。测试机为隔离无头 Chromium（虚拟/软件图形环境），只能说明该环境短时流畅，不代表其他 GPU、其他浏览器或长期帧率 |
| 主题切换 | 播放中切深色：`dark=true`、`leap=false`、无 canvas、`opacity 1`、`screen`；深色空白点击 600ms 仍无鲸跃云澜；切回浅色 1.6s 后无残留并可再次播放 |
| 高 DPI | `1440×900`、`deviceScaleFactor=2`：backing store `2880×1800`，CSS 尺寸 `1440×900`，边缘清晰；结束后清理干净 |
| 窄屏触屏 | `390×844`、DPR 2、`isMobile` / `hasTouch`：backing store `780×1688`，空白点击可播放、截图已复核；窄屏下鲸跃云澜自动缩到较小尺寸，不遮挡主要交互 |
| 减少动态效果 | `prefers-reduced-motion: reduce`：空闲、切换浅色与点击空白 700ms 后均不创建 canvas，白鲸保持 `0.72` |
| 播放中取消 | 独立 4 项检查全部通过：播放中撤下 hero 的 `conversation.hero.brand.mark` 插槽以模拟离开首页，下一帧移除 canvas、白鲸从 `0.0864` 恢复到 `0.72` / `normal`；播放中调用 `emulateMedia({ reducedMotion: 'reduce' })` 同样立即取消并复原；取消后再次点击空白不会重启；全程 0 错误 |
| 既有实例生命周期回归 | 通过。真实 `fiber.dispose` 前后：插件根 / canvas / 主题按钮 / 实例登记 `1 / 3 / 1 / 1 → 0 / 0 / 0 / 0`，待执行 rAF `3 → 0`，超时 / 间隔定时器均 `0`，观察者 `0`；window/document 监听 `34 → 20`（剩余 20 均宿主所有）；两个 WebGL 上下文 `isContextLost()` 为真，宿主 UI 仍可用 |
| 目视验收 | 已查看桌面点阵、代码、深色取消、DPR2 与移动端真实页面截图；浅色点阵与代码形态清晰可辨，原有标题、输入框、按钮仍可读可点 |

### 未覆盖

本版未在真实 DSH Desktop 原生窗口重新做完整实机回归、Windows 标题栏、原生右键菜单、完整会话流、其他浏览器 / 真实 GPU 驱动、长期连续播放或多次热重载压力测试；移动端为 Playwright 视口仿真而非实体手机。真实 Desktop 部署通过 `desktop` profile 的本地 `link:` 指向仓库，更新后需完全退出并重新打开 DSH Desktop 才会加载新的页面 bundle；上述隔离宿主证据不冒充该原生窗口实测。`1.1.12` 及更早记录保持各自原有验证范围。

## 0.3.0-rc.5 兼容性复核与重载生命周期加固（1.1.12）

核对日期：2026-12-24（Asia/Taipei）。插件版本：1.1.12。宿主：本机 DSH `0.3.0-rc.5` 的安装资源，使用其服务端与客户端模块在隔离 Web 入口中加载（不等同于完整 Desktop 窗口）。

### 结论

`0.3.0-rc.5` 未发现要求迁移皮肤调用方式的破坏性变化。`engines.dsh` 继续为 `^0.3.0-rc.1`，`lib/index.js` 与 `cordis.patch.yml` 不变；`1.1.10` 对不可见常驻浮层的动画门控修复继续保留。`1.1.12` 的重点不是改写视觉层，而是把客户端销毁接入宿主 Cordis fiber 生命周期，并补齐重载 / 卸载时的资源清理，避免旧实例的节点、动画、定时器、观察者、监听与全局状态残留。

### 一手源码与运行态核对

| 项目 | 结论 |
| --- | --- |
| 宿主版本与兼容检查 | 本机安装资源的 `@deepseek-ai/dsh` 为 `0.3.0-rc.5`；声明仍为 `^0.3.0-rc.1`，宿主接受并加载客户端，无需放宽或收窄范围 |
| 客户端模块加载器 | 继续接受 `window.__ModuleLoader__.load({ id, factory })` 与工厂返回的 `exports.apply`；隔离宿主成功装载 `1.1.12`，无页面错误或警告 |
| 主题服务与 DOM 契约 | 继续使用 `theme.getTheme()` / `theme.setTheme()`、`theme/change` 与 `body[data-ds-dark-theme]`；真实点击切换浅色 → 深色成功，重载后保持深色 |
| 主题按钮插槽 | `conversation.session.header.utilities` 与 `shell.overlay` 的注册方式不变；无活动会话 header 时保留一个浮层按钮，主题切换后仍只有一个 |
| Cordis 生命周期 | `ctx.effect(execute)` 接受清理回调，宿主释放插件 fiber 时执行；`1.1.12` 在 `apply` 注册本插件的幂等 `disposeInstance`，真实 `fiber.dispose()` 触发成功 |
| 部署标记 | `container.dataset.version` 更新为 `34`；`window.__dshSkinStats` 继续提供只读诊断字段，销毁后清除 |

### 本次优化范围

- `disposeInstance` 作为唯一收尾入口并保持幂等：移除本插件的背景根、样式、按钮和诊断对象，删除当前实例登记，并仅在全局钩子仍指向自身时清除。旧版 `window.__dshDsDispose` 与遗留迁移定时器继续兼容清理。
- 取消极光、星座与鲸鱼的三条 `requestAnimationFrame` 循环，取消主题对账、外壳调度、主题切换冷却与重试、过渡回调等超时 / 间隔定时器；重试最多 8 次且在销毁时终止。异步图片加载与主题变化在实例已销毁后直接返回。
- 断开主题与外壳的 `MutationObserver`，移除 window / document 上的本插件监听，包括 `resize`、`visibilitychange`、`mousemove`、`mouseleave`、`change`、主题媒体查询与 `dsh-ds-shell-change`；只操作本实例自己注册的句柄。
- 仅释放本插件创建的两条真实 WebGL 上下文（`WEBGL_lose_context.loseContext()`）；第三个 canvas 不是 GL 上下文。保留宿主 DOM 和界面交互，不重置全局主题，不修改宿主代码。

### 本次实际执行的验证

| 验证 | 结果 | 证据范围 |
| --- | --- | --- |
| 隔离 rc.5 Web 宿主加载 `1.1.12` | 通过 | 基于本机 `0.3.0-rc.5` 资源的服务端与客户端模块启动；无页面错误或警告；部署标记 `34` |
| 真实页面主题与重载回归 | 通过 | 关闭首次启动的可见引导弹层后，`animPaused=false`；浅色 → 深色切换成功，浮层按钮始终唯一，重载后深色保持；页面无横向或纵向溢出 |
| 真实宿主 `fiber.dispose()` 生命周期测试 | 通过 | 见下方对照；剩余监听均为宿主自己的 `abort`、拖拽与网络状态监听，宿主页面主体继续运行 |
| 静态检查与打包 | 通过 | `node --check lib/client.js`、`node --check lib/index.js`，包清单与版本 `1.1.12` 核对 |

生命周期测试在同一真实页面通过 Fiber 调用 `fiber.dispose()`，销毁前后观测值如下：

| 观测项 | 销毁前 | 销毁后 |
| --- | ---: | ---: |
| 本插件背景根 / canvas / 主题按钮 / 实例登记 | 1 / 3 / 1 / 1 | 0 / 0 / 0 / 0 |
| `requestAnimationFrame` 待执行回调 | 3 | 0 |
| 超时定时器 / 间隔定时器 | 2 / 3 | 0 / 0 |
| `MutationObserver` | 3 | 0 |
| window / document 监听总数 | 33 | 20（全部属于宿主） |
| 插件统计对象 / 全局清理钩子 | 存在 | 已清除 |

销毁后 `window.__dshSkinStats` 为 `null`，插件残留的外壳、过渡、迁移引用均为假，body 上的皮肤类与背景状态已恢复；宿主页面仍可用。测试对 `mousemove` 额外按调用栈归因：销毁前存在本插件为极光、鲸鱼、星座注册的监听，销毁后只留下宿主拖拽逻辑的两个监听，因此“监听数回到 20”不是简单比较数量得出的结论。

### 未覆盖

本次未在真实 Desktop 窗口重新覆盖原生 Windows 标题栏、完整会话流程、移动侧栏、触屏、其他浏览器 / GPU 驱动、长期帧率性能或多次热重载压力。隔离 Web 宿主使用真实 rc.5 资源和真实 Cordis fiber，但不渲染为桌面应用外壳；这些边界不因历史版本在 Desktop 上的记录而消失。`0.3.0-rc.4` 及更早记录保持各自原有验证范围。

## 0.3.0-rc.4 兼容性复核与动画门控修复

核对日期：2026-12-18（Asia/Shanghai）。插件版本：1.1.11（运行时与首次发布修复版 1.1.10 相同，仅同步发布文档与版本元数据）。宿主：DSH `0.3.0-rc.4`（Desktop，本机 `desktop` profile，`link:` 安装）。

### 结论

`1.1.9` 在 `0.3.0-rc.4` 下能加载，但背景动画的弹窗门控会误判。旧实现只用 `document.querySelector(PANEL_SELECTOR)` 判断是否有浮层；新版及配套界面会把不可见的 `role="dialog"` / `aria-modal="true"` 节点常驻在 DOM 中（例如 `display:flex` 但布局矩形为 `0×0`）。`busyDialog` 因此恒为真，极光、星座和鲸鱼的 `requestAnimationFrame` 循环每帧都在 `isBusy()` 提前返回，表现为粒子交互和动态背景完全静止。

`1.1.10` 只修复该门控，不依赖改写宿主代码。`engines.dsh` 原本的 `^0.3.0-rc.1` 已覆盖 `0.3.0-rc.4`，无需扩大声明范围；宿主入口 `lib/index.js`、Cordis 配置和公开主题接口用法未改。`0.2.x` 宿主仍应使用 `1.1.8`。

### 修复范围

- 动画门控只把**当前可见**的浮层算作弹窗：节点已连接、非 `hidden`、非 `inert`、非 `aria-hidden="true"`，布局矩形宽高大于零且与视口相交，自身与祖先计算样式均非 `display:none`、`visibility:hidden/collapse`、`content-visibility:hidden` 或近乎全透明。
- `MutationObserver` 的观察根移到 `document.documentElement`，可感知挂载在 `#root` 之外的浮层；外壳扫描仍只处理 `#root` 内新增节点。DOM 变化时强制重算门控，动画循环每 250ms 最多重算一次，以覆盖只改样式、类名或 `aria-hidden` 的开关方式。
- 真正可见的弹窗仍会暂停背景动画，关闭后自动恢复；查询或布局读取异常时选择继续动画，避免再次永久冻结。
- 部署版本标记从 `32` 更新为 `33`；`window.__dshSkinStats.animPaused` 是只读诊断字段。

### 本次实际执行的验证

| 验证 | 结果 | 证据范围 |
| --- | --- | --- |
| 本机真实 DSH Desktop `0.3.0-rc.4`（`link:`，刷新后加载新客户端） | 通过 | 不可见常驻浮层存在时 `animPaused=false`；三条 WebGL 循环持续绘制；指针移动会更新鲸鱼 `uMouse` 并产生画面变化；部署标记 `33` |
| 真实页面自动回归 | 通过 | 35 项全部通过，包含隐藏浮层不暂停、可见弹层暂停、关闭后恢复、主题切换、布局与重载检查 |
| 真实页面视觉复核 | 通过 | 深色与浅色实拍均已目视检查，粒子鲸鱼清晰可见、主题切换正常、只有一个主题按钮 |
| 静态检查与打包 | 通过 | `node --check lib/client.js`、`node --check lib/index.js`、`npm pack` 文件清单与校验；npm 1.1.10 已发布并核对修复代码与 attestation，1.1.11 仅同步文档与版本元数据 |

### 未覆盖

未在本次重新覆盖其他浏览器或 GPU/驱动、移动侧栏、原生 Windows 标题栏、长期运行稳定性与帧率性能；真实页面的自动和目视验证不等同于这些结论。`0.3.0-rc.1`、`0.2.2-rc.3` 等下列历史记录保持各自原有验证范围，不因本版发布而扩大。

## 0.3.0-rc.1 兼容性复核

核对日期：2026-12-13（Asia/Taipei）。插件版本：1.1.9。宿主：DSH 0.3.0-rc.1（Desktop，本机安装）。

### 结论

旧声明 `^0.2.1-rc.5 || ^0.2.2-rc.1` 把整个 `0.3.x` 排除在外，真实宿主在启动兼容检查阶段就拒绝加载，插件不会建立 fiber。1.1.9 把 `engines.dsh` 上移到 `^0.3.0-rc.1`，在本机 Desktop 的 `link:` 安装下实测加载成功。客户端运行时代码、Cordis 配置与部署标记（`32`）与 1.1.8 相同，本次没有功能性改动。

### 一手源码与运行态证据

| 项目 | 结论 |
| --- | --- |
| 宿主兼容检查 | `@deepseek-ai/dsh-app-boot` 的 `plugin-compatibility.ts`：存在 `engines.dsh` 时只用它判断，`peerDependencies` 不参与；比较使用 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })` |
| 客户端模块加载器 | `__ModuleLoader__.load({ id, factory })` 与 `require("react")` 仍可用，皮肤工厂签名未变 |
| 主题服务 | `theme.getTheme()` / `theme.setTheme(id)` / `overrideTokens(source, tokens)` 仍是同一契约 |
| 插槽注册 | `conversation.session.header.utilities` 中 `dsh-official-skin:theme-toggle`（order 15）为 `active`；`shell.overlay` 中 `dsh-official-skin:theme-toggle-overlay`（order 60）为 `active` |
| 声明边界 | 真实宿主接受 `^0.3.0-rc.1`；`0.2.x` 宿主不再接受 1.1.9，应继续使用 1.1.8 |

### 未覆盖

真实 WebGL 画面回归、GPU 性能、移动侧栏、原生 Windows 标题栏，以及长时间连续切换主题的稳定性。历史版本的验证范围不因本次发布而扩大。

## 0.2.2-rc.3 兼容性复核

核对日期：2026-11-14（Asia/Taipei）。插件版本仍为 `1.1.8`。

### 结论与版本依据

现有 `1.1.8` 可以继续用于 DSH `0.2.2-rc.3`，没有发现需要修改客户端、宿主入口或 Cordis 配置的迁移要求。上传源码中的运行时代码、清单及 Cordis 配置与作者正在使用的本地部署在规范化换行后内容一致；作者反馈该部署工作正常。本次维护只更新文档和市场说明，不创建新插件版本或覆盖已发布的 npm 包及原发布安装包。

截至核对时，官方最新发布为 [`dsh-v0.2.2-rc.3`](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.2-rc.3)，发布于 2026-11-13 15:56:55（Asia/Taipei），标签指向 `38a6a5c965aa99ab525161efb7cc5cf1fe62fced`。另核对当时默认分支 `master` 的 `39163dd30f703a79079e2d2446545cff3c453738`；默认分支上的后续提交与已发布安装包分别记录，不视作新的发布版本。

### 一手源码核对

- [模块系统](https://github.com/deepseek-ai/deepseek-harness/blob/38a6a5c965aa99ab525161efb7cc5cf1fe62fced/packages/client/modules/src/client/system.ts) 继续接受 `__ModuleLoader__.load({ id, factory })`、工厂返回的 `exports.apply` 和共享 React。`rc.1` 到 `rc.3` 的该文件未变；[插件装载](https://github.com/deepseek-ai/deepseek-harness/blob/38a6a5c965aa99ab525161efb7cc5cf1fe62fced/packages/client/modules/src/client/entries.ts) 对可选插件失败增加容错，没有要求改写皮肤的工厂接口。
- [主题服务](https://github.com/deepseek-ai/deepseek-harness/blob/38a6a5c965aa99ab525161efb7cc5cf1fe62fced/packages/client/ui-theme/src/client/index.ts) 保留 `getTheme`、`setTheme`、`overrideTokens` 和 `theme/change`；[ThemePresenter](https://github.com/deepseek-ai/deepseek-harness/blob/38a6a5c965aa99ab525161efb7cc5cf1fe62fced/packages/client/ui-layout/src/client/theme-presenter.ts) 保留 `body[data-ds-dark-theme]`。新增的启动主题偏好来源属性不替代这些接口。
- [会话插槽](https://github.com/deepseek-ai/deepseek-harness/blob/38a6a5c965aa99ab525161efb7cc5cf1fe62fced/packages/client/ui-conversation/src/client/contract/slots.ts) 保留 `conversation.session.header.utilities`；布局的 `shell.overlay` 仍可用于无会话时的浮动按钮。
- [宿主兼容检查](https://github.com/deepseek-ai/deepseek-harness/blob/38a6a5c965aa99ab525161efb7cc5cf1fe62fced/packages/boot/app-boot/src/plugin-compatibility.ts) 继续使用包含预发布版本的 SemVer 判断。现有 `^0.2.1-rc.5 || ^0.2.2-rc.1` 已覆盖 `rc.3`，不需要再追加一个等价的版本分支。
- 新版侧栏调整了滚动容器与渐隐层；渐隐层仍使用 `--dsw-specific-sidebar-fill`，本皮肤的深浅色覆盖均为 `transparent`。部分视觉修补继续依赖宿主哈希类名，源码接口核对不能替代实际布局检查。

### 本次实际执行的验证

| 验证 | 结果 | 证据范围 |
| --- | --- | --- |
| 已安装 DSH `0.2.2-rc.3` 的真实 `evaluatePluginCompatibility` | 通过 | 接受 `0.2.1-rc.5`、`0.2.2-rc.1/2/3` 和 `0.2.2`；拒绝 `0.3.0-rc.1` 边界输入 |
| 已安装 `rc.3` 的官方客户端模块加载器 | 通过 | 使用占位共享模块执行工厂、React/primitives 模块身份、`/client` 别名与皮肤 Web 元数据合同；不渲染皮肤画面 |
| 客户端与宿主入口 JavaScript 语法、宿主静态审计 | 通过 | 不执行实际 GPU 绘制；日志器异常不阻断插件加载 |
| 真实 React 18 + jsdom 的现有交互夹具 | 通过 | 单主题按钮、连续深浅色切换、header/浮动按钮让位、重复加载及 `shell.overlay` 失败兜底 |
| 透明令牌与标题栏 CSS | 通过 | 深浅色透明令牌、探测元素选择器、颜色及 `!important` 规则；不等同于原生标题栏实测 |
| npm 元数据及市场固定版本 | 核对为 `1.1.8` | 已发布 npm 的 `gitHead` 为 `fcb3d640561b329cd827c6935edc581db02f0320`，与皮肤市场既有固定版本一致 |

本次没有独立运行完整 DSH Web/Desktop 场景，也没有重新验证真实 WebGL 画面、GPU 性能、移动侧栏、触屏或 Windows 原生标题栏。作者的正常使用反馈、官方源码核对、真实宿主兼容函数和隔离 DOM 测试是不同证据。下面保留历次发布的核对记录，其验证范围不自动扩大到本次。

---

## 0.2.2-rc.1 历史核对

核对日期：2026-11-06。插件版本：`1.1.6`。

## 结论

没有发现本次 DSH 升级要求迁移皮肤客户端代码的破坏性变化。`1.1.6` 更新兼容声明、市场截图清单和文档；`lib/client.js`、`lib/index.js` 与 `cordis.patch.yml` 沿用 `1.1.5`。

旧声明 `^0.2.1-rc.5` 已经允许安装到 `0.2.2-rc.1`：DSH 宿主与 dsh-market 都启用了 `includePrerelease: true`。本版写为 `^0.2.1-rc.5 || ^0.2.2-rc.1`，明确列出新版本线，并让使用默认 SemVer 规则的工具也能识别它；这不是修复已确认的市场安装拦截。

## 一手来源

- [DSH 新版兼容性检查](https://github.com/deepseek-ai/deepseek-harness/blob/66491b05e3f05ad35bcdd4f6cd7ed26041d9e3db/packages/boot/app-boot/src/plugin-compatibility.ts#L51-L102)：调用 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })`，与旧版对应文件相同。
- [客户端模块系统](https://github.com/deepseek-ai/deepseek-harness/blob/66491b05e3f05ad35bcdd4f6cd7ed26041d9e3db/packages/client/modules/src/client/system.ts#L295-L350) 与 [Web seed](https://github.com/deepseek-ai/deepseek-harness/blob/66491b05e3f05ad35bcdd4f6cd7ed26041d9e3db/packages/client/web/src/seed.ts)：保留 `__ModuleLoader__.load({ id, factory })`、同步 `require` 和 React / primitives 的共享模块。
- [主题服务](https://github.com/deepseek-ai/deepseek-harness/blob/66491b05e3f05ad35bcdd4f6cd7ed26041d9e3db/packages/client/ui-theme/src/client/index.ts#L166-L268) 与 [ThemePresenter](https://github.com/deepseek-ai/deepseek-harness/blob/66491b05e3f05ad35bcdd4f6cd7ed26041d9e3db/packages/client/ui-layout/src/client/theme-presenter.ts#L14-L91)：保留 `getTheme`、`setTheme`、`theme/change` 及 `body[data-ds-dark-theme]`。
- [会话工具区插槽](https://github.com/deepseek-ai/deepseek-harness/blob/66491b05e3f05ad35bcdd4f6cd7ed26041d9e3db/packages/client/ui-conversation/src/client/contract/slots.ts#L237-L258)：保留 `conversation.session.header.utilities`。没有活动 header 时仍需浮动按钮兜底。
- [dsh-market 的版本判定](https://github.com/dsh-market/dsh-market/blob/main/src/discovery-compatibility.ts) 和 [安装来源选择](https://github.com/dsh-market/dsh-market/blob/main/src/sources.ts)：预发布版本纳入范围检查；条目关联 npm 后优先从 npm 安装。本次也执行了已安装的 `dshmarket@1.73.5` 中对应函数。
- [市场贡献指南](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md#screenshots--截图optional-recommended--可选推荐)：截图在插件仓库的 `screenshots.json` 中声明，下一次目录构建采集，无需再次申请收录。市场短介绍则来自独立 YAML 条目，修改它需要更新 PR。

## 已执行的验证

| 验证 | 结果 | 范围 |
| --- | --- | --- |
| 已安装 DSH `0.2.2-rc.1` 的真实 `evaluatePluginCompatibility` | 通过 | 旧范围与本版范围均接受 `0.2.1-rc.5`、`0.2.2-rc.1`，均拒绝 `0.3.0-rc.1` 边界输入 |
| 已安装 dsh-market `1.73.5` 的真实 `deriveHostCompatibility` | 通过 | 旧声明在 `0.2.2-rc.1` 被判为 compatible，安装目标为 npm 包名 |
| 两版官方 npm `ClientModuleSystem` | 通过 | 插件声明、factory / apply、共享模块与 `/client` 别名 |
| Chromium + 两版官方模块加载器 + 原皮肤 bundle | 通过 | WebGL2 可用；深浅色单击切换、DOM 浮动按钮与 header 按钮让位、普通不透明对话框、重复加载后一个背景 / 样式 / DOM 按钮 |
| JS 语法与 npm 打包检查 | 通过 | 客户端及宿主入口语法正确，包中包含截图清单与两张图片 |

浏览器检查使用简化 DOM 夹具、真实 React、真实模块加载器及皮肤代码；主题服务与插槽为测试替身。它不等同于完整 DSH Web / Desktop 实机回归，也不证明其他插件所有页面和窄屏布局都正确。

## 升级后仍应检查

新版增加了主面板包装节点、移动侧栏 drawer，并调整输入区层级。部分皮肤规则仍使用宿主哈希类名，即使 API 未变也需要看实际显示效果。请在真实宿主中检查启动、深浅色、无会话 / 已有会话、切换会话和工作区、输入框发送键悬停，以及设置和插件市场面板。移动侧栏与触屏本次没有完整验证。

`0.2.1-rc.5` 的既有实机使用记录与本次 `0.2.2-rc.1` 的源码 / 函数 / 浏览器验证是不同证据，不能混称全部场景已实测。

DSH `0.2.2-rc.1` CLI 自身要求 Node.js `>=24.9.0`。本插件的 Node.js `>=20` 声明只表示插件代码要求，不能替代宿主要求；Desktop 使用其内置运行时。

## 1.1.7 发布核对

核对日期：2026-11-07。`1.1.7` 的兼容声明与 `1.1.6` 相同；上文的宿主源码与浏览器证据仍是 `1.1.6` 的历史记录，不代表本版重新完成了这些验证。

本次对 `1.1.7` 执行了客户端与宿主入口的 JavaScript 语法检查、宿主入口静态审计，以及使用 jsdom 和真实 React 18 的隔离交互检查：

- 欢迎页只显示一个浮动主题按钮，不再无条件创建 DOM 兜底按钮。
- 连续点击主题按钮时，每次只调用一次主题服务，深浅色状态正确更新。
- 会话 header 显示按钮后，浮动按钮隐藏；header 隐藏后，浮动按钮恢复。
- 重复加载后，背景容器、样式节点和可见按钮各保留一个。
- `shell.overlay` 注册失败时创建可点击的 DOM 兜底按钮；宿主日志器异常不会中断加载。

夹具使用替身主题服务与插槽，不渲染真实 WebGL 画面，也不能验证 GPU 性能、真实宿主布局、跨屏 DPR 或触屏行为。本次未安装到真实 DSH profile；升级后的完整 Web / Desktop 使用场景仍需在宿主中核对。

## 1.1.8 发布核对

核对日期：2026-11-07。`1.1.8` 的兼容声明与 `1.1.7` 相同，客户端运行时代码来自用户提供的 `(8).7z`；前面的宿主源码、浏览器及实机记录仍属于各自的历史版本。

本次重新执行客户端和宿主入口语法检查、宿主静态审计及隔离 React/DOM 的单主题按钮、连续点击、header/浮动按钮让位、重复加载与插槽失败兜底检查。另外核对：

- 实际主题服务调用中的 `--dsw-specific-sidebar-fill` 在深浅色下均为 `transparent`。
- 实际注入的 CSS 对标题栏探测元素形状匹配，浅色 `#10151c`、深色 `#e8eef9` 均带 `!important`；切换主题后选择器匹配正确。
- 新增断言在 `1.1.7` 上失败，在 `1.1.8` 上通过；部署标记为 `32`。
- `screenshots.json` 和两张 PNG 继续保留，PNG 内容与旧版一致。

隔离 DOM 不完整模拟浏览器对内联样式和 `!important` 的级联。本次浏览器未能打开本地检查页，因此未验证真实浏览器的计算样式，也未验证 preload 的颜色下发或 Windows 原生 `titleBarOverlay` 渲染。未安装到真实 DSH profile；没有完整 DSH Web/Desktop 实机或 GPU 性能回归结论。

## 1.1.9 发布核对

核对日期：2026-12-13。`1.1.9` 的客户端代码、Cordis 配置、截图与 `1.1.8` 一致，只改了 `engines.dsh` 与文档；这是首个声明 `^0.3.0-rc.1` 的版本。

- 真实宿主证据见本文件开头的 `0.3.0-rc.1 兼容性复核`（本机 Desktop，`link:` 安装，插件 fiber 与两个插槽均为 `active`）。
- `npm pack` 产物为 12 个文件，与 `1.1.8` 的内容清单一致；`lib/client.js`、`lib/index.js` 通过 `node --check`。
- Release 附件为 `dsh-official-skin-1.1.9.tgz` 与 `dsh-official-skin-1.1.9.zip`，哈希以仓库内 `release/SHA256SUMS.txt` 为准（该文件在包外，不随附件分发）。
- 未完成：npm 上的 `1.1.9` 发布（本机 npm 凭据已失效），真实 WebGL 画面、GPU 性能、移动侧栏与原生 Windows 标题栏回归。
