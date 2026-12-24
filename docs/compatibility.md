# DSH 兼容性核对

本文件按核对时间从新到旧排列。每条记录写明核对对象、一手源码位置、真实宿主证据与未覆盖范围；历史记录不因新版本发布而扩大其验证范围。

## 1.3.2：撤回会话内叠加与额外触发，仅保留浅色空白首页（2026-12-24）

核对日期：2026-12-24。包版本 `1.3.2`，恢复自 `v1.3.0:lib/client.js`，仅构建标记改为 `BUILD = "20261224-0406"`；部署标记仍为 `37`。环境与上一条相同：本机 DSH `0.3.0-rc.5` 安装资源在隔离 Web 宿主中真实运行，Playwright 驱动 Chromium 无头，staging 副本。**不等同于原生 Windows Desktop 窗口、实体设备或 GPU 帧时间测试。**

### 撤回了什么

- 用户验收 `1.3.1` 后明确拒绝会话区叠加的大号点阵鲸，并要求把与其触发相关的效果全部替换；确认只保留浅色空白新会话首页的官方鲸鱼手动点击与自动空闲重播。`1.3.2` 因此不是给 `1.3.1` 打补丁，而是整组回退：从 `v1.3.0` 恢复整份 `lib/client.js`，仅更新构建标记；`lib/index.js`、`cordis.patch.yml`、`package.json` 的运行入口与依赖均未改，包版本和说明按修正版更新。
- 角色差异：`1.3.1` 在会话中由皮肤自己的回退 canvas 绘制鲸鱼，会在消息文字、聊天面板上方出现；`1.3.2` **删除这条路径**，不在会话页绘制、叠加、染色或注入任何鲸鱼，不监听发送 / 回复完成，不读取宿主会话状态，不保存 `localStorage` 触发配置，不注册设置面板或预览按钮，也不运行 120ms 媒体查询对账轮询。
- 唯一保留的舞台：官方原生画布自己所在的新会话空白首页。`1.3.2` 的两种入口都是**首页入口**——① 空闲自动，用一条 `setTimeout` 链（首轮 `1800ms`、续约 `9000ms`）向可见的官方 `canvas[data-home-whale]` 派发合成 `click`，由官方 React 监听开播点阵 / 代码；② 用户手动点标题周围空白，原生事件交给官方，不写自动标记、不派发合成事件。皮肤仍只做着色和白鲸让位。没有官方画布时，自动不启用，只有手动点击才进入旧自研回退并经皮肤清理。

### 验收证据

- 源码一致性：将 `1.3.2` 的 `lib/client.js` 换行归一并把首行构建标记恢复成 `20261224-0252` 后，与 `git show v1.3.0:lib/client.js` 逐字节相等；`var BUILD = "20261224-0406"` 是唯一代码差异。`rg` 检索 `onSend`、`onReplyComplete`、`homeAuto`、`getConfig` 均无命中；`node --check` 对客户端、宿主入口与 QA 脚本语法通过。
- 自动化回归（**14 / 14 通过，0 失败**）：基于 rc.5 资源的隔离 Web 宿主重跑 `auto-whale-qa.cjs`，14 个断言全部通过，逐场景错误数组为空。`A1` 浅色首页无点击自动起播，四轮都记 `native-fused/auto` 且 `anyOverlay=false`；`A2` 四次起播间隔实测 `8989 / 9029 / 8932ms`；`A3` 四轮每轮可见绘制约 `5560～5663ms`，白鲸最低 `0.0864`、空闲回到 `0.72`、官方画布空闲 alpha 归零；`A4` 自动点阵 / 代码两轮截图已留档、无自绘覆层；`A5` 原始手动点空白仍只记 `native-fused`、无自动 trigger 标记、一轮结束复原；`A6` 点输入框不触发。`B1–B2` 深色自动不触发且官方样式回归 `.18 / grayscale(1)`、白鲸为 `1`，切回浅色可重新自动；`C1–C3` 减少动态时不自动绘制，放开后自动重排，在播中改减少动态立即复原且之后不再触发；`D1–D2` 未发送草稿抑制自动，清空后正常重播；`E1` 后台标签页暂停，回前台重新起表并自动播放。原始结果归档在 ops `evidence/auto-whale-qa/rollback-v1.3.2-results.json`、`rollback-v1.3.2-console.log`（JSON SHA-256 `ecc7e201c53c38e280be8b0b70356675d2173f9cb4c04a1f956189f585205c64`）与 `evidence/rollback-v1.3.2/`。该旧脚本不覆盖所有负面入口的逐项点击，其“会话内无鲸鱼”的保证来自整份客户端恢复为 `v1.3.0` 的代码边界；没有把 `1.3.1` 新增的 38 项会话叠加测试计为通过。
- 用户指定的负面场景（发送询问、回复完成、对话区）在 `1.3.2` 没有对应事件入口或会话绘制容器；以整份恢复的源码边界为准。本次没有重新做 GPU 帧时间或原生 Desktop 窗口实拍，截图预览沿用 `1.3.0` 实拍。

## 1.3.0：浅色原生官方鲸鱼融合 + 自动重播（2026-12-24 发布）

核对日期：2026-12-24。包版本 `1.3.0`，部署标记 `37`，`BUILD 20261224-0252`。环境：本机 DSH `0.3.0-rc.5` 安装资源在隔离 Web 宿主中真实运行（服务端、客户端 bundle 与 Cordis fiber），Playwright 驱动 Chrome 无头；隔离 profile 的 `node_modules/dsh-official-skin` 为测试 staging 副本。**不等同于原生 Windows Desktop 窗口、实体设备或真实 GPU 帧时间测试。**

### 决策与边界

- 在 `1.2.0` 皮肤基础上作答「把 dsh-official-skin 自身与真正的官网动效融合」。比较后发现宿主已提供 `canvas[data-home-whale]`（`data-home-whale` 属性、`aria-hidden="true"`、默认 backing `1160×860` on 1440×900，原生由宿主自己绘制并交替形态）。决定**原生优先、自研只作回退**，因为重画或叠第二条鲸会违背“真正官方动画”并造成双重运动。
- 皮肤把官方 canvas 当作真实原生动效舞台，仅在浅色、插件启用且合法空白点击后让皮肤自己的白鲸让位。它不 preventDefault / stopPropagation，不替换官方事件处理，不复制官方位图，不读取/修改宿主文件来改变动画内容。
- 原生路径只写 CSS 渲染样式和皮肤 `.dsh-ds-whale` 的 `style.opacity`，帧循环只读当前时间；不创建自研 canvas，不改变官方原有尺寸、交替逻辑、绘制内容或 DOM。缺原生时仍走旧自研路径，两条互斥。
- 样式选择器：`html[data-dsh-ds-native-leap="on"] body:not([data-ds-dark-theme]) canvas[data-home-whale]`，默认 `opacity:var(--dsh-ds-native-whale-opacity,.90)`、`filter:var(--dsh-ds-native-whale-filter,grayscale(1) brightness(.50) sepia(1) saturate(6) hue-rotate(185deg) drop-shadow(0 0 .38px rgba(2,36,82,.95)))`。后者是为极细代码字与点阵对比做的渲染强化，不是官方默认肤色。CSS 变量可实时覆盖，卸载清 `data-dsh-ds-native-leap`。
- 白鲸让位沿用 `1.2.0`：`envelope=smooth01(clamp01(p/.16))*(1-smooth01(clamp01((p-.80)/.20)))`，`resting=state.dark?1:.72`，`opacity=resting*(1-.88*envelope)`，`DURATION=5700`。原生在播时约 `0.0864`，到结束回 `.72`；深色、离开首页、reduce、dispose 即取消并复原。统计与测试证实原生路径零临时 canvas、零自研跃鲸节点、空闲零新增 rAF。
- `engines.dsh` 保持 `^0.3.0-rc.1`，`lib/index.js`、`cordis.patch.yml`、依赖与宿主 API 调用未新增。唯一运行时改动在客户端样式与 `startLeapWhale()`。

### 新增：空闲自动重播（部署标记 37）

- 自动调度只对**浅色空白新会话首页 + 可见的官方 `canvas[data-home-whale]`**生效：`armAuto(1800)` 后首次起表，`autoTick()` 在 `!dark && !reduce && visibleState!=='hidden' && !active && !pending && !stageActive && onHomeSurface() && 有官方画布` 时调用 `triggerNative('auto')`，再按 `AUTO_INTERVAL=9000ms` 续一条 `setTimeout`。每轮由官方自己持续约 `5.5～5.7s`，皮肤不重画也不产生自研跃鲸节点。
- 自动路径在诊断属性记 `data-leap-engine="native-fused"`、`data-leap-trigger="auto"`，向官方画布 `dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,button:0,detail:1}))`，复用官方 React 监听开始播放；手动空白路径仍直接由浏览器原生事件交给官方，**不写 `data-leap-trigger`、不派发合成事件**。两条路径都经过原有白鲸让位与蓝墨着色，不创建第二个跃鲸舞台。事件失败则停止舞台清 trigger，不产生未捕获错误。
- 自动不作用于旧版缺官方画布的宿主；那里只有手动点击才走 `skin-fallback`。输入框有未发送草稿（`element.value`）或标签页隐藏时自动顺延，清空 / 回到前台下一个 tick 恢复；`prefers-reduced-motion` 在播放中变更会立即停舞台、恢复白鲸并清 timer；深色 / 离开首页 / 卸载清 timer 或让位。`cancel()` 不永久停止自动，`dispose()` 移除 media 监听并注销；切深色时 `cancel()`；切回浅色或允许动态调用 `resumeAuto()` 重新起表。发送消息或回复完成不会在会话页触发，因为官方舞台只存在于新会话首页。
- **官方并没有“多条小鱼一起游”**：核对 `dsh-v0.3.0-rc.5` 及可取历史（共检索 52 个 GitHub release / 53 个 tag，包含 v0.1.0-rc.7、v0.1.2-alpha.1、v0.1.5-alpha.1、v0.2.2-alpha.2、v0.2.3-alpha.1 等关键快照）后，`home-whale` 只有一块 `PixelWhale`，点阵 / 代码是同一条鲸的两个形态；`FishLogo` 是标题旁单枚悬停会动的鱼标，运行指示为单枚 `WhaleTail`。没有鱼群背景动画。README 只声明实际存在并经过验证的官方大鲸，不把单枚鱼标或忙碌指示说成鱼群。

### 自动调度隔离验收：14 项全部通过

`node --check lib/client.js`、`node --check lib/index.js`、`node --check tools/auto-whale-qa.cjs` 通过；在 staging 使用真实隔离宿主、真实 `canvas[data-home-whale]`、真实主题切换按钮、Playwright / Chrome 无头运行 `auto-whale-qa.cjs`，结果 `total:14, failed:0`，全程 0 页面错误。产物位于工作区外 `dsh-official-skin-ops-20261223-2309/evidence/auto-whale-qa/auto-whale-results.json`、截图 `auto-01-pixels.png` / `auto-02-code.png`、`evidence/auto-whale-qa.log`。

| 检查 | 实测结果 |
| --- | --- |
| A1 浅色空闲自动起播 | 页面就绪后无需点击，约 `1.8s`（页面 perf 约 `3.20s`）首次启动；诊断 `trigger:auto / engine:native-fused`；自研跃鲸节点不存在，零错误 |
| A2 周期 | 实测四轮起播时间，间隔 `8871 / 9109 / 8963ms`，与 9000ms 起表目标一致，允许浏览器主线程抖动 |
| A3 成形 / 消散 / 白鲸 | 四轮分别 `5517 / 5635 / 5617 / 5650ms`（正负采样帧容差）；峰值 raw 非零 `103520～112184`、`maxAlpha 115～131`；白鲸最低 `.0864`，结束 `raw=0`、`.72`；点阵 / 代码由官方交替 |
| A4 产物 | 连续两轮真实截图 `auto-01-pixels.png`、`auto-02-code.png`，无自研跃鲸 canvas、零页面错误 |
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
| 桌面浅色空闲 | 皮肤 version `36`、作用域 `on`；官方 canvas computed `opacity:.9`、蓝墨滤镜、rect `[280,40,1160,860]`、backing `[1160,860]`，原始 alpha 全零；白鲸 `.72/normal`；无自研跃鲸、无舞台启动（`data-leap-engine` 为空） |
| 官方 hover 小鱼 | `animate` 子节点 `0→1→0`，transform 由 none 到矩阵再到 none；未被融合改动 |
| 首轮点阵（第 1 次空白点击） | 450ms raw `nonzero428,maxA25,sumA2902`；1500ms raw `nonzero78317,maxA102,sumA2663075`（alpha 会随采样帧相位浮动，验收以合理区间+raw非零+目视确认）；后台 engine `native-fused`、无自研 overlay、白鲸 `.0864`；最终截图 `docs/preview-light.png` 目视复核蓝点清楚、标题/输入可读 |
| 首轮结束 | 官方原始 alpha 归零、无自研节点、MutationObserver `#dsh-ds-leap` 记录为空、白鲸恢复 `.72` |
| 第二轮代码（第 2 次空白点击） | 1500ms 官方原画布切到代码字符，raw 非零（实测峰值随帧相位变化，验收范围 `80..150`）、computed `.9`、白鲸 `.0864`、无自研节点；最终截图 `docs/preview-light-code.png` 目视复核蓝墨代码鲸可辨 |
| 第二轮结束 | 原生自行消散归零、白鲸 `.72`、两轮全程没有自研跃鲸节点增删 |
| 输入抑制 | 点击 composer input 后650ms raw 仍 `nonzero0,maxA0`、无 overlay，无错误 |
| 深色 | 官方 computed 恢复 `opacity:.18` / `grayscale(1)`；皮肤白鲸 `opacity1/screen`；深色点击空白官方仍按自己默认绘制、无皮肤 overlay；全程零自研跃鲸节点 |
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

## 1.2.0：浅色专属跃鲸与 0.3.0-rc.5 回归

核对日期：2026-12-24（Asia/Taipei）。插件版本：1.2.0。宿主基线：本机 DSH `0.3.0-rc.5` 安装资源（真实服务端、客户端模块与 Cordis fiber），在隔离 Web 入口由 Playwright / Chromium 加载；不等同于原生 Windows Desktop 窗口或真实 GPU 设备的实机复测。

### 兼容结论

- 本次是客户端视觉与交互增强，**没有新增 DSH API、插槽、配置项或依赖**。`engines.dsh` 保持 `^0.3.0-rc.1`，`lib/index.js`、`cordis.patch.yml` 与包加载方式未改；`1.1.12` 的 `ctx.effect` 销毁清理、主题切换与弹窗门控逻辑继续保留。
- 跃鲸只在浅色门禁内创建独立 2D canvas；深色分支、极光 / 星座 / 粒子鲸鱼着色器、玻璃主题样式与主题服务调用未被本版改写。QA 复核了深色点击不触发、播放中切深色立即取消并恢复 `opacity: 1` / `screen`，以及切回浅色无残留。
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
| 可访问性与输入 | 跃鲸 canvas 设置 `pointer-events: none`、`aria-hidden="true"`，不抢焦点、不拦截输入；原有按钮和输入框保持可用 |
| 资源来源 | 鲸形来自同一 bundle 的 `WHALE_SVG` 并在浏览器内栅格化；点阵与代码由本地 2D canvas 实时绘制，不加载官方视频、图集、远程字体或新增图片请求 |

### 实际执行的回归与性能样本

测试脚本以真实隔离宿主的公开页面交互（键鼠点击、主题按钮、真实 `fiber.dispose`）运行，证据为 `qa.log`、`qa-results.json` 与截图；**22 项，全部通过，桌面场景 0 页面错误 / 0 控制台错误**。此外用独立脚本复跑 4 项播放中取消检查，全部通过，见下表“播放中取消”一行。

| 范围 | 结果 |
| --- | --- |
| 桌面 `1440×900` 触发与抑制 | 浅色空闲无跃鲸；输入框、+ 按钮、侧栏、标题/标签、仅 hover 均不触发；第一次空白点击 `pixels`，下一轮点击 `code` |
| 生命周期与白鲸让位 | 单次 5.7 秒，结束后自动移除 canvas、无实例残留；白鲸在跃起时最低约 `0.086`，结束后恢复 `opacity 0.72` / `normal`；播放中重复点击被忽略 |
| 完整帧时间采样 | 5.8 秒收到 835 帧；平均间隔 `6.97ms`、p95 `7ms`、最大 `27.7ms`。测试机为隔离无头 Chromium（虚拟/软件图形环境），只能说明该环境短时流畅，不代表其他 GPU、其他浏览器或长期帧率 |
| 主题切换 | 播放中切深色：`dark=true`、`leap=false`、无 canvas、`opacity 1`、`screen`；深色空白点击 600ms 仍无跃鲸；切回浅色 1.6s 后无残留并可再次播放 |
| 高 DPI | `1440×900`、`deviceScaleFactor=2`：backing store `2880×1800`，CSS 尺寸 `1440×900`，边缘清晰；结束后清理干净 |
| 窄屏触屏 | `390×844`、DPR 2、`isMobile` / `hasTouch`：backing store `780×1688`，空白点击可播放、截图已复核；窄屏下跃鲸自动缩到较小尺寸，不遮挡主要交互 |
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
