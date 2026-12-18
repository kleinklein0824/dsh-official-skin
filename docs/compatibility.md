# DSH 兼容性核对

本文件按核对时间从新到旧排列。每条记录写明核对对象、一手源码位置、真实宿主证据与未覆盖范围；历史记录不因新版本发布而扩大其验证范围。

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
