# 更新日志

本文件记录 `dsh-official-skin` 的所有版本变更，格式参考
[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

包版本以 `package.json` 为准，发布时同步 README、Git 标签与 npm 包。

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
