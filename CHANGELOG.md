# 更新日志

本文件记录 `dsh-official-skin` 的所有版本变更，格式参考
[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

包版本以 `package.json` 为准，发布时同步 README、Git 标签与 npm 包。

## [1.4.0] - 2026-12-27

### 目标与保留项

- **保持深浅色观感、全部动效（极光/粒子鲸/星座/官方点阵与代码鲸、鲸跃云澜触发）、默认配置、设置面板草稿+保存流程、宿主契约与 `engines.dsh` 不变**，只优化主题切换与会话/面板切换时的主线程工作量。
- 不削减输入卡片/气泡的 `backdrop-filter` 玻璃材质（深色 `blur(12px)`、浅色 `blur(20px) saturate(1.45)` 原值保留），不关闭 GPU 加速，不改变颜色与透明度。

### 优化

- **主题切换过渡只挂壳层容器**：1.3.10 的 `body.dsh-ds-theme-anim *` 会给 13,000+ 节点全部建立颜色过渡，一次切主题触发约 2 秒样式重算和 >1 秒 long task；1.4.0 改为只对侧栏/主列/右栏、根壳层、对话容器、输入卡片、气泡与代码块等容器加 220ms 过渡，静止时无差异。
- **玻璃与卡片颜色改为 body 上的 CSS 变量**（`--dsh-ds-glass-bg/ring`、`--dsh-ds-card-bg/border/shadow`、`--dsh-ds-side-border`）：深浅取值与原 JS 内联颜色逐字一致，切主题由 CSS 一次更新，不再逐个重写内联样式；`apply()` 写入变量名后走 `glassKey` 短路，避免重复遍历。
- **主题刷新轻量化**：`applyThemeClass` 暂停 700ms（覆盖 420ms 过渡与宿主渲染），只调用 `__dshDsRefreshTheme()` → `scheduleShell(false, true, "theme")`，不做 deep scan；`requestThemeFlip` 在 `setTheme` 前立即 `pauseAnimations(700)`，暂停窗口从宿主重渲染开始。
- **交互暂停背景**：capture 阶段被动监听 `pointerdown/touchstart`（暂停 320ms）与 `wheel`（暂停 240ms），拖动、点击、滚动时让出主线程；不监听键盘，打字/输入法不冻结背景。星座在暂停期间不排 rAF，结束后由 `resumeTimer` 继续；极光/鲸鱼共享帧泵同步暂停并恢复。
- **玻璃扫描/分片任务减负**：punch 只扫描布局标签（`PUNCH_TAG_SEL`）并跳过已处理节点；分片 slice 3ms，新任务取消旧任务，不再链式重扫；`quickPunch` 读后批量写入并合并根；`sweepSoon` 由 6 帧降为 4 帧；会话内 `rootObserver` 只做动画面板相关判断，避免流式输出时对每批节点运行全量选择器。
- **轮询降频与事件化**：motion watch 1500ms（change 事件为主）、浮动主题按钮 3000ms + `dsh-ds-shell-change`/`resize` 即时对账、ThemeToggle 2000ms + 事件/resize、极光/鲸鱼 `onMove` 不再 `getBoundingClientRect` 强制布局。

### 验证（2026-12-27，本机 0.4.0-rc.1 新开 headless Chrome 1920×1020）

| 检查 | 实测结果 |
| --- | --- |
| 语法与版本 | `node --check lib/client.js`、`node --check lib/index.js` 通过；`package.json` 1.4.0、两处诊断 `version` 1.4.0、部署标记 `48`、`BUILD = "20261227-0055"`；页面无 pageerror |
| 长会话静止 3s | Task 0.908s、Script 0.028s、Recalc 0.194s、Layout 0.002s；animTicks 约 30Hz、animRenders 约 60/s；无 long task；scans 8、slow 0 |
| 主题切换（本地模拟 1.6s） | Task 0.786s（优化前 2.245s，−65%）；RecalcStyle 0.381s（优化前 2.038s，−81%）；long tasks 仅 1 次 69ms（优化前 89/1003/868ms）；skin scans 8→9（仅 +1），deepScans 6→6，slow 0 |
| 主题按钮真实点击（1.6s） | 首次点击后主题 dark→light：Task 0.798s、Recalc 0.265s、long task 1 次 91ms；连续三次点击实际在 light→dark→light→dark 间切换正常、无报错；测试结束已恢复全局 dark |
| 交互暂停 | 派发 `pointerdown` 后 180ms 内 animTicks 0 / animRenders 0；暂停结束 500ms 内恢复约 30Hz（16 ticks / 32 renders） |
| 玻璃与视觉 | composer `::before` 深色 `blur(12px)`、浅色 `blur(20px) saturate(1.45)`；玻璃 inline 使用 `var(--dsh-ds-glass-bg)`，计算值深色 `rgba(13,15,19,0.55)` / 浅色 `rgba(255,255,255,0.1)`；侧栏内联保持 transparent + `var(--dsh-ds-side-border)`；首页/长会话深色与浅色截图均目视与旧版一致 |

### 边界与未覆盖

- 优化前基线采自 DOM 13,406 的旧长会话；优化后长会话为新开窗口加载的 6,732 节点页面，DOM 规模不同，数字用于同机量级对比，不是严格同规模对照；主题按钮点击的 1.6s 窗口仍有 1 次 91ms 长任务（目标 <50ms 未达成），主要残留为宿主自身重写 body 令牌与 React 更新。
- 未做原生 Windows Desktop 窗口的 GPU 帧时间/整机 CPU 实测；未重跑完整设置面板保存流程、鲸跃云澜触发与移动端回归（历史证据保留，不并计为本版实测）。
- 公开分发核验（发布后补记，2026-12-27）：发布提交 `0e7bb029d0dd2febbeac128c0698bf9253750271`、附注标签 `v1.4.0`（tag 对象 `576670ab7b86d72295f737b12ef66895ae6b85b7`）；GitHub [v1.4.0 Release](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.4.0)（id `499353202`）5 个附件公开下载 sha256 与本地逐一相同（`dsh-official-skin-1.4.0.tgz` 3,585,347 B `247befbe…`、`.zip` 3,589,620 B `7f918324…`、`COMPATIBILITY-1.4.0.md` 108,469 B `b0de641c…`、`perf-theme-1.4.0.png` 1,134,028 B `deb1c023…`、`SHA256SUMS-2026-12-27.txt` `3af0da61…`）。npm `Publish to npm` 工作流 run `52084439466` / job `161048531820` 成功，`1.4.0` 于 `2026-12-27T08:57:27.667Z` 发布且为 `latest`；从 registry 下载的 tarball 3,585,296 B、sha256 `0042006f3a8a91849192e6f9df2c6b8540de2c572617abfc6396cee09ace70be`、shasum 与 integrity 均与元数据匹配，18 个文件解包 4,020,871 B，包内 `version=1.4.0`、`gitHead` 与本提交一致、客户端的 CRLF/LF 归一内容与仓库一致，并带 npm publish v0.1 与 SLSA provenance v1 两条 attestations。镜像仓库已同步至最新 `main`（相较发布提交仅包含 `README.md`、`CHANGELOG.md`、`docs/compatibility.md` 文档修正）且工作区干净；desktop profile 为指向本仓库的 link，实际加载 `package.json` 1.4.0 与仓库一致的 `lib/client.js`。完整报告：`backups/v1.4.0/public-verification.json`。

## [1.3.10] - 2026-12-27

### 修复

- **侧边栏恢复 1.3.6 及更早版本的彻底透明外观，去掉会形成「一层底色」的模糊玻璃板。** 1.3.8 为修复模糊失效给 `.mP3x-q_sidebarCol` 加了 `isolation: isolate; z-index: 20`，并把 `backdrop-filter: blur(18px) saturate(1.4/1.5)` 放到 `::before`；模糊真正生效后，侧栏下方偏暗的 `#dsh-ds-bg-dark` 径向渐变被抹成一块均匀的深色磨砂板，用户看到的正是「多了一层背景底色」。本版移除侧栏 `::before` 模糊伪元素与 `isolation/z-index`，深色/浅色侧栏仅保留 `background: transparent !important` 与右侧描边；`apply()` 内联同样只写 `background: transparent`。侧栏现在与主区共用同一张清晰底图（网格、极光、鲸鱼完整透出）。
- 版本同步：`package.json` `1.3.10`；`lib/client.js` 诊断 `version` `1.3.10`、部署标记 `47`、`BUILD = "20261227-0035"`；`engines.dsh` 保持 `^0.3.0-rc.1 || ^0.4.0-rc.1`；README、NOTICE、本文件与 `docs/compatibility.md` 同步。

### 验证与边界

- `node --check lib/client.js` 通过；Playwright 连接本机 GUI 核对：`.mP3x-q_sidebarCol` 计算背景 `rgba(0,0,0,0)`、无 `backdrop-filter`/`::before` 模糊、内联固定透明；对照 1.3.6 备份中的浅色预览图，侧栏均为底图直接透出、无额外板层。未重跑完整设置面板/保存流程交互回归。

### 发布状态

- **GitHub 已发布：** 主提交 `6f22946806e3322b0885e72f6fd0eccb9d879336` 已推送到 `main`；附注标签 `v1.3.10`（tag object `efffd35414833566c4f7305b4ce818560917d6a6`）已推送；[v1.3.10 Release](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.3.10) id `499334494`，`draft: false`、`prerelease: false`，5 个附件上传后 digest 与本地一致。
- **npm 已公开发布：** Trusted Publishing 工作流 run [52081736913](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/52081736913) 为 `completed / success`，job `161039905743` 的 `Publish: success`；约 2 分钟后 registry 可查 `1.3.10`，官方 tarball 3,999,152 字节、18 个文件，SHA-256 `4d54ee3ed4883722265032d8c24e7c0e0f08c02b4e8b52cec1a083ccee85c69d`、`shasum=429f2300691864e5599c11ac581ca812a03bc931`。
- 本机 `desktop` profile 通过 `link:` 直接加载仓库目录；已打开窗口需刷新或重启以加载 1.3.10 客户端脚本。

## [1.3.9] - 2026-12-27

### 修复

- **去掉侧边栏仍会出现的半透明底色蒙版。** `1.3.8` 中 `apply()` 每次外壳扫描都用内联 `!important` 把 `.mP3x-q_sidebarCol` 背景写回 `rgba(13,15,19,.55)`（浅色 `rgba(255,255,255,.10)`），而分片穿透任务随后又把它改成 `transparent`；普通扫描（`deep=false`）不触发穿透，两套写法来回覆盖，导致侧栏时而透明、时而出现一层深色底。本版把深色与浅色侧栏 CSS、`apply()` 内联写入统一为 `background: transparent`，只保留 `::before` 的 `backdrop-filter: blur(18px) saturate(1.4/1.5)` 与描边；`#dsh-ds-bg` 的暗色底图位于侧栏下方，不再额外叠一层半透明色块。
- 版本同步：`package.json` `1.3.9`；`lib/client.js` 诊断 `version` `1.3.9`、部署标记 `46`、`BUILD = "20261227-0030"`；`engines.dsh` 保持 `^0.3.0-rc.1 || ^0.4.0-rc.1`；README、NOTICE、本文件与 `docs/compatibility.md` 同步。

### 验证与边界

- `node --check lib/client.js` 通过；本机 DSH Desktop `0.4.0-rc.1` 真实窗口与 Playwright 逐层核对：`.mP3x-q_sidebarCol` 计算背景 `rgba(0,0,0,0)`、`::before` 模糊生效，内联样式固定为 `background: transparent !important` 且不再与 `apply()` 互相覆盖；`#dsh-ds-bg-dark` 的径向渐变在侧栏左侧本身即为深蓝（`rgb(8,15,24)`），无额外蒙版层。未重跑完整设置面板/保存流程交互回归。

## [1.3.8] - 2026-12-27

### 修复

- **修复深色（及浅色）侧边栏玻璃模糊失效。** `1.3.7` 把侧边栏 `backdrop-filter: blur(...)` 放在 `.mP3x-q_sidebarCol::before` 且 `z-index: -1`，但父列未建立堆叠上下文，伪元素逃逸到根堆叠上下文并排在 `#dsh-ds-bg` 极光/鲸鱼背景层之前绘制，采样不到背景 → 模糊不生效，背景网格直接穿透半透明侧栏，看起来像「侧栏没有完全渲染」。修复：给侧栏列加 `isolation: isolate; z-index: 20;`，把模糊伪元素关进侧栏自己的堆叠上下文（设置弹窗等 `fixed` 后代仍压在主内容之上）；深浅两套主题统一由 `::before` 承载 `backdrop-filter: blur(18px) saturate(1.4~1.5)`，浅色不再直接挂在列上，避免列成为 `fixed` 后代的包含块。
- **清理 `0.4.0-rc.1` 中已不存在的陈旧选择器。** 移除 `.an3wZg_composerSeat` 与 `.an3wZg_root`，统一使用 `[data-composer-seat]` 与 `[class*="_root"][data-phase]` 兜底；其余类名核对同 `1.3.7`。
- 版本同步：`package.json` `1.3.8`；`lib/client.js` 诊断 `version` `1.3.8`、部署标记 `45`、`BUILD = "20261227-0016"`；`engines.dsh` 保持 `^0.3.0-rc.1 || ^0.4.0-rc.1`；README、NOTICE、本文件与 `docs/compatibility.md` 同步。

### 验证与边界

- `node --check lib/client.js` 通过；本机 DSH Desktop `0.4.0-rc.1` 真实窗口截图对比：修复前后对比图归档在 `docs/preview-sidebar-glass-fix-1.3.8.png`。修复前侧栏背景网格锐利穿透、无模糊；修复后侧栏呈深蓝磨砂玻璃，极光与鲸鱼点阵被模糊、文字清晰。未重跑完整 Playwright 交互回归（设置面板、保存流程沿用 `1.3.5` 历史证据，不并计为本版实测）。

## [1.3.7] - 2026-12-27

### 目标与兼容范围

- **适配 DSH `0.4.0-rc.1` 的 CSS Modules 类名迁移。** 宿主在 `0.4.0-rc.1` 把布局、侧边栏、会话、工作区、右侧栏、消息气泡与代码块的 CSS Modules 类名整体换成新的构建哈希，导致 `1.3.6` 的类选择器全部失效且 `engines.dsh: ^0.3.0-rc.1` 被宿主的 `includePrerelease` 兼容判断拒绝；本版迁移选择器并把 `engines.dsh` 扩为 `^0.3.0-rc.1 || ^0.4.0-rc.1`，继续兼容 `0.3.x`。
- **保留全部外观与功能。** 深色极光 / 粒子鲸鱼、浅色官网 hero、官方同源图集的「鲸跃云澜」会话叠鲸、设置面板草稿 + 保存确认、共享 30Hz 帧泵、性能优化与默认值均不变；`lib/index.js`、`cordis.patch.yml` 与依赖清单不变。

### 实现

- `lib/client.js`（518,986 字节，SHA-256 `BE246D7BE99177C4E21DD28602E465A44E872661B84DBF099CF6079AD4DCF8E0`）把注入样式与运行时查询里的旧类名全部替换为 DSH `0.4.0-rc.1` 客户端实际使用的类名：布局 `mP3x-q_frame` / `mP3x-q_centerCol` / `mP3x-q_sidebarCol` / `mP3x-q_detailsCol` / `mP3x-q_rightbarCol`、会话视图 `V4vHZW_root` / `V4vHZW_frame`、工作区 `GAkraW_root` / `GAkraW_listArea`、侧边栏 `wtg9ga_root` / `wtg9ga_scrollFade`、右侧栏 `acoR2W_panel` / `acoR2W_root`、会话骨架 `an3wZg_composerSeat`、消息气泡 `YktDMq_bubble`，以及代码块 `YktDMq_block` / `x0dOuG_block` / `VIGPSq_block` / `VIGPSq_body` / `CZiK_q_block` / `CZiK_q_body` / `CZiK_q_copyButton` / `AhNOcG_block` / `AhNOcG_bannerWrap` / `dAOQIW_block` / `x5c08G_body` / `twcAya_body`；保留 `[data-slot=...]`、`[data-composer-seat]`、`[data-composer-card="true"]` 以及新增的 `[class$="_block"]` / `[class$="_bubble"]` / `[class$="_bannerWrap"]` / `[class$="_copyButton"]` 属性兜底，降低后续哈希变化的影响。
- 版本同步：`package.json` `version` 升为 `1.3.7`、`engines.dsh` 升为 `^0.3.0-rc.1 || ^0.4.0-rc.1`；`lib/client.js` 两处 `version` 为 `1.3.7`、部署标记 `dataset.version` 升为 `44`、`BUILD = "20261227-0748"`；`README.md`、`NOTICE.md`、本文件与 `docs/compatibility.md` 同步。

### 验证与边界

- `node --check lib/client.js` 退出码 0；对 `DeepSeek Harness 0.4.0-rc.1` 安装内置 `app.asar` 解出的客户端 bundle 做类名静态核对，确认新类名存在、旧类名不再出现在客户端 CSS 中；`plugin_manager list_bundles` 中 `dsh-official-skin` 的兼容状态由 `incompatible-version` 恢复为受支持（由宿主以 `includePrerelease` 对 `engines.dsh` 判定）。
- 本版为**类名迁移与兼容范围修复**，未做完整的浏览器端 Playwright 交互回归；外观、动效、设置保存流程的实现代码未改，`1.3.6` / `1.3.5` / `1.3.3` 的测试结论作为历史证据保留，不并计为本版实测。升级或重新加载后需刷新页面或重启已打开的 DSH 窗口。
- 本机 `desktop` profile 为 `link:` 开发安装，指向本仓库；公开用户仍按 README 的 npm / GitHub 安装方式获取。

### 发布状态

- **GitHub 已发布：** `main` 已推送主发布提交 `0aea12259543ab41da694713a16d9dadbd581010`（`feat: adapt DSH 0.4.0-rc.1 CSS Modules selectors (v1.3.7)`）；附注标签 `v1.3.7`（tag object `31a5c75139455d5052f8653ea534dcddfae3d55f`）已推送；[v1.3.7 Release](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.3.7) id `499302820`，`draft: false`、`prerelease: false`、`make_latest: true`，发布于 `2026-12-27T07:47:46Z`。
- **Release 附件（公开 URL 重新下载并核对 SHA-256 与本地一致）：** `dsh-official-skin-1.3.7.tgz` 3,404,186 字节 `ed4f0ef1…5debe2d6`；`dsh-official-skin-1.3.7.zip` 3,408,887 字节 `33017141…c2599f4d9`；`COMPATIBILITY-1.3.7.md` 94,031 字节 `0e62b424…25491624`；`SHA256SUMS-2026-12-27.txt` 277 字节。
- **npm 已公开发布：** 由 Release 事件触发 Trusted Publishing 工作流 run [52077150368](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/52077150368)（`Publish to npm`，`completed / success`，job `161025070957`）。registry `dist-tags.latest = 1.3.7`；官方 tarball 3,404,130 字节，SHA-256 `f9c57fc56a6c78cc23644ff87b87aa8920c071b847538eb8baab01af23d6e61f`，`shasum = a4081a963aa7a57b7094e7b21c8646ae4d30db88`，`integrity = sha512-a9LyMNbDsyl/ygLawjlfhA33w4oRcywvTCm4eQwTzMXb2UMwE0XerI5QfSlZvVA5KiwZ7bzZh9SfatnSpXat9A==`，`fileCount 17`，解包 `lib/client.js` 与仓库一致、`engines.dsh` 正确；附带 publish attestation 与 SLSA provenance v1。
- **本机 profile 复核：** `plugin_manager list_bundles` 中 `dsh-official-skin` 显示 `version 1.3.7`、`enabled: true`、`installed: true`，不再报 `incompatible-version`。公开核验报告归档在 GitHub 文件夹 `backups/v1.3.7/public-verification.json`。

## [1.3.6] - 2026-12-26

### 目标与保留项

- **保持现有外观与效果，只优化内部工作量。** 动效帧率与节奏、着色器、混合方式、透明度、颜色、主题 300ms 交叉淡入、会话叠鲸 24fps / 5.7 秒、设置面板与草稿 + 「保存设置」契约、默认配置、公开 API、`engines.dsh`、`lib/index.js`、`cordis.patch.yml` 与依赖清单均不变。**每个玻璃气泡独立的 `backdrop-filter: blur(12px)` 没有被删减、合并或降低，GPU 加速未被关闭，也未改用软件渲染。**
- 优化对象是本机约 144Hz 显示下，两条 30fps 常驻 rAF 循环在每个显示帧都被唤醒（即使没有任务到期）产生的空跑与无谓 WebGL 提交，以及界面切换 / 流式期间 DOM 观察与对话框 / 祖先样式检查的重复工作。

### 实现

- **共享 30Hz 动画帧泵**：`lib/client.js` 把极光与粒子鲸鱼两条常驻 rAF 合并为一条共享帧泵。每个任务按自己的 `interval`（33.33ms）维护 `nextDue` / `grid`；`onFrame(now)` 先收集本轮真正到期的任务，**没有到期任务时只续下一帧**，不计 `animTicks`、不经 `setTimeout(0)` 再次唤醒、不提交绘制；有到期任务时同步绘制并统一续帧，下一到期点按栅格等距对齐（`Math.floor((t + 0.5) / interval) * interval + interval`）。可见模态弹窗 / 不可见时沿用原门控且不注册 rAF，关闭后恢复；卸载时幂等取消帧与定时器。
- **界面切换扫描重构**：合并同一轮内关联的结构变更并把观察器限制在皮肤关心的自身节点、会话容器与对话框边界；读取阶段（几何 / 布局 / 样式）与写入阶段（`data-dsh-skin`、内联样式、大底板打透等）分相，读取结果当轮复用；玻璃标记异步到提交阶段批量应用，仍为每个气泡保留 `backdrop-filter: blur(12px)`；对话框可见性与祖先样式检查按帧缓存、按需与节流复用，不再每轮或每个候选节点重复查询布局 / `getComputedStyle`。
- **版本同步**：`package.json` 与 `lib/client.js` 诊断 `version` 升为 `1.3.6`，部署副本标记 `43`，`BUILD "20261226-0225"`；`README.md`、本文件、`NOTICE.md`、`docs/compatibility.md` 同步。未改视觉素材、着色器、默认配置、设置面板或宿主契约。

### 验证与基准

- `node --check lib/client.js` 通过；最终 `lib/client.js` 为 **518,156 字节**，SHA-256 `0DA3446CD2E47AEAD6DE29166EFC8FF422604EAB3C81BA98A10A66B658248714`，仓库与 staging 一致；staging 部署后重新验收，部署标记 `43`。
- **帧节拍（隔离 Chrome 无头，144Hz，基于本机 DSH `0.3.0-rc.5` 资源的隔离 Web 宿主；浅色）**：`verify-136.cjs` 5 秒窗口 `animTicks` 150（约 30/s）、`animRenders` 300（60/s），`errors: []`；新增合成气泡的 `bubbleBf` 为 `blur(12px)`、`bubbleSkin: "light"`、`viewBg` / `innerBg` 仍为 `transparent`，`scans: 6`、`slow: 0`、`maxScanMs: 1.4`。修改前基线同一脚本约 `animTicks` 149 / `animRenders` 298，但旧实现另有每个显示帧的空跑 rAF；现在是真正按到期任务约 30Hz 提交。
- **弹窗暂停**：`verify-pause-136.cjs` 可见弹窗打开时 `whileDialogOpen.ticks` / `renders` 为 `null`（帧泵未启动、无 tick 增量，无 rAF 空跑），`errors: []`；关闭后 3 秒窗口 `afterClose.ticksPerSec: 29.91`、`afterClose.rendersPerSec: 59.82`。
- **外观与减少动态**：`verify-visual-reduced-136.cjs` 浅 / 深主题切换正常（深色 `darkClass: true`、`bgClass: "dsh-ds-dark"`、`bodyDark: true`、白鲸 `opacity: "1"` / `mix-blend-mode: screen`、极光与鲸鱼 canvas 1440×900），0 页面错误；`prefers-reduced-motion: reduce` 下 4 秒窗口实测约 36.14 tick/s、42.12 render/s（极光较低帧率与鲸鱼 30fps 两条不同间隔任务共享一泵的并集唤醒，保持各自原有节奏）。
- **CPU / GPU 占用**（同机隔离 Chrome 无头、GPU flags `--enable-gpu --ignore-gpu-blocklist --use-angle=d3d11`；本轮修改前基线与最终客户端复测，单次数据，不代表所有机器或真实桌面）：
  - 深色常驻极光 + 粒子鲸鱼（7 秒窗口）：主线程任务 `0.8509s → 0.6683s`（约 −21%），Script `0.3669s → 0.2995s`，RecalcStyle `0.1049s → 0.0782s`，渲染进程 CPU `1.268s → 1.086s`，GPU 进程 CPU `1.892s → 1.465s`（约 −23%）；WebGL `drawArrays` 计数极光 462 / 鲸鱼 231，与基线完全相同（没有减少绘制帧）。
  - 合成流式（8 秒、18 个各带 `blur(12px)` 的测试气泡）：主线程任务 `1.5403s → 1.0786s`（约 −30%），Script `0.4818s → 0.3133s`，RecalcStyle `0.3209s → 0.2346s`，渲染进程 CPU `2.396s → 1.81s`，GPU 进程 CPU `4.253s → 2.812s`（约 −34%）；长任务 `1 次（最长 52ms）→ 0 次`，扫描次数仍为 5，18 个气泡仍各自带 `blur(12px)`，0 页面错误。
  - 结论：仍有明显 GPU 成本来自**每个气泡独立的背景模糊**；本次未削减它，也不以关闭 GPU 加速规避。若真实使用仍卡，可在后续版本单独评估保留视觉的玻璃实现或由用户主动选择的性能档，不默认削减效果。
- **边界**：上述为隔离 Web profile / Playwright Chrome 无头 / 合成 DOM 与只读快照结果，不等同于原生 Windows Desktop 窗口、真实模型对话端到端或真实 GPU 帧时间；`1.3.5` 的 25 / 25 设置保存与命名验收本轮未重跑，不并入本轮通过数。证据与脚本位于本轮 ops `evidence/perf-20261226/`。

### 发布状态

- **GitHub 已发布：** `main` 已推送至 `402140075adda08cb3668125251fd023508f244e`，附注标签 `v1.3.6`（tag object `0850a485b6d7a3433dfcf66dcd34f956f2057c16`）已推送；[v1.3.6 Release](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.3.6) id `497609072`，`draft: false`、`prerelease: false`、`make_latest: true`，于 `2026-12-25T18:33:09Z`（Asia/Taipei 2026-12-26 02:33:09）发布，target commit 与上述 main 一致。
- **Release 附件（均已从公开下载 URL 重新下载并核对 SHA-256）：** `dsh-official-skin-1.3.6.tgz` 3,398,594 字节 `a8ac1d14…cc054fa`、`dsh-official-skin-1.3.6.zip` 3,403,229 字节 `e320e05b…9341c138`、`COMPATIBILITY-1.3.6.md` 87,841 字节 `d6835cdd…7ac3ba`、`SHA256SUMS-2026-12-26.txt` 280 字节（下载附件校验和与本地 `SHA256SUMS-2026-12-26.txt` 完全一致）。解包后 GitHub 源码包与 npm 包内 `lib/client.js` 的 SHA-256 均为 `0DA3446C…8248714`。
- **npm 已公开发布：** `dsh-official-skin@1.3.6` 已由 GitHub Actions Release 触发的 Trusted Publishing 发布；`npm view dsh-official-skin version` 返回 `1.3.6`，`dist-tags.latest = 1.3.6`。官方 tarball `https://registry.npmjs.org/dsh-official-skin/-/dsh-official-skin-1.3.6.tgz` 为 3,398,552 字节（registry 重新打包，与 Release 附件字节数略异但内容一致），`integrity = sha512-Nouzvqc4+V2nzQFgEb1JnCC8XVtsfhrGTKFDn1p+ymiZuUqbgW5nGA8OJFLQqXC8s3+t8VdldOm4LHxuo3aUWQ==`（重新计算一致）、`shasum = 4a59d720a61152c4239f6aace5a58b3846d54b78`，解包 3,801,237 字节 / 17 个文件；解包 `package.json` 版本 `1.3.6`、`lib/client.js` SHA-256 与仓库最终客户端一致。npm 同时提供 publish attestation 与 SLSA provenance v1。
- **发布工作流：** run [51829868637](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/51829868637)（`Publish to npm`，event `release`，head `4021400`）`completed / success`，job `160235955224` success；日志确认 `npm notice Publishing to https://registry.npmjs.org/ with tag latest and public access`、`+ dsh-official-skin@1.3.6` 与 provenance 语句。
- **公开发布核验记录：** `release-v1.3.6/public-verification.json`；公开仓库 `main` 的 README 与客户端文件已重新拉取核对。`v1.3.6` tag 不移动；发布后回填文档的提交仅在 `main` 上。

## [1.3.5] - 2026-12-24

### 更名与同步

- **动效正式命名为「鲸跃云澜」**（英文 **Whale over Cloud Waves**）。设置卡片标题统一为「鲸跃云澜 · 触发设置」，界面说明、发送 / 回复选项、预览按钮、状态与诊断文案、截图说明及项目文档同步使用新名称；英文界面使用 `Whale over Cloud Waves`。内部皮肤标识、诊断 API、素材键与默认配置保持兼容，已有设置无需迁移。
- 本次为命名与文案版本：保留 `1.3.4` 引入的草稿 + 「保存设置」显式确认流程，以及 `1.3.3` 的浅色首页官方原生自动重播 / 真实点击、发送后 / 回复结束 / 预览的官方同源会话叠鲸与全部主题 / 减少动态 / 模态 / 卸载门控。未改默认值、动画帧率或视觉、`engines.dsh`、宿主契约及依赖。

### 实现与文档

- `lib/client.js` 同步标题、说明、选项、预览、诊断标签及中英文文案；`version` 与诊断 API 升为 `1.3.5`，部署副本标记 `42`，`BUILD = "20261224-0636"`；`package.json`、`NOTICE.md`、`README.md`、本文件与 `docs/compatibility.md` 同步。
- `docs/preview-whale-settings.png` 更新为 `1.3.5` 真实隔离宿主截图（新中文标题与蓝色「保存设置」可见）。

### 验证

- `node --check lib/client.js` 通过；验收源与 staging 的 `lib/client.js` SHA-256 一致：`D4D6FC0840B2E362460C7DDFE34B0891084833E4CFCC25ABAE526EC517DACADE`。
- 基于本机 DSH `0.3.0-rc.5` 隔离 Web 宿主（真实服务端、客户端 bundle 与 Cordis fiber，Playwright 驱动 Chromium）运行适配后的 `settings-save-qa-135.cjs`：**25 / 25 项通过，0 页面错误、0 运行时错误**；`1.3.4` 的 22 项草稿、保存、放弃、校验、Enter、重载与窄屏回归全部保留并通过。
- 新增 3 项：中文新标题 / 选项 / 预览与说明无旧名残留；英文界面（隔离页以 `en-US` 加载）显示 `Whale over Cloud Waves` 且无旧名、保存可用；英文 `430×840` 窄屏无横向溢出、保存按钮仍在视口内。测试报告与截图保存在本轮 ops 工作区外 `evidence/settings-save-qa-135/`，截图包括中文默认 / 草稿 / 已保存 / 非法 / 窄屏及英文默认 / 窄屏。
- 本轮验证边界：隔离合成配置与事件，不替代真实模型对话端到端、原生 Windows Desktop 手工流程或 GPU 帧时间；未重跑 `1.3.3` 的 37 项历史专项，也未把历史通过数计为本次结果。

### 发布状态

- **已正式发布并完成公开核验。** `v1.3.5` 标签、Release 与 npm `latest` 均指向提交 `45380cfc5407833da0ffb15cd3b8a9c6632f0293`。GitHub Release `496238140` 于 `2026-12-24T14:44:15Z` 发布，附带预构建包、完整兼容性记录与校验和；同一发布事件触发 Trusted Publishing（OIDC）工作流 [run 51607420550](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/51607420550) 成功，npm 于 `2026-12-24T14:46:44.302Z` 完成发布，发布者 `GitHub Actions / trusted publisher github`，并附发布 provenance 与 SLSA attestations。
- 公开分发核验 **30 / 30 项通过**（`2026-12-24T14:47:47Z`；报告保存在本轮 ops `release-v1.3.5/public-verification.json`）：npm `latest=1.3.5`、公开标签和工作流指向发布提交；npm tarball 为 `3,384,821` 字节，SHA-256 `f985d5fcb133d0a6429eebaa2b1836ed99f150ed8728b3a2b3902e081e056d3b`，其 `lib/client.js` 与已验收源码字节一致；provenance 绑定该 tarball 的 SHA-512 与正确的仓库、标签、工作流；GitHub 四个公开附件可下载且与本地校验和一致；npm 包与 GitHub tarball 解包后的 17 个文件内容实质相同（15 个逐字节一致，2 个仅平台换行差异）。详细证据见 `docs/compatibility.md` 的 `1.3.5` 记录。

## [1.3.4] - 2026-12-24

### 新增与改进

- **设置面板增加显式「保存设置」确认。** 三个触发开关、空闲间隔、首次等待或「恢复默认」现在只编辑面板草稿，不再在输入、勾选或重置时立即覆盖运行配置。点右下角蓝色主按钮「保存设置」或按 Enter 后，先校验两个数值；合法时写回规范化值、持久化到独立 `localStorage` 配置、重排本插件定时器，并在状态行以绿色提示**“已保存并生效”**及当前周期 / 发送 / 回复状态。保存是幂等的，连续点保存不会叠加动画或监听。
- **关闭即放弃，重置也需确认。** 点关闭、按 Escape、点面板外会放弃未保存草稿；重新打开回到上次已保存配置。点「恢复默认」只把草稿填回默认三项全开、间隔 `9s`、首轮 `1.8s` 并明确提示尚未保存，点保存才清回默认；“预览鲸跃云澜”仍使用上次已保存配置，不修改草稿和存储。完成后按钮与当前状态一致，避免“看起来改了但没生效”。
- **非法输入拦截与可恢复反馈。** 间隔只接受 `5–120` 秒、首轮等待只接受 `0.5–60` 秒；空值、非数字、非有限数或越界均不保存，输入框 `aria-invalid="true"` 标红并显示对应范围，运行配置与已保存存储保持不变。修正后下一次输入会即时清除错误提示；同时修正多个字段后可一次保存。面板仍只有一处，不新增后台循环。

### 实现与兼容

- `lib/client.js` 将已保存配置、草稿与提示状态分离，新增 `getDefaultConfig`、脏状态与恢复提示；保存校验在写配置前完成；`setConfig` 仍为程序化配置入口，保持对既有 API 兼容。公共 `version` 升为 `1.3.4`，部署副本标记 `41`，`BUILD = "20261224-0558"`，`package.json` 版本同步为 `1.3.4`。
- **保留全部 `1.3.3` 行为**：浅色空白首页官方原生自动周期与真实空白点击；发送后、回复结束后与预览的官方同源图集会话叠鲸；深色、减少动态、模态、隐藏、草稿与卸载门控不变。`engines.dsh: ^0.3.0-rc.1`、`lib/index.js`、`cordis.patch.yml`、依赖列表、宿主文件均未改动。
- 文档同步：`README.md` 更新保存步骤、草稿/重置/预览/非法输入说明、截图、安装版本与历史验证边界；`docs/preview-whale-settings.png` 替换为 `1.3.4` 真实隔离宿主截图（可见蓝色「保存设置」）；`NOTICE.md` 指明当前版本，仍将官方鲸鱼图集与品牌素材排除在 MIT 之外。

### 验证

- `node --check lib/client.js` 与验收脚本通过；仓库 `lib/client.js` 与 staging 副本 SHA-256 一致：`E6F78E391C8782BB831B7E838E366CE853D21823C5BAC451BE433B7EA17BD24E`。
- 基于本机 DSH `0.3.0-rc.5` 的隔离 Web 宿主（真实服务端、客户端 bundle 与 Cordis fiber，Playwright 驱动 Chromium）运行 `settings-save-qa.cjs`：**22 / 22 项通过，0 页面错误，0 运行时错误**；报告 `evidence/settings-save-qa/report.json` 位于工作区外 ops 目录，运行时间 `2026-12-24T13:58:23.307Z`–`2026-12-24T13:58:32.202Z`。
- 覆盖：默认值与三个开关；草稿修改不提前生效也不落盘；脏状态明确提示；关闭放弃；保存后配置与存储一致并显示已保存；整页重载回填；恢复默认需保存；越界（间隔 `1s`、首轮 `999s`）、单字段与双字段非法均保持旧配置并标红；修正错误后成功保存；Enter 保存；`430×840` 窄屏下无横向溢出且保存按钮可见可用；保存后状态行对周期 / 发送 / 回复状态的描述与实际配置一致。空值与非有限数也由同一保存校验拒绝，这是实现行为，未另列为专项自动化样本。
- `1.3.3` 的 **37 / 37 项**官方同源叠鲸与全部触发验收是历史证据；该旧脚本部分断言即时生效，不代表 `1.3.4` 的草稿保存契约，本轮未将历史通过数计作 `1.3.4` 的测试。本次为隔离合成配置与宿主验证，不等同于真实模型对话端到端或原生 Windows Desktop 手工全流程；通知/操作后需刷新或重启加载新客户端。

### 发布状态

- **已正式发布（2026-12-24）。** GitHub Release [`v1.3.4`](https://github.com/kleinklein0824/dsh-official-skin/releases/tag/v1.3.4) 于 `2026-12-24T14:05:51Z` 发布，附带预构建 `.tgz`、源码 `.zip`、完整兼容性记录与校验和。npm 于 `2026-12-24T14:08:53.162Z` 完成 `1.3.4` 的 `latest` 分发，由 GitHub Actions Trusted Publishing（OIDC）工作流 [run 51600943700](https://github.com/kleinklein0824/dsh-official-skin/actions/runs/51600943700) 的 `Publish` 步骤成功发布，带 Sigstore provenance / SLSA attestation。发布后 **30 / 30 项公开核验通过**：registry tarball 的 SHA-512 / SHA-1 与元数据一致，证明绑定该 tarball，公开 GitHub 四附件可下载且摘要匹配，npm 包 `lib/client.js` 与经过本轮验收的源码哈希一致（`E6F78E391C8782BB831B7E838E366CE853D21823C5BAC451BE433B7EA17BD24E`）。Linux CI 重新打包会归一化 `cordis.patch.yml` 与 `lib/index.js` 的换行符，因此 npm 与 Release 本地打包的 gzip 字节不同；逐文件解包为 17 项、15 项字节完全相同、上述 2 项仅换行不同，客户端与全部实质内容一致。公开核验报告保存在本轮工作区外发布证据目录 `release-v1.3.4/public-verification.json`。
- **发布标识。** npm 包 `dsh-official-skin` 的 `1.3.4` tarball SHA-256 `980bb6c800111dc849242feb2a74c1568307294a8d139d280716c7a6cc5e104b`（3333391 bytes）；GitHub 预构建 `.tgz` SHA-256 `89abd4e961b96d526102874d533aa36c480a262fe53ff122f8113b8d4ab4415e`（3333447 bytes）。本机桌面 profile 为指向源码的 `link:` 安装，已确认解析到同一 `1.3.4` 客户端哈希；已有窗口需刷新 / 重启才加载新客户端。

## [1.3.3] - 2026-12-24

### 新增与恢复

- **保留浅色空白新会话首页的原生体验。** 首页仍复用官方 `canvas[data-home-whale]` 自动呈现鲸跃云澜、标题周围空白点击手动触发鲸跃云澜；官方点阵 / 代码交替、白鲸让位、深色 / 减少动态 / 草稿 / 后台标签页 / 模态保护不变。
- **恢复并开放全部触发时机。** 右上角主题按钮左侧重新提供「鲸跃云澜触发设置」：可分别开关首页自动、发送消息后、回复结束后，调整空闲间隔 `5–120s` 与首次等待 `0.5–60s`，预览一次并恢复默认。`onSend` 与 `onReplyComplete` 现在**默认开启**；真实发送默认约 `650ms` 后、当前回复结束（完成 / 停止 / 失败统一信号）默认约 `700ms` 后触发，播放中再次发送 / 回复只保留一个待播槽，回复优先。初次绑定或切换会话只建基线，不把历史运行状态当成事件。
- **会话叠鲸改用官方同源点阵 / 代码图集。** 预览、发送后、回复结束后统一由 `official-overlay` 画在皮肤自己的 `#dsh-ds-bg` 背景层内：`canvas.dsh-ds-official-whale`（`aria-hidden="true"`、`pointer-events:none`、`z-index:3`、`opacity:.42`、蓝墨滤镜）。图集为官方首页 `PixelWhale` 的 `breach-atlas.webp`（192×108、12 列、137 帧）及同一组短代码短语，随客户端本地嵌入，无运行时网络请求。前段逐帧画点阵鲸，随后用字符蒙版绘代码鲸，约 `5.7s` 淡出、归零像素并移除画布；不再用旧自研 `WHALE_SVG` 冒充同款会话画面。它是皮肤在会话页合成的同源背景叠层，不是宿主原生 `canvas[data-home-whale]` 节点，也不冒充官方发布了第二个组件。
- **素材归属透明。** 图集与短代码短语来自本机 DSH `0.3.0-rc.5`；布局、蒙版、透明度、调度与清理为本项目实现。第三方鲸鱼素材继续排除在 MIT 授权之外，详见 [NOTICE.md](NOTICE.md)。

### 边界与清理

- 首页自动仍只对浅色、无草稿、可见、无遮罩的空白新会话首页且存在可见官方画布时运行；首页绝不创建会话叠层。会话叠鲸只在浅色且 `prefers-reduced-motion` 允许时运行；输入框仍可正常聚焦输入，叠层不接收指针事件、不抢焦点。深色、减少动态、遮罩、隐藏或离开会话即时取消待播与在播；预览与两类事件共用互斥门禁，不叠出第二块鲸鱼。
- 空闲时不保留会话叠鲸 canvas 或绘制 rAF；真实叠鲸期间按最高 24fps 绘制，结束后 `cancelAnimationFrame` 并清空。媒体查询对账仍随客户端生命周期每 `120ms` 轻量比对一次，主题、减少动态与重载清理沿用 `1.3.1` 的加固。配置存 `localStorage`，非法值回退、数值夹限；复位只删本插件配置，不改宿主数据。插件不调用发送接口、不注入提示词、不保存消息正文。
- 公共诊断 API 版本 `1.3.3`，`getState()` 报告 `officialAtlasReady`、`activeEngine` 与实际 `trigger`；`cancel()`、`trigger("preview")`、设置与配置方法继续可用。部署标记更新为 `40`，`BUILD = "20261224-0444"`。`engines.dsh: ^0.3.0-rc.1`、`lib/index.js`、`cordis.patch.yml` 与依赖列表不变，无新增依赖；官方宿主文件未修改。
- **撤回说明：** `1.3.1` 的会话叠鲸是旧自研版且默认关；`1.3.2` 为纠正误判临时只保留首页。两者均由本版取代，不应作为当前行为参考。`1.3.1` 保留为审计历史，不建议新安装。

### 验证

- `node --check lib/client.js`、`lib/index.js` 与验收脚本通过。基于本机 DSH `0.3.0-rc.5`、真实 Cordis fiber / `uiSession` 的隔离 Web 宿主，Playwright / Chromium 无头执行最终部署版 `official-whale-qa.cjs`：**37 / 37 项通过、0 页面错误、0 插件控制台错误**；报告位于工作区外 `evidence/official133-qa-report.json`，原始运行日志 `evidence/official133-final-qa-console.log`。
- 首页：原生自动起播，单轮约 `5.652s`，自然消退后等待并重新起表；首页不出现会话叠层；深色 / 减少动态取消，允许后恢复；手动点击与首页周期控制保持。
- 设置 / 配置：默认三项全开、空闲间隔 `9s`、首轮 `1.8s`；开关与数值实时更新、持久化、整页重载回填、复位、边界与非法输入规范化通过。预览按钮在浅色会话页生成 `official-overlay`、`activeSource:"preview"`。
- 会话：真实 `Session` 对象 + 测试侧合成**只读**快照（不发出真实提示词、不调用模型）验证 `pending → send`、`running` 去重、空闲直接进入 `running` 兜底、在播期间回复完成单槽入队、发送结束后以 `reply` 续播、两开关独立与全关无画。另以无截图时钟测得发送一轮约 `5.708s`、回复一轮约 `5.724s`，队列自然衔接；证据 `evidence/official133-timing.log`。
- 叠鲸像素：点阵阶段 `nonzero 27587 / meanAlpha 41.44 / maxAlpha 102`，代码阶段 `nonzero 74536 / meanAlpha 26.87 / maxAlpha 115`；深色 / 减少动态 / 模态即时取消、重新触发被拒绝、重载无残留、仅一份面板 / 按钮与 API。`390×844 @DPR2` 的 canvas backing `780×1688`、CSS `390×844`、透明度 `0.42`、无横向溢出，点阵阶段 `nonzero 49729`。截图见 [点阵叠鲸](docs/preview-conversation-whale-dots.png)、[代码叠鲸](docs/preview-conversation-whale-code.png)、[触发设置](docs/preview-whale-settings.png)。
- 以上为隔离无头浏览器与受控快照的自动化证据，不等同于原生 Windows Desktop 窗口实测、真实 GPU 帧时间保证或完整模型对话端到端；未对官方素材的商业使用作授权承诺，详见 NOTICE。

### 发布状态

- **已正式发布（2026-12-24）。** GitHub `main` 与附注标签 `v1.3.3` 同步，`v1.3.3` GitHub Release 提供源码包、npm 包、兼容性记录与校验清单；`dsh-official-skin@1.3.3` 由 GitHub Actions 的 Trusted Publishing（OIDC）发布到 npm `latest`，附 provenance。公开发布的 README、CHANGELOG、Release 与 npm 包保持同一版本状态；索引缓存与第三方市场收录进度以上游为准。

## [1.3.2] - 2026-12-24

- 临时纠正版：仅保留浅色空白新会话首页的官方原生自动 / 手动触发鲸跃云澜；撤销 `1.3.1` 的会话叠层、设置与事件触发。原发布说明留档，已被 `1.3.3` 取代。

## [1.3.1] - 2026-12-24

> **已撤回历史记录，请勿安装。** 本版的会话页叠鲸是旧自研回退且默认关；`1.3.2` 已撤下，`1.3.3` 恢复为默认开启的官方同源点阵 / 代码图集叠鲸。以下为当时发布记录，不代表当前默认行为。

### 新增

- **鲸跃云澜触发设置面板。** 右上角主题按钮左侧新增「鲸跃云澜触发设置」滑杆按钮（`aria-label="鲸跃云澜触发设置"`，英文界面为 `Whale over Cloud Waves settings`）。面板可开关「空白首页自动重播」「发送消息后 · 鲸跃云澜」「回复结束后 · 鲸跃云澜」，配置自动重播间隔（上限 120 秒、最小 5 秒）、进入首页后的首次等待（0.5～60 秒），并可「预览鲸跃云澜」或「恢复默认」。原生 DOM 浮层可用 Escape 关闭；所有控件只改本插件配置，不拦截真实发送按钮，也不会代用户发送消息、注入提示词或打断回复。
- **可配置的首页自动周期。** 保持 `1.3.0` 默认体验：浅色空白首页约 `1.8s` 后由官方原生鲸首次起播；一轮约 `5.7s` 自然消退后，再等待设置的间隔（默认 `9s`）进入下一轮。默认即间隔是**消退后的空闲等待**，不是从起播到下次起播的总周期。仍用一条轻量 `setTimeout` 链和对官方画布的合成点击，复用官方点阵 / 代码交替；手动点空白仍走原生事件，不写自动标记，也不产生第二条鲸鱼。
- **发送消息后 · 鲸跃云澜（可选，默认关）。** 新增只读宿主会话状态桥：订阅当前 `uiSession` 的 `Session` 快照，新 `pendingSubmissions` 或本轮从空闲进入 `running` 时，在默认 `650ms` 缓冲后触发一次。浅色空白首页有官方画布时复用官方舞台；会话中由皮肤在自己的回退层画点阵 / 代码鲸，不覆盖消息文字、不改宿主 DOM 或运行数据。该开关是**你真实发送后响应**，不会替用户发一条假消息；不读取或保存提示词、回复正文。
- **回复结束后 · 鲸跃云澜（可选，默认关）。** 当前会话 `running: true → false` 时，默认延迟 `700ms` 后触发，正常完成以及被停止 / 失败的本轮结束都按同一信号处理。初次绑定或切换会话只建立基线，不把历史运行状态误当成新发送；同一轮发送与开始只计一次。播放中收到新事件不叠画布，最多排一次待播（回复优先），当前一轮自然结束后补播。隐藏标签页、模态对话框、深色或系统减少动态时不排播。

### 实现与边界

- 配置存浏览器 `localStorage` 的独立键，非法字段回落到默认值，数值会夹到允许范围；换主题不会丢失。主题只读宿主，深色保持不播放、不改皮肤深色视觉、不改官方深色样式；切深色 / 减少动态会取消待播与在播，恢复浅色且动画允许时重新排期。
- 官方源码核对结论未变：可取得的 52 个发布 tag 中，浅色首页只有一块官方 `PixelWhale`（点阵 / 代码是同一只大鲸的两个阶段），标题旁是一枚 `FishLogo`，忙碌态是一枚 `WhaleTail`；没有多枚小鱼群背景。`1.3.1` 不增加鱼群或仿冒官方部件。自动与事件在会话里的可选视觉明确是皮肤自带回退绘制，不冒充官方原生画布。
- 修复嵌入 Chromium 偶发漏发 `prefers-reduced-motion` 变更事件的恢复路径：**客户端启用期间**每 `120ms` 轻量对账一次媒体查询值，发现变化时在播立即停止、系统允许后重新排期；正常收到事件时只是无副作用的确认。对账 `setInterval` 不绘制画面、不驱动鲸鱼，随客户端 `dispose` 清理；它在深色与空闲时也随插件生命周期存在（不是仅原生舞台播放期间），这是为避免漏事件而选择的常驻轻量检查。
- 公共诊断对象新增 `cancel()`、`getConfig()`、`setConfig(patch)`、`resetConfig()`、`openSettings()`、`trigger("preview")`；`getState()` 继续报告当前主题、减少动态、引擎、触发来源与只读宿主状态。部署标记由 `37` 升到 `38`，`BUILD = "20261224-0346"`；`engines.dsh: ^0.3.0-rc.1`、无新增依赖、深色皮肤绘制代码保持原样。构建号变更仅用于避免旧客户端脚本缓存。

### 验证

- `node --check lib/client.js`、`node --check lib/index.js` 与 QA 脚本语法检查通过。基于本机 DSH `0.3.0-rc.5` 资源启动的隔离 Web 宿主、Playwright / Chromium 无头执行 `multi-trigger-qa.cjs`：**38 / 38 通过、0 页面错误、0 插件控制台错误**。
- 真实通过的行为：一处设置面板 / 滑杆按钮，默认值、输入、持久化、重载、复位与 5/120 秒、0.5/60 秒边界；首轮自动官方鲸实际约 `5.694s`，配置间隔 `5s` 时下一轮空档约 `5.004s`；深色取消并保持空闲、回浅色重新排期、减少动态停播后恢复、`cancel()` 排空。手动 `preview` 在官方画布不可用时用皮肤回退完整播放并清理 canvas；合成遮罩期间自动与预览均不画。
- 会话状态用**真实浏览器 Session 对象 + 测试侧合成只读快照**验收（不发送真实提示词、不消耗模型）：新 pending 触发 `send`、`running` 重复信号去重、播放中完成回复只排队一次并在 send 结束后播 `reply`、空闲进入 running 的兜底、只开回复开关可用、两开关全关无画。以上证明当前实现的监听与去重；不等同于完整真实对话端到端、真实 GPU、原生 Windows Desktop 窗口或实体设备测试，也不声称所有 DSH 未来版本都保留同一内部会话结构。
- 发布产物与公开可用性在本节下方发布状态记录中核对。README、CHANGELOG、兼容性记录与 GitHub Release 文案同步说明默认关的会话触发、首页退场后的空闲间隔与系统动画要求。

### 发布状态

- **2026-12-24 正式发布：** `1.3.1` 为当前稳定版，GitHub `main`、annotated tag、GitHub Release（附 `.tgz` / `.zip` 与 SHA-256）和 npm 版本同步；`1.3.0` 保留为上一稳定版。安装后需刷新或重启已打开的 DSH Web / Desktop 以载入新客户端脚本。

## [1.3.0] - 2026-12-24

### 新增与改变

- **浅色点击触发鲸跃云澜改为官方原生优先。** DSH 首页已经提供 `canvas[data-home-whale]` 时，空白点击由官方自己的渲染器播放点阵 / 代码鲸鱼：皮肤不拦截默认行为、不调用 `stopPropagation`、不创建自研版鲸跃云澜 canvas、不复制或重画官方帧。事件过滤（主按钮、非交互区域、无选中文字、首页 hero 内）仍由皮肤完成。
- **蓝墨色原生融合。** 仅当插件启用且处于浅色主题时，以低优先级的 `html[data-dsh-ds-native-leap="on"] body:not([data-ds-dark-theme]) canvas[data-home-whale]` 将官方画布从默认的 `.18` / 灰度提升到 `opacity:.9`，并应用 `grayscale(1) brightness(.50) sepia(1) saturate(6) hue-rotate(185deg) drop-shadow(0 0 .38px rgba(2,36,82,.95))`。`--dsh-ds-native-whale-opacity` 与 `--dsh-ds-native-whale-filter` 可在运行时调参。只改渲染样式，不改官方位图、canvas 尺寸、动画参数、事件或 DOM 结构。
- **白鲸让位舞台。** 官方开始播放后，皮肤仅在约 5.7 秒内用一条轻量 rAF 调节自己的常驻 `.dsh-ds-whale`：沿用 `smooth01(p/.16)` 到场、`p=.80` 起回升、最低约 `0.0864`，结束恢复浅色默认 `0.72`。原生在场时不启动原有自研 canvas 的绘制循环；空闲零新增 rAF / canvas。切深色、离开首页、减少动态或卸载实例会取消该 rAF 并恢复对应主题的白鲸样式。
- **新增：浅色空白新会话首页自动周期重播。** 官方原生画布在浅色空白首页可见时，首次约 `1.8s` 自动起表，此后按 `AUTO_INTERVAL=9000ms` 每约 9 秒起一轮，每轮由官方自己播放约 5.5～5.7 秒点阵 / 代码鲸。调度用一条轻量 `setTimeout` 链，不轮询、不增加常驻 rAF / canvas；到点对官方画布派发一次冒泡的合成主按钮 `click`，复用官方自己的 React 监听，活动 / 让位仍走原原生舞台。诊断属性 `data-leap-trigger="auto"` 只用于区分自动与手动。深色、减少动态、未发送草稿、后台标签页、非首页都不触发；切深色 / 草稿 / 减少动态 / 卸载会清 timer 或取消舞台，允许后 `resumeAuto()` 或可见性恢复重新起表。发送消息或回复完成后不会在会话页硬播；点「新会话」回到首页后重播。
- **原有点击路径未改坏。** 手动点标题周围空白继续由浏览器原生事件直接交给官方，**不写 `data-leap-trigger`、不派发合成事件**；自动起表与正在播放时忽略再次点击。缺少官方画布的旧宿主只有手动点击才进入自研回退（`skin-fallback`），不自动播自研版。回退的两轮交替、约 5.7 秒清理、白鲸让位与恢复、输入与深色抑制继续保留；原生与回退互斥。
- **深色与非触发边界不变。** 深色不进入融合、自动调度或回退；官方画布继续 `opacity:.18` 与 `grayscale(1)`，皮肤深色渐变、极光、星座、粒子鲸与 `screen` 混合保持原样。悬停标题旁那一枚官方小鱼标继续游动、移开静止；输入框、按钮、侧栏、标题、标签与仅 hover 不触发；`prefers-reduced-motion: reduce` 不触发并即时停止。官方版本只有一条大鲸（点阵 / 代码两个形态）、一枚悬停鱼标和一个忙碌尾标，没有“多条小鱼背景游动”动画；本版不新造或暗示不存在的官方鱼群。
- **清理与诊断。** `disposeInstance` 继续清除插件根节点、样式、按钮与诊断对象，取消自动 `setTimeout`、移除 media 查询监听、取消舞台 rAF、恢复白鲸样式并摘除 `data-dsh-ds-native-leap`；卸载后官方 canvas 立即回到宿主默认 `.18` / `grayscale(1)`。部署标记更新为 `37`，`BUILD = "20261224-0252"`；`package.json` 版本为 `1.3.0`，`engines.dsh: ^0.3.0-rc.1`、`lib/index.js`、`cordis.patch.yml`、依赖列表均未改。

### 视觉取舍

- 官方原生鲸鱼比 `1.2.0` 自研版本更细腻、位置更靠内容区；实验室在真实官方画布上比较了 `.18` 至 `.9` 不透明度及中性灰、蓝墨、蓝墨加投影等滤镜。最终取 `.90` 与蓝墨加极细投影：点阵鲸的蓝点更清楚，代码鲸由很淡的细字变得可辨，同时不压过「探索未至之境」标题与玻璃输入卡。以上是隔离无头 Chrome 截图上的目视取舍，不是对所有显示器 / GPU 的保证。
- 常驻白鲸保留为极淡的玻璃底纹（约 `.0864`），没有硬切隐藏；结束后完整恢复到 `.72`。这不是把自研鲸叠在官方上——最终两轮全程自研版鲸跃云澜节点为 0。
- 已用新的真实截图替换 `docs/preview-light.png`、`docs/preview-light-code.png`，新增 `docs/preview-light-mobile.png`；深色预览未改。`1.2.0` 的旧自研预览仍可通过 Git 历史查看。

### 验证

- `node --check lib/client.js`、`node --check lib/index.js`、`node --check` 验收脚本通过。隔离 rc.5 宿主（真实服务端、客户端模块与 Cordis fiber；Playwright / Chrome 无头）执行 `fusion-qa.cjs`：**21 项全部通过，0 页面错误 / 0 控制台错误**，结果见工作区外的 `dsh-official-skin-ops-20261223-2309/evidence/fusion-qa/fusion-results.json`。
- 桌面 `1440×900`：浅色空闲无自研版鲸跃云澜、无舞台启动；官方点阵首轮在约 1500ms 原始 alpha 非零峰值落入 `80..150` 的采样容差（实际会随帧相位浮动，非逐帧恒值）；官方第二轮切到代码字符，形态由 raw 像素非零与目视截图共同确认；两轮结束时原始 `getImageData` 全零、临时鲸跃云澜节点增删记录为空、白鲸 `.72`。接口只在隔离宿主验证，alpha 阈值不是 DSH 公共 API 承诺。
- 以真实 `getComputedStyle` 与 canvas 像素核对：原生 `opacity .9`、蓝墨滤镜、`zIndex -1`、`pointer-events:none`；hover 小鱼 `animate` 计数 `0 → 1 → 0`、transform matric 变动后归 none；修改两个 CSS 变量即时生效并可恢复默认。白鲸在播放中 `.0864`，恢复 `.72` / `normal`。
- 回退：测试仅临时从页面移除官方 canvas（不修改宿主文件）模拟无原生能力的发布版；两轮分别出现 `skin-fallback` 的 `pixels` 与 `code` 2D canvas，backing `1440×900`，白鲸让位与恢复正确，结束后 `#dsh-ds-leap` 增删恰为 `added/removed` 两对，全程零错误。
- 深色与交互：深色官方原生样式保持 `.18/grayscale(1)`，皮肤白鲸 `opacity 1 / screen`、无自研节点；深色点击空白不触发融合。输入框点击后 650ms 原始 alpha 仍为零且无自研节点、无错误。
- 移动触屏仿真 `390×844 @2x, isMobile, hasTouch`：官方原生 canvas rect `[0,40,390,804]`、backing `[780,1608]`，空白点击后原始非零且皮肤样式已着色，白鲸让位、无自研 canvas、零错误；最终截图目视复核点阵可辨、不遮住主交互。
- 播放中打断三项：临时隐藏 hero 的官方 mark 令首页判定失效，下一帧停止舞台并把白鲸恢复 `.72`，官方继续自己播放直到归零；原生播放中切深色，白鲸恢复 `1/screen`、官方回 `.18/grayscale(1)`，再切回浅色白鲸 `.72`、官方 `.9`、无残留；播放中调用 `window.__dshDsDispose()` 后皮肤根节点/作用域/实例归零，官方保持播放且最终归零，恢复默认样式，零错误。
- **最终版部署标记 `37` 自动调度回归：** `node --check lib/client.js`、`node --check lib/index.js`、`node --check auto-whale-qa.cjs` 通过；隔离 rc.5 宿主 / Chrome 无头执行 `auto-whale-qa.cjs`，**14 / 14 通过，0 页面错误**，证据在工作区外 `dsh-official-skin-ops-20261223-2309/evidence/auto-whale-qa/auto-whale-results.json`、`auto-whale-qa.log`、`auto-01-pixels.png`、`auto-02-code.png`。实测浅色不点击即自动起表，四轮起播间隔 `8871 / 9109 / 8963ms`，轮长 `5517 / 5635 / 5617 / 5650ms`，峰值 raw `103520～112184` / alpha `115～131`，白鲸最低 `.0864`、结束 `.72` / raw 全零；前两轮分别为点阵、代码，无自研版鲸跃云澜节点。真实空白 `(1400,840)` 点击一轮完整播放、`engine:native-fused`、`trigger:null`，输入框不触发；深色观察 >1 周期零自动，回浅色恢复；reduce 观察 >1 周期零自动、播放中 reduce 立即恢复并停未来；未发送草稿抑制、清空后下一 tick 恢复；后台标签页抑制、切回 visible 恢复；均零错误。
- 限制：未对官方动画做新的帧时间采样，未在真实 Windows Desktop 原生窗口、真实 GPU、实体手机或长期连播下复测；自动调度验收在隔离桌面 `1440×900` 完成，移动触屏 / 缺原生回退 / 原生播放中卸载等 21 项原生融合证据来自上一迭代 `36`，未在本轮全部重跑。原生官方动画本身仍跟随宿主版本，宿主更换画布结构时需复核选择器、合成事件与验收脚本。

### 发布状态

- **2026-12-24 正式发布。** GitHub `main`、annotated tag `v1.3.0`、GitHub Release 与预构建 `.tgz` / `.zip` 资产同步，npm Trusted Publishing 发布 `dsh-official-skin@1.3.0` 并验证公开可拉取；README、CHANGELOG、兼容性记录与 Release 触发说明同步更新。已收录的第三方市场目录 / awesome 清单由维护方刷新，不把它们自动取得本版说成保证。本机 `desktop` profile 的 `link:` 安装指向源码仓库，用户需完全退出并重新打开 DSH Desktop 才会载入；不强制关闭用户正在使用的应用。

## [1.2.0] - 2026-12-24

### 新增

- 浅色主题首页新增**点击触发鲸跃云澜**：在首页主区域的非交互空白处点击，背景跃起一条深蓝色鲸鱼；第一次为点阵鲸，之后每次点击在**点阵 / 代码字符**两种形态间交替，单次约 5.7 秒。代码形态由 DSH 主题词与代码片段填成鲸形，并带逐行显现与淡出。
- 鲸跃云澜使用独立 2D canvas 与皮肤内置 `WHALE_SVG` 的实时栅格化结果，不请求外部资源，不复制官方演示视频或采样图集，也不新增依赖。原有蓝色 hero、玻璃面板与常驻的深色极光 / 粒子鲸 / 星座保持原样。
- 鲸跃云澜播放期间，原有白色粒子鲸鱼短暂淡至约 `0.086` 让出画面中心，结束后恢复浅色默认的 `0.72`；鲸跃云澜画布置于背景层内，`pointer-events: none`、`aria-hidden="true"`，不拦截输入、不抢焦点。

### 触发、兼容与资源

- **仅浅色首页**：深色主题、会话页、无可见首页 hero 或 `prefers-reduced-motion: reduce` 都不触发。输入框、按钮、链接、标签、可编辑区、菜单或选中文字上的点击一律忽略。鲸跃云澜只在浅色门禁内工作，深色视觉代码与绘制路径未改写。
- 播放中忽略重复点击，不叠加 canvas 或动画循环；切到深色、离开首页、启动新会话、减少动态效果或销毁插件实例时立即取消动画、释放资源并恢复白鲸透明度与混合模式。
- 空闲时没有鲸跃云澜 canvas、额外帧循环或定时器；每次播放结束自动移除。新增逻辑继续使用 2D canvas 的清理函数，并纳入 `disposeInstance`，未增加 WebGL 上下文。
- 部署版本标记更新为 `35`；`engines.dsh`、`lib/index.js`、`cordis.patch.yml` 均保持不变，仍声明 DSH `^0.3.0-rc.1`。

### 验证

- 在基于本机 DSH `0.3.0-rc.5` 资源与真实 Cordis fiber 的隔离 Web 宿主中完成 **22 项验收，22 项通过，桌面场景无页面错误或控制台错误**（Playwright / Chromium 驱动真实 Web 客户端）。
- 另行完成 **4 项播放中即时取消检查，全部通过**：鲸跃云澜播放时撤下首页 hero 插槽（模拟离开首页）下一帧即移除 canvas 并把白鲸恢复到 `0.72` / `normal`；播放中把媒体偏好切为 `reduce` 同样取消并复原；取消后再次点击空白不再生成；全程 0 页面错误 / 0 控制台错误。
- 桌面 `1440×900`：首次点击出现 `pixels`，再次点击（含上次结束后的下一轮）切换为 `code`；输入框、按钮、侧栏、文字/标签与仅 hover 均不触发；播放中重复点击被忽略；全程只有 1 个临时 canvas，结束后归零且白鲸 `opacity` 回到 `0.72`、`normal` 混合。
- 完整一轮 `pixels` 从首帧到清理的 5.8 秒采样：835 帧，平均帧间隔 `6.97ms`、p95 `7ms`、最大 `27.7ms`，接近该环境 144Hz 刷新节奏。该结果是隔离无头 Chromium 的短时样本，不等同于真实 GPU、其他浏览器或长期稳定性保证。
- 主题隔离：浅色鲸跃云澜播放中切到深色，立即取消并回到 `opacity: 1`、`screen`、零鲸跃云澜 canvas；深色点击空白 600ms 后仍无鲸跃云澜；切回浅色 1.6 秒后无残留并可再次触发。离开首页与运行中切到减少动态效果的即时取消、复原均通过附加检查；销毁实例走同一清理路径，并沿用既有 `fiber.dispose` 生命周期回归。
- 高 DPI 与响应式：`1440×900 @2x` 画布为 `2880×1800` CSS `1440×900`；`390×844 @2x` 触屏视口画布为 `780×1688` 并可用；`prefers-reduced-motion: reduce` 不创建鲸跃云澜。点阵、代码、深色取消、DPR2 与移动端截图均已目视复核。
- `1.1.12` 的既有重载生命周期回归复跑通过：真实 `fiber.dispose` 后本插件根节点 / canvas / 主题按钮 / 实例登记由 `1 / 3 / 1 / 1` 归零，待执行 rAF `3 → 0`，超时与间隔定时器 `0 / 0`，观察者 `0`；监听 `34 → 20`（剩余均宿主所有），两个 WebGL 上下文已丢失，宿主界面保持可用。
- `node --check lib/client.js` 与 `lib/index.js`、包清单、版本 `1.2.0`、源码归档与 npm 发布物安装 / provenance / Release 附件一致性另行核对。

### 发布

- GitHub 标签 / Release `v1.2.0` 触发 npm Trusted Publishing（OIDC）工作流发布 `dsh-official-skin@1.2.0` 并生成 provenance；发行附件与 SHA-256 校验清单随 Release 提供。`1.1.12` 保留为上一版。各市场固定版本与更新节奏以各自目录为准，核对情况见 README。

## [1.1.12] - 2026-12-24

### 适配

- 核对 DSH `0.3.0-rc.5`：未发现要求迁移皮肤调用方式的破坏性变化，继续声明 `engines.dsh: ^0.3.0-rc.1`，`lib/index.js` 与 `cordis.patch.yml` 保持不变。`1.1.10` 的不可见常驻浮层动画门控修复完整保留；`0.2.x` 用户仍应使用 `1.1.8`。
- 在基于本机 DSH `0.3.0-rc.5` 资源启动的隔离 Web 宿主中验证主题切换、重载与 Cordis fiber 销毁；该证据不等同于原生 Windows 标题栏、完整 Desktop 交互或长期帧率性能测试。

### 修复与优化

- 客户端实例的生命周期接入宿主：在 `apply` 中通过 `ctx.effect` 注册清理函数，宿主释放插件 fiber 时调用 `disposeInstance`；清理函数幂等，重复调用或新旧入口交替都不会重复拆除。
- 销毁时只清理本插件拥有的资源：背景根节点、样式、主题按钮、诊断对象、统计字段、当前实例登记以及与其他实例冲突的全局入口；保留并继续使用宿主自己的 DOM、监听和其他插件资源。
- 释放两条真实 WebGL 上下文（`WEBGL_lose_context.loseContext()`），取消极光、星座与鲸鱼的三条动画帧循环，取消主题对账、外壳调度、主题切换冷却、主题重试与遗留迁移定时器，并清除 shell 变化监听。异步图片解码、主题观察与过渡结束回调均增加销毁保护。
- 将主题切换的冷却与失败重试纳入统一清理：销毁时取消待执行的重试，切换与重试定时器不叠加；新实例不再继承旧实例的过渡类、body 主题类和 window 清理钩子。部署版本标记更新为 `34`。
- 隔离页面回归覆盖重载后的主题保持、单一主题按钮和重复实例防护；生命周期测试覆盖真实 `fiber.dispose`，确认释放后本插件节点、动画帧、定时器、观察者与监听全部归零，宿主界面保持可用。

### 验证与发布

- `lib/client.js` 与 `lib/index.js` 通过 `node --check`；`1.1.12` 的隔离 rc.5 页面回归与生命周期测试通过，无页面错误或警告。
- 真实 `fiber.dispose` 前后对照：背景根节点 `1 → 0`、canvas `3 → 0`、主题按钮 `1 → 0`、实例登记 `1 → 0`、动画帧 `3 → 0`、超时定时器 `2 → 0`、间隔定时器 `3 → 0`、观察者 `3 → 0`；总监听数 `33 → 20`，剩余 20 个均为宿主所有（包括 `abort`、拖拽和网络状态监听），两个 WebGL 上下文均已丢失，页面主体仍可用。
- `1.1.12` 通过 GitHub Release 触发的 Trusted Publishing（OIDC）工作流发布到 npm，并同步 GitHub 标签 / Release、README、CHANGELOG 与兼容性记录；npm 与 Release 以实际公开页面为准。

## [1.1.11] - 2026-12-18

### 发布与文档

- 发布后的文档同步版：运行时代码、`lib/client.js`、`lib/index.js`、`cordis.patch.yml` 与 `engines.dsh` 均与 `1.1.10` 相同，仅更新版本元数据、README、CHANGELOG 与兼容性记录中的真实发布状态。
- `1.1.10` 是首次发布到 npm 的修复版；发布后才发现该包内的 README 与 CHANGELOG 仍停留在发布前文本（例如仍写“npm 最新为 1.1.9”“尚未发布”）。`1.1.11` 让 npm 页面随包展示的文档与 GitHub 仓库、Release 状态一致，因此建议安装 `1.1.11`。
- 发布方式已配置为 npm Trusted Publisher（GitHub Actions OIDC），`publish-npm.yml` 会确认实际使用 npm 11 再执行 `npm publish --provenance --access public`，无需长期 npm token。
- 已向 [DSH 皮肤市场 PR #299](https://github.com/kingOfSoySauce/dsh-skin-market/pull/299) 与 [awesome-dsh-plugin PR #24288](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/24288) 提交条目更新申请；合并和目录刷新前，市场固定安装版本仍为 `1.1.9`，可直接从 npm 或本页 Release 安装 `1.1.11`。

## [1.1.10] - 2026-12-18

### 发布状态

- 本版是首次实际发布到 npm 的修复版，GitHub 标签、Release 与 npm 包均已发布；发布时采用 Trusted Publishing（OIDC），包内包含本次运行时修复与 provenance attestation。
- 本版包内的 README 与 CHANGELOG 是发布前文本，未包含发布成功后的状态；该文档同步问题由 `1.1.11` 修正，运行时修复与验证结论不变。

### 修复

- 修复 DSH `0.3.0-rc.4` 下极光、星座与粒子鲸鱼停止运动、鼠标交互消失的问题。旧门控只要在文档里找到 `[role="dialog"]`、`[role="menu"]`、`[role="listbox"]` 或 `[aria-modal="true"]` 就把 `busyDialog` 置真；新版及配套界面会常驻不可见浮层（例如 `display:flex` 但布局矩形为 `0×0`），导致三条动画循环每帧提前返回。
- 背景动画门控改为只认「此刻真正可见的浮层」：连接在文档中、非 `hidden`/`inert`/`aria-hidden`、拥有非零尺寸且与视口相交的布局矩形，自身和祖先的计算样式均非隐藏、不可见或近乎全透明。可见弹窗仍会暂停背景动画，关闭后自动恢复。
- 外壳 `MutationObserver` 改为观察 `document.documentElement`，能感知挂在 `#root` 之外的插件浮层；外壳扫描仍只处理 `#root` 内新增节点。DOM 变化时强制重算门控，`isBusy()` 每 250ms 对账一次，覆盖只改样式、类名或 `aria-hidden` 的开关方式；读取布局失败时选择继续动画，避免背景再次被误冻结。
- 部署版本标记更新为 `33`；`window.__dshSkinStats.animPaused` 可只读查看当前是否因可见浮层而暂停。

### 验证

- 本机真实的 DSH Desktop `0.3.0-rc.4`（`desktop` profile，`link:` 安装）：刷新后新客户端生效，不可见常驻浮层存在时 `animPaused=false`，极光、星座和鲸鱼绘制循环运行，指针移动会更新鲸鱼的 `uMouse` 并产生画面变化；深色、浅色主题和主题按钮可用。
- 真实页面自动回归 35 项全部通过；覆盖隐藏浮层不冻结、可见弹层暂停与关闭恢复、主题与布局检查、重载有界等。暗色与浅色实拍均已目视复核，鲸鱼粒子清晰可见。
- `lib/client.js` 与 `lib/index.js` 通过 `node --check`，打包文件清单核对通过。

### 兼容

- `engines.dsh` 保持 `^0.3.0-rc.1`（已包含 `0.3.0-rc.4`），`lib/index.js` 与 `cordis.patch.yml` 未改；仍停留在 `0.2.x` 的用户继续使用 `1.1.8`。
- 本次未重新测试其他 GPU/驱动、移动侧栏或原生 Windows 标题栏，也不把真实页面回归等同于长期稳定性或性能结论。

## 文档更新 - 2026-12-15（插件仍为 1.1.9）

- README 补充社区收录状态：DSH 皮肤市场（dsh-skin-market）的条目版本与固定安装目标均为 `1.1.9`，其兼容声明更新 PR #286 已合入，`data/catalog.json` 于 2026-12-15 重新生成并包含 `compatibility.dsh: ^0.3.0-rc.1`；awesome-dsh-plugin 的条目描述也已同步为 `1.1.9`。
- 本次仅更新文档，插件版本、运行时代码、`engines.dsh` 与已发布的 npm 包保持不变。

## 兼容性复核 - 2026-12-13（插件 1.1.9）

- 核对 DSH `0.3.0-rc.1` 的模块加载器、主题服务、主题属性、会话工具区与浮动插槽：皮肤现有的 `__ModuleLoader__.load({ id, factory })` 工厂、`theme.getTheme/setTheme` 以及两个插槽注册方式都不需要改写。
- 旧声明 `^0.2.1-rc.5 || ^0.2.2-rc.1` 会把整个 `0.3.x` 排除，宿主因此拒绝加载；本版把 `engines.dsh` 上移到 `^0.3.0-rc.1` 并发布 `1.1.9`。客户端运行时代码与 `1.1.8` 一致，部署标记仍为 `32`。
- 已在作者本机 DSH Desktop `0.3.0-rc.1` 的 `desktop` profile（`link:` 安装）实测：`include:official-skin` 的 `fiberPhase` 为 `active`，`conversation.session.header.utilities` 与 `shell.overlay` 里的两个主题按钮注册均为 `active`。
- 本次未重新执行真实 WebGL 画面、GPU 性能、移动端或原生 Windows 标题栏回归，历史版本各自的验证范围不自动扩大。

## [1.1.9] - 2026-12-13

### 兼容

- `engines.dsh` 由 `^0.2.1-rc.5 || ^0.2.2-rc.1` 改为 `^0.3.0-rc.1`，适配 DSH `0.3.0-rc.1`。低于 `0.3.0-rc.1` 的宿主不再落在声明范围内；停留在 `0.2.x` 的用户继续使用 `1.1.8` 即可。
- README 的兼容范围、安装示例与兼容性章节同步到 `0.3.0-rc.1`，`docs/compatibility.md` 增加本次核对记录。
- 客户端与宿主入口代码、Cordis 配置、截图清单与 `1.1.8` 一致。

### 验证

- 真实 DSH Desktop `0.3.0-rc.1` 宿主接受新声明并加载插件：插件 fiber 进入 `active`，主题按钮在会话 header 工具区与 `shell.overlay` 两个插槽注册成功。
- 客户端与宿主入口 JavaScript 语法检查、`npm pack` 内容清单核对通过。
- 未完成真实 WebGL 画面、GPU 性能、移动侧栏与原生 Windows 标题栏回归。

## 兼容性复核 - 2026-11-14（插件仍为 1.1.8）

- 核对 DSH `0.2.2-rc.3`（2026-11-13 发布）的模块加载器、主题服务、主题属性、会话按钮与浮动插槽；没有发现要求迁移皮肤运行时代码的破坏性变化。
- 真实 `0.2.2-rc.3` 宿主的兼容检查接受现有 `engines.dsh` 声明；客户端和宿主入口语法、宿主静态审计，以及隔离 React/DOM 的主题按钮、重复加载、插槽失败兜底、透明令牌和标题栏 CSS 检查通过。
- README 和兼容性记录补充本次证据及验证边界；插件版本、运行时代码、Cordis 配置和 npm 安装目标保持 `1.1.8`，不发布内容相同的新版本。
- 作者反馈当前本地部署正常；本次自动核对未独立完成完整 DSH Web/Desktop、真实 WebGL、移动侧栏或原生 Windows 标题栏回归。

## [1.1.8] - 2026-11-07

### 修复

- 为 Windows 标题栏探测元素指定高对比符号色：浅色主题 `#10151c`、深色主题 `#e8eef9`，通过重要样式规则覆盖探测元素原有的颜色令牌引用。
- 将 `--dsw-specific-sidebar-fill` 在深浅两个主题下均设为 `transparent`，使顶部条带与页面背景衔接；保留侧边栏已有的独立背景规则。
- 部署标记更新为 `32`。客户端代码与提供的 `(8).7z` 一致；两张预览图继续沿用旧版原图。

### 验证

- 客户端和宿主入口语法、宿主静态审计、隔离 React/DOM 的主题按钮生命周期、透明令牌调用及标题栏 CSS 选择器、颜色和重要性检查通过。
- 标题栏规则的新增断言在 1.1.7 上复现旧令牌值，在 1.1.8 上通过。隔离 DOM 不完整模拟浏览器的样式级联，未将规则检查描述为原生按钮渲染通过。
- 本次未安装到真实 DSH profile，也未完成 Windows 原生标题栏、真实 WebGL 或完整 DSH Web/Desktop 实机回归。

## [1.1.7] - 2026-11-07

### 修复

- **新建会话时右上角出现两个主题按钮**：同一功能此前有三份实现（DOM 固定按钮
  `#dsh-ds-theme-btn`、会话 header 插槽按钮、`shell.overlay` 浮动按钮），互相之间
  只做了「header 按钮可见就让位」这一种判断，DOM 按钮与浮动按钮彼此不知道对方存在。
  无活跃会话时 header 插槽不渲染，于是一个在 `top:46px`、一个在 `top:56px`，右上角
  看起来就是「两层图标」。现在 DOM 按钮只在 `shell.overlay` 注册失败时才创建，
  常规路径只剩一个按钮，位置沿用浮动按钮原本的 `top:46px`（未改变 1.1.6 的位置参数）。
- 点击处理器改为在 `registerThemeToggle` 入口统一挂载主题服务实例，去掉 DOM 兜底后
  「点了没反应」不会回归。

### 性能

- **模块 / 会话切换时背景暂停 600ms**：视图级切换那一批 DOM 新增本身就要整屏重排，
  背景三条循环仍在 30fps 全屏绘制并抢占合成预算。复用已有的「暂停到某时刻」机制，
  切换窗口内背景停帧，600ms 后自动续播（视觉上只是切过去的一瞬不动，随即继续）。
- **入场动画结束后撤销 `will-change: opacity, filter`**：`filter` 的 will-change 会让
  浏览器永久保留一张全屏滤镜渲染表面，静止时也在多付一次全屏滤镜合成。
- **两张底色层不再常驻 `will-change: opacity`**，只在主题切换的 420ms 内提升图层。
- **减少动画循环中的布局读取**：极光与鲸鱼通过 `ResizeObserver` 标记尺寸变化，
  星座缓存尺寸并由窗口 resize 更新，减少三条循环中持续读取 `clientWidth` 的次数。
  DPR 在尺寸更新时重新计算。

### 兼容

- 全部改动集中在 `lib/client.js`；着色器、图层结构、混合模式、蒙版与 30fps 节流
  均未改动，画面参数保持 1.1.6 的取值。
- 发布检查覆盖 JavaScript 语法、宿主静态审计、隔离 DOM 夹具中的主题按钮切换与
  重复加载，以及 npm 打包内容；本次未安装到真实 DSH profile，也未进行完整宿主实机回归。

## [1.1.6] - 2026-11-06

### 变更

- 显式声明 DSH `^0.2.1-rc.5 || ^0.2.2-rc.1`，保留旧版本线。宿主和 dsh-market 的预发布版本兼容检查已允许旧声明中的 `0.2.2-rc.1`；本次为兼容声明及发布信息维护，不涉及视觉逻辑迁移。
- 新增根目录 `screenshots.json`，声明已有的深色和浅色预览图，并将它包含在 npm 包中，供插件市场下一次目录构建采集。
- 更新 README 的 dsh-market 安装与更新说明，区分 npm 包、GitHub 源码和市场短介绍的更新来源。
- 补充 `0.2.2-rc.1` 的核对记录，明确源码、宿主兼容检查与浏览器验证的范围；未将其表述为完整桌面实机回归。
- 客户端、宿主入口及 Cordis 配置与 `1.1.5` 保持一致。

## [1.1.5] - 2026-11-05

### 修复

- **输入框悬停闪烁**：鼠标停在对话框发送键上不动时，输入面板会持续一闪一闪。
  根因是输入卡片的 `backdrop-filter` 同时写在 CSS 规则和内联样式中，卡片因此成为
  背景重采样的主体：内部按钮 hover 的每一次重绘都会让整张卡片重新模糊背景，
  叠加背后持续运行的极光 / 鲸鱼画布后被放大成可见闪烁。
- 把卡片模糊移到 `::before` 伪元素（`position: relative` + `isolation: isolate` +
  `inset: 0` + `z-index: -1`），卡片本体只保留半透明背景、边框与阴影；
  `apply()` 不再往卡片写 `backdrop-filter` / `-webkit-backdrop-filter`。
  视觉效果保持不变，按钮重绘不再触发整卡背景采样。

## [1.1.4] - 2026-11-05

### 修复

- **切换会话 / 工作区时的首帧黑块**：根因是
  `@deepseek-ai/dsh-client-ui-conversation` 的 `ConversationRoot` 骨架在
  `.an3wZg_root` 上铺了不透明的 `var(--dsw-alias-bg-base)`，切视图时新骨架节点
  第一帧就是一块纯色，等下一次 JS 扫描才被打透。本版新增纯 CSS 规则
  `.an3wZg_root { background: transparent !important }`，并附哈希类名兜底
  `[class*="_root"][data-phase]`；CSS 在首帧即生效，黑块不再上屏。
- 保留 1.1.3 的 JS 兜底（MutationObserver 内的 BFS 深扫 + 切换后 6 帧复查），
  作为宿主结构变化时的第二道保险。

### 变更

- 移除临时诊断浮层（`.dsh-ds-probe`）与 `document.title` 统计输出。
- 版本标记：BUILD `20261105-0345`，`#dsh-ds-bg` 的 `data-version` = `29`。

## [1.1.3] - 2026-11-05

### 修复

- 首帧黑块兜底的第二次尝试：MutationObserver 回调（微任务，早于绘制）里对新增节点做
  BFS 深扫（向下 4 层、最多 90 个节点，面积 ≥15% 视口且背景不透明即透明化），
  并在切换后的 6 帧内各复查一次会话槽，覆盖宿主「下一帧才补上不透明类名」的情况。
  只在视图级切换的批次执行，流式追加不触发。

## [1.1.2] - 2026-11-05

### 修复

- 首帧黑块的第一次尝试：对新增节点及最多 6 层祖先做面积 / 背景检查，命中即当场
  透明化；只在视图级切换的批次执行。

## [1.1.1] - 2026-11-05

### 修复

- **打字时背景被冻结**：移除「按键盘即暂停动画」的门控，打字时极光 / 鲸鱼 / 星座
  照常运行；只有弹窗（dialog / menu / listbox）打开时才暂停绘制。
- **单实例守卫**：DSH 重连或客户端插件热重载会重新执行整个 bundle，现在会先调用
  上一实例的 `dispose`（断开 observer、清定时器、取消 rAF、还原内联样式与
  `data-dsh-skin`、移除容器），避免动画叠层与 observer 泄漏。

## [1.1.0] - 2026-11-05

### 性能

- 扫描调度重构：原本的两套常驻轮询 + MutationObserver（500ms×240、800ms×75，
  且每次全量 `getComputedStyle` + `getBoundingClientRect`）合并为一个调度器：
  外壳扫描 400ms 合并、完整穿透 ≥2s 间隔、首屏 settle 0/400/1500/3500/6000ms。
- 深度扫描按 4ms/帧切片，切换会话 / 工作区时不再一次性按住主线程。
- 仅在视图级切换时同步做一次轻量外壳扫描，避免新视图第一帧白闪。
- 新增只读指标 `window.__dshSkinStats`；`?skin=live` 可关闭动画门控。
- `dispose` 完整清理 observer / 定时器 / rAF / 内联样式。

## [1.0.0] - 2026-11-03

### 新增

- 首个版本：深色主题的流体极光 + 粒子鲸鱼 + 星座网格 WebGL 背景；浅色主题的官网
  hero 渐变 + 琉璃玻璃；右上角一键切换主题；外壳透明化与玻璃材质（侧边栏、输入框、
  气泡、代码块）。
