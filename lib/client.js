/*!
 * dsh-official-skin 客户端入口（自动生成）
 * 注入 DeepSeek 官网风格背景与玻璃拟态；深色为宇宙极光，浅色为官网 hero 与「鲸跃云澜」。
 */
window.__ModuleLoader__.load({
  id: "dsh-official-skin",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    /* 版本自愈（2026-11-03 修复致命崩溃）：这里原来写的是
         if (sessionStorage 里的版本号 !== BUILD) { setItem; location.reload(); return; }
       那个裸 return 会让 factory 返回 undefined —— 宿主拿到 undefined 就报
       “invalid plugin, expect function or object with an apply method, received undefined”，
       整个 web boot 直接失败，弹出「应用无法启动或已意外停止」；点「重启」又是新窗口、
       sessionStorage 必然为空，于是必然再次命中，形成「重启 → 崩溃 → 再重启」的死循环。
       现在只记录版本号并清理旧 DOM，绝不 reload、绝不返回 undefined。 */
    try {
var BUILD = "20261227-0055";

  /* 单实例守卫：DSH 重连 / 客户端插件热重载会重新执行整个 bundle，
     但不销毁上一份实例（旧 rAF 循环、MutationObserver、定时器全部还活着）。
     叠两层就是「越用越卡、切视图黑块、打字掉帧」，所以先让旧实例自我清理。 */
  try {
    var previousInstances = (window.__dshDsSkinInstances || []).slice();
    var previousDispose = window.__dshDsDispose;
    for (var prevIndex = 0; prevIndex < previousInstances.length; prevIndex += 1) {
      try { previousInstances[prevIndex](); } catch (previousInstanceError) { /* ignore */ }
    }
    window.__dshDsSkinInstances = [];
    if (typeof previousDispose === "function" && previousInstances.indexOf(previousDispose) === -1) {
      try { previousDispose(); } catch (previousDisposeError) { /* ignore */ }
    }
    if (window.__dshDsDispose === previousDispose) window.__dshDsDispose = null;
  } catch (disposePreviousError) { /* ignore */ }
  try {
    if (window.__dshDsSkinTimers) {
      for (var sti = 0; sti < window.__dshDsSkinTimers.length; sti += 1) {
        clearTimeout(window.__dshDsSkinTimers[sti]);
        clearInterval(window.__dshDsSkinTimers[sti]);
      }
      window.__dshDsSkinTimers = [];
    }
  } catch (timerCleanupError) { /* ignore */ }
      if (window.sessionStorage) window.sessionStorage.setItem("dsh-ds-build", BUILD);
    } catch (buildError) { /* sessionStorage 不可用就跳过，只清 DOM */ }
    /* 这里曾经有一段「检测到旧实例就 location.reload()」的自愈逻辑，用来清掉
       早期取证遗留的探针层。它是致命的：apply() 自己就会设置
       window.__dshDeepSeekBg，于是每次插件重新 activate（enable、配置重载、
       宿主重启后重挂）都会命中这个分支，反复 reload 页面 —— 表现就是
       「每次动一下配置，整个 Harness 就重启一次」，而且 reload 期间
       boot manifest 未就绪时会直接白屏。自愈改为只清 DOM（见下），不 reload。 */

    /* 清掉历史版本留在页面里的调试节点（早期取证用的像素色块 / 文本通道 / 诊断面板），
       避免热重载后旧 DOM 残留继续挡在界面上。 */
    try {
      /* 白名单：本插件真正要保留的节点；其余 dsh-ds-* / dsh-dbg-* 都是历史版本留下的调试色块 */
      var OWN_IDS = ["dsh-ds-bg", "dsh-ds-aurora", "dsh-ds-constellation", "dsh-deepseek-bg-css", "dsh-ds-theme-btn"];
      /* 早期取证用过 dsbg-* / dsprobe-* 前缀的探针（整屏色块、帧计数格、状态位图）。
         它们不匹配下面的 dsh-ds-* 前缀，一旦页面没有真正重载就会一直留在 DOM 里，
         把整屏盖成一块纯色 —— 必须一并清掉。 */
      var legacyNodes = document.querySelectorAll(
        '[id^="dsh-ds-"], [id^="dsh-dbg-"], [id^="dsbg-"], [id^="dsprobe-"], [id^="dsh-probe"]'
      );
      for (var li = 0; li < legacyNodes.length; li += 1) {
        var legacyNode = legacyNodes[li];
        if (OWN_IDS.indexOf(legacyNode.id) !== -1) continue;
        if (legacyNode.parentNode) legacyNode.parentNode.removeChild(legacyNode);
      }
      /* 有些探针层是动态 createElement 出来的、没有 id（或 id 前缀不在上面的列表里），
         它们是「整屏 fixed + 高 z-index」，会直接把界面盖成一块纯色。
         官方 UI 的根节点永远只有 #root（内部子层不可能成为 body 的直接子元素），
         所以这里只扫 body 的直接子元素：凡是铺满视口 60% 以上、又不是本插件节点的，一律清掉。
         旧实例的 setInterval 可能把它重新插回来，因此再复查一段时间。 */
      var sweepStray = function () {
        if (!document.body || !document.body.children) return;
        var vw = window.innerWidth || 1;
        var vh = window.innerHeight || 1;
        var kids = document.body.children;
        for (var k = kids.length - 1; k >= 0; k -= 1) {
          var kid = kids[k];
          if (!kid || kid.id === "root") continue;
          if (OWN_IDS.indexOf(kid.id) !== -1) continue;
          if (kid.id && kid.id.indexOf("dsh-ds-") === 0) continue;
          if (kid.tagName === "SCRIPT" || kid.tagName === "STYLE" || kid.tagName === "LINK") continue;
          /* 官方用 portal 把弹窗/菜单挂到 body 上，它们同样是整屏尺寸。
             只要子树里有 dialog/menu/listbox/aria-modal 或任何可交互元素，就一律放过。 */
          if (kid.getAttribute && (kid.getAttribute("role") || kid.getAttribute("aria-modal"))) continue;
          if (kid.querySelector && kid.querySelector(
            '[role="dialog"], [role="menu"], [role="listbox"], [aria-modal="true"], button, input, textarea, select, a[href]'
          )) continue;
          /* 纯文本层（截图通道、状态条）也算官方的可能内容，只清「空壳色块」 */
          if (kid.textContent && kid.textContent.trim().length > 0) continue;
          var rect = kid.getBoundingClientRect();
          if (rect.width * rect.height < vw * vh * 0.6) continue;
          if (kid.parentNode) kid.parentNode.removeChild(kid);
        }
      };
      sweepStray();
      if (window.__dshDsLegacySweepTimer) clearInterval(window.__dshDsLegacySweepTimer);
      /* v1.4.0：旧实例已在 factory 顶部同步销毁，兜底清理不再需要每 500ms
         跑满 30 秒；8 次（4 秒）足够覆盖旧探针重插的窗口。 */
      var sweepsLeft = 8;
      var sweepTimer = setInterval(function () {
        sweepsLeft -= 1;
        try { sweepStray(); } catch (sweepError) { /* ignore */ }
        if (sweepsLeft <= 0) {
          clearInterval(sweepTimer);
          if (window.__dshDsLegacySweepTimer === sweepTimer) window.__dshDsLegacySweepTimer = null;
        }
      }, 500);
      window.__dshDsLegacySweepTimer = sweepTimer;
    } catch (legacyCleanupError) {
      /* 清理失败不影响插件 */
    }
    /* ===== 独立穿透器 ===== */
    /*!
     * 独立穿透器（Independent Punch-Through）
     * 不依赖 boot()/makeShellTransparent() 是否跑通，自己在 factory 顶层起轮询。
     * 策略：任何 computed backgroundColor 不透明、且面积 >= 视口 25% 的元素，
     *       一律打 inline `background: transparent !important`。
     * 兼容任意 CSS Modules 哈希类名，无需知道真实类名。
     */
    (function installPunchThrough() {
      "use strict";
      var FLAG = "__dshDsPunch";
      if (window[FLAG]) return;
      window[FLAG] = { runs: 0, punched: 0, lastCount: 0 };

      var OWN = ["dsh-ds-bg", "dsh-ds-diag"];
      /* 面板（设置页 / 弹窗 / 下拉菜单 / 选择器）必须保留官方不透明外观：
         它们通常也占据大块面积，会被下面的「大面积穿透」误伤成透明。 */
      var PANEL_SELECTOR = '[role="dialog"], [role="menu"], [role="listbox"], [aria-modal="true"]';

      function inPanel(el) {
        try { return !!(el.closest && el.closest(PANEL_SELECTOR)); } catch (e) { return false; }
      }

      function alphaOf(bg) {
        if (!bg) return 1;
        if (bg === "transparent") return 0;
        var m = /rgba?\(([^)]+)\)/.exec(bg);
        if (!m) return 1;
        var parts = m[1].split(/[,\s\/]+/).filter(function (s) { return s.length > 0; });
        if (parts.length > 3) { var a = parseFloat(parts[3]); return isNaN(a) ? 1 : a; }
        return 1;
      }

      function isOwn(el) {
        for (var i = 0; i < OWN.length; i += 1) {
          if (el.id === OWN[i]) return true;
          if (el.closest && el.closest("#" + OWN[i])) return true;
        }
        return false;
      }

      /* 只处理「布局主脊」：所有插槽 anchor 的祖先链 + 它们的直接子元素。
         面板（设置页 / 弹窗 / 菜单 / 选择器）不在这个集合里，因此保持官方不透明。
         之前按「面积 > 20% 屏」盲扫，导致打开设置页时整块面板被打透（用户反馈）。 */
      function spineSet() {
        var out = [];
        function add(node) { if (node && node !== document.body && out.indexOf(node) === -1) out.push(node); }
        var anchors;
        try { anchors = document.querySelectorAll("[data-slot]"); } catch (e) { return out; }
        for (var i = 0; i < anchors.length; i += 1) {
          var node = anchors[i].parentElement;
          while (node && node !== document.body) { add(node); node = node.parentElement; }
          var kids = anchors[i].children;
          for (var k = 0; k < kids.length; k += 1) add(kids[k]);
        }
        return out;
      }

      function run() {
        var st = window[FLAG];
        st.runs += 1;
        if (!document.body) return;
        var vw = window.innerWidth || document.documentElement.clientWidth || 0;
        var vh = window.innerHeight || document.documentElement.clientHeight || 0;
        if (!vw || !vh) return;
        var minArea = vw * vh * 0.02;

        try {
          document.documentElement.style.setProperty("background", "transparent", "important");
          document.body.style.setProperty("background", "transparent", "important");
        } catch (e) { /* ignore */ }

        var spine = spineSet();
        var count = 0;
        for (var i = 0; i < spine.length; i += 1) {
          var el = spine[i];
          if (isOwn(el)) continue;
          if (inPanel(el)) continue;
          var cs;
          try { cs = window.getComputedStyle(el); } catch (e) { continue; }
          if (!cs) continue;
          var opaque = alphaOf(cs.backgroundColor) > 0.02;
          var painted = cs.backgroundImage && cs.backgroundImage !== "none";
          if (!opaque && !painted) continue;
          var r;
          try { r = el.getBoundingClientRect(); } catch (e) { continue; }
          if (r.width * r.height < minArea) continue;
          try {
            el.style.setProperty("background", "transparent", "important");
            if (painted) el.style.setProperty("background-image", "none", "important");
            count += 1;
          } catch (e) { /* ignore */ }
        }
        st.punched += count;
        st.lastCount = count;
      }

      /* 调度已交给 makeShellTransparent 的统一扫描器：这里只跑一次，并把
         run 暴露出去，由它按「外壳级变更 / 兜底」触发。
         旧实现在 document.body 上挂了永久 MutationObserver，外加 500ms×240
         轮询；每个流式 token 都会把插槽祖先链全部重扫一遍
         （getComputedStyle + getBoundingClientRect），这是打字/对话卡顿的主因。 */
      try { run(); } catch (e) { /* ignore */ }
      window.__dshDsPunchOnce = run;
    })();

    var React = require("react");
    var primitives = null;
    try { primitives = require("@deepseek-ai/dsh-client-ui-primitives"); } catch (primitivesError) { primitives = null; }
    /* 旧样式表先摘掉：HMR 换了 bundle 却复用旧 <style> 会让改动看不到 */
    var staleStyle = document.getElementById("dsh-deepseek-bg-css");
    if (staleStyle && staleStyle.parentNode) staleStyle.parentNode.removeChild(staleStyle);
    if (document.getElementById("dsh-deepseek-bg-css") === null) {
      var styleTag = document.createElement("style");
      styleTag.id = "dsh-deepseek-bg-css";
      styleTag.textContent = `
/*!
 * dsh-deepseek-bg.css
 * DeepSeek 官网首页背景复刻 —— DSH Web GUI 全屏固定背景层 + 外壳透明化。
 *
 * 颜色与蒙版均取自 DeepSeek 官方站点：
 *  - 浅色 hero 渐变:  linear-gradient(180deg, #9cc1e7 0%, rgba(250,250,250,0) 100%)
 *  - 深色 harness 页: 页面底色 #0a0a0a
 *  - canvas 蒙版:      linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%)
 *  - 入场动画:        opacity 0→1 + blur(20px)→0，1.8s ease-out（harness hero 同款）
 *
 * 重要：深色主题只保留官方深灰底 + 鲸鱼粒子 logo；
 *       浅色主题显示完整的作者原设计皮肤（蓝色 hero 渐变 + 琉璃光感 + 粒子 logo）。
 */

/* ---------- 背景层：两种主题都显示（浅色蓝 hero / 深色 #151517） ---------- */
#dsh-ds-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  /* deepseek.com 浅色首页 hero：顶部蓝，向下淡出到 #f9f8f8。
     作者原文写的是 #9cc1e7，但上面还叠着一层不透明的粒子画布（见下方极光规则），
     粒子会把顶部提亮约 +50/ +25/ +12，两者叠加后的实测值才是作者的 #9cc1e7；
     所以这里用 #6a9fcd 打底，叠完正好落在 #9cc1e7 一档（实测 #9ec1df）。 */
  background: linear-gradient(180deg,#9cc1e7 0%,rgba(250,250,250,0) 100%),#f9f8f8;

  animation: dsh-ds-enter 1.8s ease-out backwards;
  will-change: opacity, filter;
}

/* 浅色主题同样显示插件背景（整屏背景要求），仅切换配色与动画类型：
   浅色 = 官网浅色首页 hero（蓝色渐变 + particle 粒子 + 鲸鱼），
   深色 = 官方深灰底 #151517 + 鲸鱼粒子 logo。 */

/* 浅色主题：极光层用 multiply 合成 + 0.9 不透明度。
   粒子层是「不透明画布」（PARTICLE_FS 输出 alpha=1），整层铺满会把作者的
   #9cc1e7 蓝冲成 #ccdff3 一类灰蓝 —— 实测 normal 混合下无论怎么调透明度，
   都只能在「整屏洗白」和「毫无纹理」之间二选一。
   multiply 下白色粒子不改底色、浅蓝粒子只加深，顶部回到 #a4c6e9（作者原值
   #9cc1e7）；screen / soft-light 都会把蓝底提亮成 #c8def2 甚至近白，不要用。 */
#dsh-ds-bg:not(.dsh-ds-dark) #dsh-ds-aurora {
  opacity: 1;
  mix-blend-mode: multiply;
  transition: opacity .3s cubic-bezier(.22, .61, .36, 1);
}

/* 两张底色层之间淡入淡出 */
.dsh-ds-bg-layer {
  position: absolute;
  inset: 0;
  transition: opacity .3s cubic-bezier(.22, .61, .36, 1);
}
/* 只在主题切换的那 420ms 里提层：常驻 will-change 会让两张全屏渐变各占一张
   合成层，静止时白白多两次全屏合成。 */
body.dsh-ds-theme-anim .dsh-ds-bg-layer { will-change: opacity; }

#dsh-ds-bg.dsh-ds-dark #dsh-ds-bg-light { opacity: 0; }
#dsh-ds-bg.dsh-ds-dark #dsh-ds-bg-dark { opacity: 1; }
#dsh-ds-bg:not(.dsh-ds-dark) #dsh-ds-bg-light { opacity: 1; }
#dsh-ds-bg:not(.dsh-ds-dark) #dsh-ds-bg-dark { opacity: 0; }

/* 深色主题：1:1 复刻 origin 原版 —— 底是 #0a0a0a（不是官方 #151517），
   上面叠流体极光 + 星座网格 + 粒子鲸鱼三层，和作者原作完全一致。 */
#dsh-ds-bg.dsh-ds-dark {
  background: transparent;
}

/* 深色下极光与星座都要显示（origin 原版就是三层全开）。
   用 opacity 而不是 display:none，切换时才能淡入；canvas 尺寸也不会归零。 */
#dsh-ds-bg.dsh-ds-dark #dsh-ds-aurora {
  /* origin 的 fluid 极光在这套 WebGL 移植里输出偏白，直接放出来会把深色底
     冲成灰白。按亮度压到 0.36 再叠 screen，留一层能看出来的蓝/琥珀流动光；
     超过 0.4 就会开始发灰。 */
  opacity: 1;
  filter: brightness(0.36) saturate(1.45);
  mix-blend-mode: screen;
}

#dsh-ds-bg.dsh-ds-dark #dsh-ds-constellation {
  opacity: 1;
}


#dsh-ds-aurora,
#dsh-ds-constellation {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: block;
  /* 官方 hero 蒙版（与 deepseek.com 原站一致） */
  mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
  -webkit-mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
  transition: opacity .3s cubic-bezier(.22, .61, .36, 1);
}

#dsh-ds-constellation {
  background: transparent;
}

/* 官方深色 hero 的鲸鱼层：screen 混合，仅暗色主题显示 */
.dsh-ds-whale {
  position: absolute;
  inset: 0;
  display: none;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  mix-blend-mode: screen;
  z-index: 2;
}

#dsh-ds-bg.dsh-ds-dark .dsh-ds-whale {
  display: flex;
}

/* 浅色主题也要鲸鱼：作者原设计里鲸鱼是白色粒子，浮在 #9cc1e7 的蓝色 hero 上
   （官网首页就是这么渲的）。浅色下背景已不是纯白（顶部实测 #a0c3e6），
   白色粒子用普通 alpha 合成即可清晰可见，不需要 screen 加亮。 */
#dsh-ds-bg:not(.dsh-ds-dark) .dsh-ds-whale {
  display: flex;
  mix-blend-mode: normal;
  opacity: .72;
}

.dsh-ds-whale { transition: opacity .3s cubic-bezier(.22, .61, .36, 1); }

/* ------------------------------------------------------------------ *
 * 浅色「鲸跃云澜」融合：官方首页点阵 / 代码鲸鱼仍是唯一主角。
 *   - 仅当本插件的「鲸跃云澜」模块启用（html 标记）且处于浅色时接管官方画布的透明度与配色；
 *     不匹配深色，不阻挡事件，不改官方节奏、尺寸、位置、canvas 或源文件。
 *   - 官方原生只有 opacity .18 + grayscale(1)，在蓝色皮肤上几乎看不见；这里保留
 *     其自身的半透明绘制 alpha，把整幅画布提到 .90 并染成皮肤的深钢蓝。
 *   - 原生帧的峰值 alpha 为点阵 102 / 代码 124（0–255）。.90 下既看得清两轮，
 *     代码仍像从玻璃后面浮现，不会压过前景标题与输入卡片。
 *   - 两项都可调：在 DevTools 给 body（浅色）设同名自定义属性即可，无需改源码。
 * ------------------------------------------------------------------ */
html[data-dsh-ds-native-leap="on"] body:not([data-ds-dark-theme]) canvas[data-home-whale] {
  opacity: var(--dsh-ds-native-whale-opacity, .90);
  filter: var(--dsh-ds-native-whale-filter, grayscale(1) brightness(.50) sepia(1) saturate(6) hue-rotate(185deg) drop-shadow(0 0 .38px rgba(2, 36, 82, .95)));
}

/* v1.4.0：玻璃/卡片颜色收敛成 body 上的主题变量。切主题只需要换掉 body 上的
   data-ds-dark-theme，所有玻璃元素由 CSS 一次性更新，不再逐个重写内联样式。
   变量取值与 1.3.10 的 JS 内联颜色逐字一致，静止观感完全不变。 */
body {
  --dsh-ds-glass-bg: rgba(13, 15, 19, 0.55);
  --dsh-ds-glass-ring: inset 0 0 0 1px hsla(0, 0%, 100%, 0.08);
  --dsh-ds-card-bg: rgba(13, 15, 19, 0.55);
  --dsh-ds-card-border: hsla(0, 0%, 100%, 0.08);
  --dsh-ds-card-shadow: 0 0 1px 0 rgba(0, 0, 0, 0.2), 0 0 4px 0 rgba(0, 0, 0, 0.02), 0 12px 32px 0 rgba(0, 0, 0, 0.08);
  --dsh-ds-side-border: hsla(0, 0%, 100%, 0.08);
}
body:not([data-ds-dark-theme]) {
  --dsh-ds-glass-bg: rgba(255, 255, 255, 0.10);
  --dsh-ds-glass-ring: inset 0 0 0 1px rgba(15, 23, 42, 0.07);
  --dsh-ds-card-bg: rgba(255, 255, 255, 0.10);
  --dsh-ds-card-border: rgba(15, 23, 42, 0.08);
  --dsh-ds-card-shadow: 0 0 1px 0 rgba(15, 23, 42, 0.06), 0 12px 32px 0 rgba(15, 23, 42, 0.08);
  --dsh-ds-side-border: rgba(15, 23, 42, 0.08);
}

/* 切主题时宿主自己的面板底色/文字色是瞬间跳变的，跟背景的 300ms 淡入淡出
   对不上，看起来就是「背景在渐变、界面在闪」。v1.4.0 只给少数壳层容器挂
   短过渡（1.3.10 的 body.* 会命中全部 13,000+ 节点，实测一次切主题触发
   2 秒样式重算和 1 秒长任务）。静止状态与原来完全一致。 */
body.dsh-ds-theme-anim .mP3x-q_sidebarCol,
body.dsh-ds-theme-anim .mP3x-q_centerCol,
body.dsh-ds-theme-anim .mP3x-q_rightbarCol,
body.dsh-ds-theme-anim [data-slot="root"] > div,
body.dsh-ds-theme-anim [data-slot="conversation"] > div,
body.dsh-ds-theme-anim .V4vHZW_root,
body.dsh-ds-theme-anim .V4vHZW_frame,
body.dsh-ds-theme-anim [data-composer-card="true"],
body.dsh-ds-theme-anim [class$="_bubble"],
body.dsh-ds-theme-anim [class$="_block"],
body.dsh-ds-theme-anim .dsh-ds-theme-toggle,
body.dsh-ds-theme-anim .dsh-ds-whale-settings {
  transition: background-color .22s cubic-bezier(.22, .61, .36, 1),
              border-color .22s cubic-bezier(.22, .61, .36, 1),
              color .22s cubic-bezier(.22, .61, .36, 1) !important;
}

@media (prefers-reduced-motion: reduce) {
  body.dsh-ds-theme-anim .mP3x-q_sidebarCol,
  body.dsh-ds-theme-anim .mP3x-q_centerCol,
  body.dsh-ds-theme-anim .mP3x-q_rightbarCol,
  body.dsh-ds-theme-anim [data-slot="root"] > div,
  body.dsh-ds-theme-anim [data-slot="conversation"] > div,
  body.dsh-ds-theme-anim .V4vHZW_root,
  body.dsh-ds-theme-anim .V4vHZW_frame,
  body.dsh-ds-theme-anim [data-composer-card="true"],
  body.dsh-ds-theme-anim [class$="_bubble"],
  body.dsh-ds-theme-anim [class$="_block"],
  body.dsh-ds-theme-anim .dsh-ds-theme-toggle,
  body.dsh-ds-theme-anim .dsh-ds-whale-settings { transition: none !important; }
}

@keyframes dsh-ds-enter {
  0% {
    opacity: 0;
    filter: blur(20px);
  }
  100% {
    opacity: 1;
    filter: blur(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  #dsh-ds-bg {
    animation: none;
  }
}

/* ===================================================================== *
 * 以下全部为深色主题专属覆盖（body[data-ds-dark-theme]）；
 * 浅色主题不匹配任何规则，保持官方原版。
 * ===================================================================== */

/* 背景透出：body 与外壳层透明化 */
body[data-ds-dark-theme] {
  background: transparent !important;
}

body[data-ds-dark-theme] [data-slot="root"] > div {
  background: transparent !important;
}

/* 当前构建的布局 frame 类名（精确覆盖，防中间包裹层） */
body[data-ds-dark-theme] [data-slot="root"] .mP3x-q_frame {
  background: transparent !important;
}

/* 插件加载前的启动屏 */
body[data-ds-dark-theme] #root ._boot_9gj4p_6 {
  background: transparent !important;
}

/* 视图根容器透明化：会话视图（bg-base）与详情列内容（轨迹视图 bg-layer-1）
   都是全高不透明容器，会盖住 DeepSeek 背景层 */
body[data-ds-dark-theme] [data-slot="conversation"] > div {
  background: transparent !important;
}

body[data-ds-dark-theme] .mP3x-q_rightbarCol > div {
  background: transparent !important;
}

/* 布局三列本身：中间列与详情列容器
   （frame 只是 grid 容器，真正铺满的是这些列） */
body[data-ds-dark-theme] .mP3x-q_centerCol,
body[data-ds-dark-theme] .mP3x-q_rightbarCol {
  background: transparent !important;
}

/* 会话列主容器 V4vHZW_root / V4vHZW_frame：height:100% + background:var(--dsw-alias-bg-base)，
   是 44% 面积的 #151517 真正来源，必须透明化，否则背景层被整块盖住 */
body[data-ds-dark-theme] .V4vHZW_root,
body[data-ds-dark-theme] .V4vHZW_frame {
  background: transparent !important;
}

/* 右侧详情列主容器 acoR2W_panel：同样是全高 bg-base 不透明层 */
body[data-ds-dark-theme] .acoR2W_panel {
  background: transparent !important;
}

/* 会话激活态下输入框座位画的 bg-base 渐隐（color-mix 带 bg-base），
   玻璃卡片下面会露出一条不透明底色，改成透明 */
body[data-ds-dark-theme] .V4vHZW_root[data-phase="active"] [data-composer-seat] {
  background: transparent !important;
}

/* ============ 官方玻璃拟态（ds-glass 令牌，取自缓存 6f322bb0cffe2c36.css） ============ */

/* 侧边对话栏：半透明 + 玻璃模糊
   注意：backdrop-filter 会让元素成为 fixed 后代的包含块（设置弹窗会被
   强制压成侧边栏宽度）——所以模糊放在 ::before 伪元素上，列本身只设背景 */
body[data-ds-dark-theme] .mP3x-q_sidebarCol {
  /* v1.3.10：回到 1.3.6 及更早版本的「彻底透明」外观——侧栏不再叠任何
     背景色，也不再挂 backdrop-filter 模糊。1.3.8 为了让模糊生效加的
     isolation/z-index + ::before blur(18px) 会把底图暗部抹成一块深色磨砂板，
     用户反馈那正是「多出来的一层背景底色」。这里只保留右侧描边。 */
  background: transparent !important;
  border-right-color: hsla(0, 0%, 100%, 0.08) !important;
}

/* 侧边栏内容根：不再叠不透明底色。
   注意：不能给这里加 z-index/堆叠上下文——设置弹窗（fixed z-1000）挂载在
   侧边栏内部，一旦被困在侧边栏的堆叠上下文里就会被输入框（z-7）盖住；
   模糊伪元素用 z-index:-1 自然绘制在内容之下，内容无需提升层级
   [data-slot="sidebar"] > div 为跨构建通用选择器 */
body[data-ds-dark-theme] .wtg9ga_root,
body[data-ds-dark-theme] [data-slot="sidebar"] > div {
  background: transparent !important;
}

/* 底部输入框卡片：官方玻璃卡片样式（ds-glass-card/dropdown 同款令牌）
   [data-composer-card="true"] 为跨构建通用属性选择器 */
body[data-ds-dark-theme] .uV2eYG_card,
body[data-ds-dark-theme] [data-composer-card="true"] {
  position: relative;
  isolation: isolate;
  background: rgba(13, 15, 19, 0.55) !important;
  border-color: hsla(0, 0%, 100%, 0.08) !important;
  box-shadow: 0 0 1px 0 rgba(0, 0, 0, 0.2), 0 0 4px 0 rgba(0, 0, 0, 0.02), 0 12px 32px 0 rgba(0, 0, 0, 0.08) !important;
}

/* 模糊必须放在 ::before：卡片本体一旦带 backdrop-filter，内部按钮 hover 的
   每次重绘都会触发整张卡片的背景重采样，表现为输入面板一闪一闪 */
body[data-ds-dark-theme] .uV2eYG_card::before,
body[data-ds-dark-theme] [data-composer-card="true"]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

/* 输入框座位：去掉向不透明底色的渐隐，让极光从玻璃下透出
   [data-composer-seat] 为跨构建通用属性选择器（0.4.0-rc.1 已改为该属性） */
body[data-ds-dark-theme] [data-composer-seat] {
  background: transparent !important;
}

/* 会话列表底部渐隐条（wtg9ga_scrollFade）：原来用不透明侧边栏填充色渐变，
   在玻璃侧边栏下会露出浅色白条——透明化 */
body[data-ds-dark-theme] .wtg9ga_scrollFade {
  background: transparent !important;
}

/* 会话骨架根（ui-conversation 的 ConversationRoot）：宿主在其根节点铺了
   不透明的 var(--dsw-alias-bg-base)，切会话 / 切工作区时会先上屏 1-2 帧的
   「载入历史…」骨架，就是用户看到的黑块。这里直接透明化，CSS 在第一帧就生效，
   比 JS 打透更早；[class*="_root"][data-phase] 跨构建兜底。 */
[class*="_root"][data-phase] {
  background: transparent !important;
}

/* ============ 消息气泡与代码块玻璃化（与侧边栏/输入框同款材质） ============ */

/* 用户消息气泡 */
body[data-ds-dark-theme] ._0b_jRq_bubble {
  background: rgba(13, 15, 19, 0.55) !important;
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  box-shadow: inset 0 0 0 1px hsla(0, 0%, 100%, 0.08) !important;
}

/* 代码块容器（终端/阅读/差异/搜索等 DSL 块）+ 复制按钮 + banner */
body[data-ds-dark-theme] .YktDMq_block,
body[data-ds-dark-theme] .x0dOuG_block,
body[data-ds-dark-theme] .VIGPSq_block,
body[data-ds-dark-theme] .VIGPSq_body,
body[data-ds-dark-theme] .CZiK_q_block,
body[data-ds-dark-theme] .CZiK_q_body,
body[data-ds-dark-theme] .CZiK_q_copyButton,
body[data-ds-dark-theme] .AhNOcG_block,
body[data-ds-dark-theme] .AhNOcG_bannerWrap,
body[data-ds-dark-theme] .dAOQIW_block,
body[data-ds-dark-theme] .x5c08G_body,
body[data-ds-dark-theme] .twcAya_body,
body[data-ds-dark-theme] [class$="_block"],
body[data-ds-dark-theme] [class$="_bubble"],
body[data-ds-dark-theme] [class$="_bannerWrap"],
body[data-ds-dark-theme] [class$="_copyButton"] {
  background: rgba(13, 15, 19, 0.55) !important;
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  box-shadow: inset 0 0 0 1px hsla(0, 0%, 100%, 0.08) !important;
}

/* ===================================================================== *
 * 浅色主题覆盖：浅色下同样保留整屏背景（官网首页 hero 蓝调），
 * 外壳与卡片改成浅色玻璃，避免纯白把背景完全盖死。
 * body 在浅色主题下不带 data-ds-dark-theme，用 :not() 选中。
 * ===================================================================== */
body:not([data-ds-dark-theme]) {
  background: transparent !important;
}

body:not([data-ds-dark-theme]) .mP3x-q_sidebarCol {
  /* v1.3.10：同深色，恢复完全透明、无模糊；只保留浅色右侧高光描边。 */
  background: transparent !important;
  border-right-color: rgba(15, 23, 42, 0.08) !important;
  box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.55) !important;
}

body:not([data-ds-dark-theme]) .wtg9ga_root,
body:not([data-ds-dark-theme]) [data-slot="sidebar"] > div {
  background: transparent !important;
}

body:not([data-ds-dark-theme]) .uV2eYG_card,
body:not([data-ds-dark-theme]) [data-composer-card="true"] {
  position: relative;
  isolation: isolate;
  background: rgba(255, 255, 255, 0.20) !important;
  border-color: rgba(255, 255, 255, 0.55) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75),
              0 0 1px 0 rgba(15, 23, 42, 0.06),
              0 16px 40px 0 rgba(15, 23, 42, 0.10) !important;
}

body:not([data-ds-dark-theme]) .uV2eYG_card::before,
body:not([data-ds-dark-theme]) [data-composer-card="true"]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  backdrop-filter: blur(20px) saturate(1.45);
  -webkit-backdrop-filter: blur(20px) saturate(1.45);
}

body:not([data-ds-dark-theme]) [data-composer-seat],
body:not([data-ds-dark-theme]) .wtg9ga_scrollFade {
  background: transparent !important;
}

body:not([data-ds-dark-theme]) ._0b_jRq_bubble,
body:not([data-ds-dark-theme]) .YktDMq_block,
body:not([data-ds-dark-theme]) .x0dOuG_block,
body:not([data-ds-dark-theme]) .VIGPSq_block,
body:not([data-ds-dark-theme]) .VIGPSq_body,
body:not([data-ds-dark-theme]) .CZiK_q_block,
body:not([data-ds-dark-theme]) .CZiK_q_body,
body:not([data-ds-dark-theme]) .CZiK_q_copyButton,
body:not([data-ds-dark-theme]) .AhNOcG_block,
body:not([data-ds-dark-theme]) .AhNOcG_bannerWrap,
body:not([data-ds-dark-theme]) .dAOQIW_block,
body:not([data-ds-dark-theme]) .x5c08G_body,
body:not([data-ds-dark-theme]) .twcAya_body,
body:not([data-ds-dark-theme]) [class$="_block"],
body:not([data-ds-dark-theme]) [class$="_bubble"],
body:not([data-ds-dark-theme]) [class$="_bannerWrap"],
body:not([data-ds-dark-theme]) [class$="_copyButton"] {
  background: rgba(255, 255, 255, 0.18) !important;
  backdrop-filter: blur(16px) saturate(1.4) !important;
  -webkit-backdrop-filter: blur(16px) saturate(1.4) !important;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.55),
              inset 0 1px 0 rgba(255, 255, 255, 0.7) !important;
}

/* 右上角主题切换按钮（不随主题生效，浅色/深色都要可见） */
.dsh-ds-theme-toggle {
  display: inline-flex;
  /* 按钮必须自带可见底：header / 背景都是透明玻璃，纯 transparent 底会让按钮「看不见」。
     故意不使用 --dsw-alias-interactive-bg-* 令牌：浅色主题下该令牌接近全透明，
     叠在 hero 蓝渐变上仍然看不出这是个按钮。 */
  background: rgba(255, 255, 255, 0.66);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.14);
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  flex: 0 0 auto;
  border: none;
  border-radius: 8px;
  color: #1f2937;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
/* 深色主题：白玻璃会过于抢眼，换成暗玻璃 + 浅色图标 */
body[data-ds-dark-theme] .dsh-ds-theme-toggle {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 2px 6px rgba(0, 0, 0, 0.32);
  color: #e5e7eb;
}
.dsh-ds-theme-toggle:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.14));
  color: var(--dsw-alias-label-primary, #111827);
}
.dsh-ds-theme-toggle:active {
  background: var(--dsw-alias-interactive-bg-active, rgba(127, 127, 127, 0.2));
}
.dsh-ds-theme-toggle:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe);
  outline-offset: 1px;
}
.dsh-ds-theme-toggle svg { display: block; pointer-events: none; }
.dsh-ds-theme-toggle { -webkit-app-region: no-drag; }

/* ============ Windows 标题栏（caption）配色 ============
   DSH 桌面端用 titleBarOverlay 画最小化/最大化/关闭，颜色来自两个令牌：
   底色 = --dsw-specific-sidebar-fill（正是本插件覆盖成半透明的那一个，所以
   标题栏条与侧边栏同色系），符号色 = --dsw-alias-label-primary。
   preload 里挂了一个隐藏 span 探测这两个令牌的 computed 值：
     probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;
       background-color:var(--dsw-specific-sidebar-fill);
       color:var(--dsw-alias-label-primary)";
   然后把 background-color / color 规范成 rgba 经
   dsh-desktop:windows-appearance 交给主进程 setTitleBarOverlay。
   问题：Windows 系统为浅色、应用为深色主题时，符号色跟着「应用令牌」
   走会落到近黑的 #0f1115，压在深蓝条上几乎看不见（实测符号亮度 ~60/255，
   与条带 ~50 的亮度几乎重合）。这里直接把探测元素的计算色钉死成
   与条带对比明显的一档；下一次哨兵重算（主题/样式变更）就会把正确颜色
   发出去，主进程收到 rgba 后立即重设 caption。 */
body > span[style*="--dsw-specific-sidebar-fill"] {
  color: #10151c !important;
}
body[data-ds-dark-theme] > span[style*="--dsw-specific-sidebar-fill"] {
  color: #e8eef9 !important;
}

/* 无活跃会话时的兜底座位（shell.overlay，root 级）：会话 header 整块不存在，
   utilities 插槽不渲染，按钮改为固定定位贴在右上角 */

.dsh-ds-theme-toggle--floating {
  position: fixed;
  /* 14px 会落在窗口标题栏的拖拽区里：Electron 的 -webkit-app-region: drag
     会先把鼠标事件吃掉，按钮看起来「能 hover、点了没反应」。46px 在标题栏
     之下、图标行（约 y=76 起）之上，既不挡应用按钮也不被拖拽区吃掉。 */
  top: 46px;
  right: 20px;
  z-index: 30;
  pointer-events: auto;
  /* 万一宿主把按钮所在层也标成拖拽区，这一行确保它自己可点 */
  -webkit-app-region: no-drag;
  color: var(--dsw-alias-label-primary, #111827);
}

/* 鲸跃云澜触发设置：和主题开关同组，位于其左侧（无会话时的浮动变体） */
.dsh-ds-whale-settings-toggle.dsh-ds-theme-toggle--floating {
  right: 56px;
}
.dsh-ds-whale-settings-toggle[aria-expanded="true"] {
  box-shadow: inset 0 0 0 1.5px rgba(28, 88, 150, 0.58), 0 2px 6px rgba(15, 23, 42, 0.14);
}
body[data-ds-dark-theme] .dsh-ds-whale-settings-toggle[aria-expanded="true"] {
  box-shadow: inset 0 0 0 1.5px rgba(158, 204, 255, 0.58), 0 2px 6px rgba(0, 0, 0, 0.32);
}
.dsh-ds-whale-settings {
  position: fixed;
  top: 84px;
  right: 20px;
  z-index: 2147483001;
  box-sizing: border-box;
  width: min(352px, calc(100vw - 24px));
  max-height: calc(100vh - 104px);
  overflow-y: auto;
  padding: 18px 18px 16px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  background: rgba(246, 250, 255, 0.94);
  -webkit-backdrop-filter: blur(22px) saturate(1.25);
  backdrop-filter: blur(22px) saturate(1.25);
  box-shadow: 0 18px 48px rgba(20, 49, 82, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.9);
  color: #14263b;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif;
  font-size: 13px;
  line-height: 1.5;
  text-align: left;
  pointer-events: auto;
  -webkit-app-region: no-drag;
}
.dsh-ds-whale-settings[hidden] { display: none !important; }
body[data-ds-dark-theme] .dsh-ds-whale-settings {
  color: #e8f0fb;
  border-color: rgba(150, 185, 230, 0.22);
  background: rgba(18, 29, 45, 0.95);
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.46), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}
.dsh-ds-ws-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.dsh-ds-ws-kicker { margin-bottom: 2px; color: #52708f; font-size: 10px; font-weight: 700; letter-spacing: 0.13em; }
body[data-ds-dark-theme] .dsh-ds-ws-kicker { color: #89a9cd; }
.dsh-ds-whale-settings h2 { margin: 0; color: inherit; font-size: 16px; font-weight: 680; line-height: 1.35; letter-spacing: 0.01em; }
.dsh-ds-ws-close {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto;
  width: 26px; height: 26px; padding: 0; border: 0; border-radius: 8px;
  background: rgba(26, 68, 108, 0.07); color: inherit; font: inherit; font-size: 19px; line-height: 1; cursor: pointer;
}
.dsh-ds-ws-close:hover { background: rgba(26, 68, 108, 0.15); }
body[data-ds-dark-theme] .dsh-ds-ws-close { background: rgba(255, 255, 255, 0.08); }
.dsh-ds-ws-intro { margin: 8px 0 13px; color: #536b83; font-size: 12px; line-height: 1.6; }
body[data-ds-dark-theme] .dsh-ds-ws-intro { color: #a9bbd0; }
.dsh-ds-ws-group {
  display: flex; flex-direction: column; gap: 2px; padding: 5px 10px; border-radius: 12px;
  border: 1px solid rgba(56, 105, 150, 0.13); background: rgba(255, 255, 255, 0.56);
}
body[data-ds-dark-theme] .dsh-ds-ws-group { border-color: rgba(160, 195, 235, 0.12); background: rgba(255, 255, 255, 0.045); }
.dsh-ds-ws-check { display: flex; align-items: flex-start; gap: 10px; padding: 8px 2px; cursor: pointer; }
.dsh-ds-ws-check input { flex: 0 0 auto; width: 16px; height: 16px; margin: 2px 0 0; accent-color: #24659c; cursor: pointer; }
.dsh-ds-ws-check span { display: flex; flex-direction: column; gap: 1px; }
.dsh-ds-ws-check b { color: inherit; font-size: 13px; font-weight: 620; }
.dsh-ds-ws-check small { color: #60778e; font-size: 11px; line-height: 1.45; }
body[data-ds-dark-theme] .dsh-ds-ws-check small { color: #9db1c9; }
.dsh-ds-ws-times { display: grid; gap: 7px; margin-top: 11px; }
.dsh-ds-ws-times label { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: #3d556d; font-size: 12px; }
body[data-ds-dark-theme] .dsh-ds-ws-times label { color: #b8c9dd; }
.dsh-ds-ws-unit { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.dsh-ds-ws-times input {
  box-sizing: border-box; width: 62px; height: 30px; padding: 3px 7px; border-radius: 8px;
  border: 1px solid rgba(43, 92, 138, 0.22); background: rgba(255, 255, 255, 0.8); color: inherit; font: inherit; text-align: right;
}
body[data-ds-dark-theme] .dsh-ds-ws-times input { border-color: rgba(160, 195, 235, 0.22); background: rgba(255, 255, 255, 0.07); }
.dsh-ds-whale-settings button:focus-visible,
.dsh-ds-whale-settings input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 2px; }
.dsh-ds-ws-status { margin: 11px 1px 12px; padding: 8px 10px; border-radius: 9px; background: rgba(32, 103, 156, 0.075); color: #395b79; font-size: 11px; line-height: 1.55; }
body[data-ds-dark-theme] .dsh-ds-ws-status { background: rgba(116, 174, 232, 0.1); color: #b8d0e9; }
.dsh-ds-ws-status[data-ws-tone="dirty"] { background: rgba(163, 105, 21, 0.11); color: #78500d; }
body[data-ds-dark-theme] .dsh-ds-ws-status[data-ws-tone="dirty"] { background: rgba(245, 183, 91, 0.14); color: #ffd796; }
.dsh-ds-ws-status[data-ws-tone="saved"] { background: rgba(21, 132, 91, 0.12); color: #105e45; }
body[data-ds-dark-theme] .dsh-ds-ws-status[data-ws-tone="saved"] { background: rgba(86, 211, 161, 0.14); color: #a5eed1; }
.dsh-ds-ws-status[data-ws-tone="error"] { background: rgba(181, 53, 53, 0.1); color: #8e2424; }
body[data-ds-dark-theme] .dsh-ds-ws-status[data-ws-tone="error"] { background: rgba(255, 125, 125, 0.13); color: #ffc0c0; }
.dsh-ds-ws-times input[aria-invalid="true"] { border-color: #b83b3b; box-shadow: 0 0 0 1px rgba(184, 59, 59, 0.28); }
.dsh-ds-ws-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.dsh-ds-ws-actions button { height: 32px; padding: 0 12px; border-radius: 9px; border: 1px solid rgba(37, 88, 134, 0.2); background: rgba(255, 255, 255, 0.58); color: inherit; font: inherit; font-size: 12px; font-weight: 580; cursor: pointer; }
.dsh-ds-ws-actions button:hover { background: rgba(255, 255, 255, 0.94); }
.dsh-ds-ws-actions .dsh-ds-ws-save { margin-left: auto; }
.dsh-ds-ws-actions .dsh-ds-ws-primary { border-color: transparent; background: #235d8e; color: #fff; }
.dsh-ds-ws-actions .dsh-ds-ws-primary:hover { background: #184b76; }
body[data-ds-dark-theme] .dsh-ds-ws-actions button { border-color: rgba(160, 195, 235, 0.2); background: rgba(255, 255, 255, 0.07); }
body[data-ds-dark-theme] .dsh-ds-ws-actions .dsh-ds-ws-primary { border-color: transparent; background: #6db4f0; color: #0c2236; }
body[data-ds-dark-theme] .dsh-ds-ws-actions .dsh-ds-ws-primary:hover { background: #8dc6f5; }
@media (max-width: 520px) {
  .dsh-ds-whale-settings { top: auto; bottom: 12px; right: 12px; width: calc(100vw - 24px); max-height: calc(100vh - 80px); }
}

`;
      document.head.appendChild(styleTag);
    }
/*!
 * dsh-deepseek-bg.js
 * DeepSeek 官网首页背景完整复刻（背景颜色 + 动画效果），作为 DSH Web GUI 的全屏固定背景。
 *
 * 移植自 www.deepseek.com 首页 hero（浅色：粒子极光 + 蓝色星座网格）与
 * www.deepseek.com/harness 落地页 hero（深色：3D 流体极光 + 白色星座网格）。
 * 两套 WebGL shader（flowmap / particle / fluid）、渲染循环、参数配置均从
 * DeepSeek 官方打包产物中原样提取。
 *
 * 行为与官方一致：
 *  - WebGL2 粒子/流体极光（30fps 节流、DPR 上限 1.5、IntersectionObserver 暂停）
 *  - 2D 星座网格（90px 间距、鼠标斥力弹簧物理、140px 交互半径）
 *  - 主题自适应：跟随 body[data-ds-dark-theme]（含 fallback 到 prefers-color-scheme）
 *  - 触屏设备跳过星座网格；prefers-reduced-motion 时渲染单帧静态
 *  - Windows 平台不做鼠标流体笔刷（与官方一致）
 */
function apply(ctx) {
  "use strict";
  /* 重载时先拆掉上一版留下的背景层，再完整重建 —— 否则 HMR 换了 bundle
     却因为旧实例还在而看不到任何改动。 */
  /* 旧实例的收尾不在这里做：模块体开头那处 guard 已经调用过上一个实例的
     __dshDsDispose（那时它还没被新实例覆盖），会停循环、释放 WebGL 上下文、
     摘掉旧 DOM。走到 apply() 时 window.__dshDsDispose 已经指向新实例，再调用
     一次等于当场把刚建好的背景拆掉 —— 之前就是踩了这个坑。 */
  window.__dshDeepSeekBg = true;

  if (typeof document === "undefined") return;

  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  /* 系统「减少动态效果」开关：浏览器会把它报成 true。本插件是纯装饰背景，
     真按它冻结的话鲸鱼只画一帧、也不挂 mousemove —— 用户反馈「看不到鲸鱼、没有交互」
     正是这个原因（Windows 上「动画效果」关闭即命中）。所以这里只把这项偏好用于
     降低最贵的流体极光开销，鲸鱼/星座的渲染循环与鼠标交互保持开启。 */
  var prefersReducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var reducedMotion = false;
  var coarse = window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var isWindows = (navigator.userAgentData && navigator.userAgentData.platform === "Windows") ||
    navigator.userAgent.indexOf("Windows") !== -1;

  /* ------------------------------------------------------------------ *
   * 主题检测
   * ------------------------------------------------------------------ */
  function detectDark() {
    var b = document.body;
    var d = document.documentElement;
    if (b && b.hasAttribute("data-ds-dark-theme")) return true;
    if (d && d.hasAttribute("data-ds-dark-theme")) return true;
    if (b && b.hasAttribute("data-ds-light-theme")) return false;
    if (d && d.hasAttribute("data-ds-light-theme")) return false;
    if (d && d.dataset) {
      if (d.dataset.theme === "dark") return true;
      if (d.dataset.theme === "light") return false;
    }
    return !!(darkQuery && darkQuery.matches);
  }

  /* ------------------------------------------------------------------ *
   * 官方参数配置
   *   浅色：www.deepseek.com 首页 hero（particle 渲染）
   *   深色：www.deepseek.com/harness hero（fluid 渲染）
   * ------------------------------------------------------------------ */
  var LIGHT_AURORA = {
    type: "particle",
    mouseRadius: 0.22, mouseStrength: 1.1, mouseSmoothing: 0.12, mouseVelocity: 0.15,
    decay: 0.96, distortBoost: 1.35, noiseBoost: 0, swirlBoost: 0.45,
    glowIntensity: 0, glowColors: ["#ffffff", "#ffffff", "#ffffff"],
    speed: 14, distortion: 20, swirl: 12, swirlIterations: 8,
    scale: 0.5, rotation: -5, proportion: 50, softness: 100, shapeScale: 10,
    offsetX: 0, offsetY: 65,
    colors: ["#8AA3D6", "#FFFFFF", "#FFFFFF"],
    lightX: 0.89, lightY: 0.46, lightCore: 0, lightHalo: 0, vignette: 0, lightFollow: 0,
    bloomThreshold: 0.61, bloomRange: 0.18, bloomStrength: 0, grain: 0
  };

  /* 官方深色 hero（www.deepseek.com/harness）参数，逐项取自缓存
     page-07f506a1408ad0e8.js 中的 k 配置（fluid 渲染） */
  var DARK_AURORA = {
    type: "fluid",
    mouseRadius: 0.09, mouseStrength: 1.8, mouseSmoothing: 0.1, mouseVelocity: 0.2,
    decay: 0.925, distortBoost: 2.2, noiseBoost: 0.3, swirlBoost: 0.8,
    glowIntensity: 0.13, glowColors: ["#fff7d1", "#538dca", "#2d448b"],
    speed: 28, distortion: 18, swirl: 20, swirlIterations: 12,
    scale: 1.77, rotation: 15, proportion: 60, softness: 80, shapeScale: 0,
    offsetX: -124, offsetY: -48,
    colors: ["#000000", "#1A3870", "#204a7e", "#eed8aa", "#000000"],
    lightX: 0.89, lightY: 0.46, lightCore: 0.14, lightHalo: 0.2, vignette: 0.38, lightFollow: 0.63,
    bloomThreshold: 0.61, bloomRange: 0.18, bloomStrength: 0.4, grain: 0.005
  };

  /* 作者原值 0.1 / 0.2 是给官网白底调的；本插件的浅色底是中蓝，
     同样不透明度在蓝底上几乎看不见，所以按亮度差补了一档。 */
  var LIGHT_CONSTELLATION = { lineColor: "rgba(60, 100, 160,", dotColor: "rgba(60, 100, 160,", lineOpacity: 0.16, dotOpacity: 0.3, round: true };
  var DARK_CONSTELLATION = { lineColor: "rgba(190, 214, 255,", dotColor: "rgba(214, 230, 255,", lineOpacity: 0.16, dotOpacity: 0.26, round: false };

  var state = { dark: detectDark() };

  /* 主题切换的那 500ms 里，让极光/星座/鲸鱼三条 requestAnimationFrame 循环
     先停一下：交叉淡入是 CSS 在做，WebGL 每帧都在抢主线程，切换就会顿。
     用「暂停到某个时间点」而不是 pause/resume 配对，是为了避免切太快时
     某个循环被 resume 漏掉而永久卡住 —— 时间一到自己就恢复。 */
  var dsAnimPauseUntil = 0;
  function dsAnimPaused(now) { return now < dsAnimPauseUntil; }

  /* ------------------------------------------------------------------ *
   * 弹窗门控
   *   背景动画只在官方弹窗 / 菜单 / 下拉打开时暂停 —— 弹窗是 fixed 浮层，
   *   背后的画布继续重绘会让浮层边缘「一闪一闪」。关掉弹窗立刻恢复。
   *   打字、流式输出不再冻结背景：之前输入后 1.2s 冻结三条循环，
   *   用户反馈「一打字背景整块卡住」，所以输入门控整体移除。
   *   ?skin=live 可关闭门控（排查用）。
   * ------------------------------------------------------------------ */
  var skinLive = false;
  try { skinLive = typeof location !== "undefined" && /[?&]skin=live\b/.test(location.search); } catch (skinLiveError) { /* ignore */ }
  var busyDialog = false;
  var dsDisposed = false;
  var skinCtl = null;
  var themeCleanup = [];
  var themeSwitchTimer = null;
  var flipRetryTimer = null;
  var pendingThemeTimeouts = [];
  function themeLater(fn, ms) {
    var id = setTimeout(function () {
      var at = pendingThemeTimeouts.indexOf(id);
      if (at !== -1) pendingThemeTimeouts.splice(at, 1);
      if (!dsDisposed) fn();
    }, ms);
    pendingThemeTimeouts.push(id);
    return id;
  }
  themeCleanup.push(function () {
    for (var ti = 0; ti < pendingThemeTimeouts.length; ti += 1) clearTimeout(pendingThemeTimeouts[ti]);
    pendingThemeTimeouts.length = 0;
  });
  function nowMs() { return (window.performance && window.performance.now) ? window.performance.now() : Date.now(); }

  /* 弹窗门控只看「此刻真正显示在视口里的浮层」。
     0.3.0-rc.4 实测：其他插件会把一个 role=dialog / aria-modal=true 的隐藏面板
     常驻在 DOM 里（display:flex 但 rect 为 0×0）。只做 querySelector 会把
     busyDialog 永久置真，极光与鲸鱼每帧都提前 return —— 表现为粒子交互失效。
     这里按布局矩形、视口相交以及自身/祖先的隐藏状态判断；隐藏节点不算打开。 */
  var ANIMATION_PANEL_SELECTOR = '[role="dialog"], [role="menu"], [role="listbox"], [aria-modal="true"]';
  var GATE_PROBE_INTERVAL = 250;
  var lastGateProbeAt = -Infinity;
  var gateDirty = true;
  var gateWakeTimer = null;
  var gateRecheckTimer = null;
  var gateAttrObserver = null;
  var gateAttributeFilter = ["style", "class", "hidden", "aria-hidden", "inert", "open"];

  /* 结构信号只把 gate 标脏，不读样式；真正的读取在调度器/定时器里合并执行。 */
  function markGateDirty() {
    if (dsDisposed) return;
    gateDirty = true;
    if (gateWakeTimer !== null) return;
    gateWakeTimer = setTimeout(function () {
      gateWakeTimer = null;
      if (dsDisposed) return;
      refreshBusyDialog(false);
    }, 0);
  }
  function gateIsPanelCandidate(node) {
    if (!node || node.nodeType !== 1) return false;
    try { if (node.matches && node.matches(ANIMATION_PANEL_SELECTOR)) return true; } catch (panelMatchError) { /* ignore */ }
    try {
      var count = node.childElementCount || 0;
      if (count > 0 && count <= 80 && node.querySelector && node.querySelector(ANIMATION_PANEL_SELECTOR)) return true;
    } catch (panelQueryError) { /* ignore */ }
    return false;
  }
  function gateWatchPanels(panels) {
    if (typeof window.MutationObserver !== "function") return;
    if (!gateAttrObserver) {
      gateAttrObserver = new MutationObserver(function () {
        if (!dsDisposed) markGateDirty();
      });
    }
    gateAttrObserver.disconnect();
    if (!panels || !panels.length) return;
    var seen = [];
    for (var pi = 0; pi < panels.length; pi += 1) {
      var node = panels[pi];
      while (node && node.nodeType === 1) {
        if (seen.indexOf(node) === -1) {
          seen.push(node);
          try { gateAttrObserver.observe(node, { attributes: true, attributeFilter: gateAttributeFilter }); } catch (observeError) { /* ignore */ }
        }
        node = node.parentElement;
      }
    }
  }
  function isVisibleAnimationPanel(el, viewport, styleCache) {
    if (!el || !el.isConnected || el.hidden) return false;
    var rect;
    try { rect = el.getBoundingClientRect(); } catch (rectError) { return false; }
    if (!rect || rect.width <= 0 || rect.height <= 0) return false;
    var vw = viewport && viewport.vw != null ? viewport.vw : (window.innerWidth || document.documentElement.clientWidth || 0);
    var vh = viewport && viewport.vh != null ? viewport.vh : (window.innerHeight || document.documentElement.clientHeight || 0);
    if (!vw || !vh || rect.right <= 0 || rect.bottom <= 0 || rect.left >= vw || rect.top >= vh) return false;
    var node = el;
    while (node && node.nodeType === 1) {
      if (node.hidden || node.hasAttribute("inert") || node.getAttribute("aria-hidden") === "true") return false;
      var cs;
      if (styleCache && styleCache.has(node)) cs = styleCache.get(node);
      else {
        try { cs = window.getComputedStyle(node); } catch (styleError) { cs = null; }
        if (styleCache) styleCache.set(node, cs);
      }
      if (!cs || cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse" ||
          cs.contentVisibility === "hidden" || parseFloat(cs.opacity) < 0.01) return false;
      node = node.parentElement;
    }
    return true;
  }
  function scheduleGateRecheck() {
    if (gateRecheckTimer !== null || dsDisposed) return;
    gateRecheckTimer = setTimeout(function () {
      gateRecheckTimer = null;
      if (dsDisposed) return;
      refreshBusyDialog(true);
    }, GATE_PROBE_INTERVAL);
  }
  function refreshBusyDialog(force) {
    if (dsDisposed) return false;
    var now = nowMs();
    if (!force) {
      if (!gateDirty && !busyDialog) return busyDialog;
      if (now - lastGateProbeAt < GATE_PROBE_INTERVAL) return busyDialog;
    }
    gateDirty = false;
    lastGateProbeAt = now;
    var next = false;
    var panels = [];
    try { panels = document.querySelectorAll(ANIMATION_PANEL_SELECTOR); } catch (panelError) { panels = []; }
    try {
      /* 一次探测内共享视口尺寸与祖先 getComputedStyle 结果：多个面板的公共祖先只算一次。 */
      var viewport = { vw: window.innerWidth || document.documentElement.clientWidth || 0,
        vh: window.innerHeight || document.documentElement.clientHeight || 0 };
      var styleCache = new Map();
      for (var pi = 0; pi < panels.length; pi += 1) {
        if (isVisibleAnimationPanel(panels[pi], viewport, styleCache)) { next = true; break; }
      }
    } catch (gateError) {
      /* 读不到布局时宁可继续动画，也不能把背景永久冻住。 */
      next = false;
    }
    gateWatchPanels(panels);
    var wasBusy = busyDialog;
    busyDialog = next;
    try { if (window.__dshSkinStats) window.__dshSkinStats.animPaused = !skinLive && busyDialog; } catch (statError) { /* ignore */ }
    if (busyDialog && !skinLive) scheduleGateRecheck();
    if (wasBusy && !busyDialog) {
      /* 关闭后尽快唤醒帧泵；用异步回调避免在帧泵 wake() 内重入。 */
      setTimeout(function () { if (!dsDisposed) animPumpWake(); }, 0);
    }
    return busyDialog;
  }

  /* 把三条循环整体按到「某个时间点之前」再自动恢复（续用上面那套到点恢复的
     写法，避免 pause/resume 配对漏掉一次就永久卡死）。
     用途：主题切换、模块/会话切换这类「界面正在整树重排」的窗口 —— 这时背景
     每帧还在做全屏绘制 + 合成，和页面重排抢同一份预算，切换手感就发涩。
     窗口期一过自动续播，用户看到的是「切过去之后背景继续动」。 */
  function pauseAnimations(ms) {
    var until = nowMs() + ms;
    if (until > dsAnimPauseUntil) dsAnimPauseUntil = until;
  }
  /* v1.4.0：交互期短暂让路 —— 点击/切会话/拖滚动时背景全屏 WebGL 与 2D 星座
     暂停约 300ms（到点自动恢复，效果不变），不和宿主的重排/重绘抢帧。
     刻意不监听 keydown：之前「一打字背景冻住」的反馈说明打字门控体感更差；
     主题按钮点击时 requestThemeFlip/applyThemeClass 会把暂停延长到 700ms。 */
  var interactionPauseInstalled = false;
  function installInteractionPause() {
    if (interactionPauseInstalled) return;
    interactionPauseInstalled = true;
    var onPointer = function () { pauseAnimations(320); };
    var onWheel = function () { pauseAnimations(240); };
    try {
      window.addEventListener("pointerdown", onPointer, { passive: true, capture: true });
      window.addEventListener("touchstart", onPointer, { passive: true, capture: true });
      window.addEventListener("wheel", onWheel, { passive: true, capture: true });
    } catch (interactionError) { /* ignore */ }
    themeCleanup.push(function () {
      try { window.removeEventListener("pointerdown", onPointer, true); } catch (e1) { /* ignore */ }
      try { window.removeEventListener("touchstart", onPointer, true); } catch (e2) { /* ignore */ }
      try { window.removeEventListener("wheel", onWheel, true); } catch (e3) { /* ignore */ }
    });
  }
  function isBusy() {
    if (skinLive) return false;
    /* 只在结构/属性信号标脏或仍处于忙碌态时探测；空闲时不反复扫面板。 */
    return refreshBusyDialog(false);
  }

  /* ------------------------------------------------------------------ *
   * 共享动画帧泵
   *   常驻的极光 / 鲸鱼不再各自按显示刷新率跑 rAF，而是由同一个泵在
   *   最早到期任务的 due 时刻用 setTimeout 唤醒一次 rAF，按 30Hz 栅格
   *   依次绘制。暂停/弹窗/隐藏时不排任何 rAF；恢复时重置时间栅格并
   *   立即画一帧（与旧实现暂停结束后的第一帧一致）。
   * ------------------------------------------------------------------ */
  var animPump = null;
  function animPumpWake() { if (animPump) animPump.wake(); }
  function ensureAnimPump() {
    if (animPump) return animPump;
    var tasks = [];
    var timer = null;
    var rafId = 0;
    var stopped = false;
    var resync = true;

    function clearPending() {
      if (timer !== null) { clearTimeout(timer); timer = null; }
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }
    function nextDue() {
      var min = Infinity;
      for (var i = 0; i < tasks.length; i += 1) {
        if (tasks[i].active && tasks[i].nextDue < min) min = tasks[i].nextDue;
      }
      return min;
    }
    function retryWait() {
      var now = nowMs();
      if (dsAnimPaused(now)) return Math.max(0, Math.min(GATE_PROBE_INTERVAL, dsAnimPauseUntil - now));
      if (!skinLive && busyDialog) return Math.max(16, GATE_PROBE_INTERVAL - (now - lastGateProbeAt));
      return 32;
    }
    function scheduleRetry() {
      clearPending();
      var wait = retryWait();
      timer = setTimeout(function () {
        timer = null;
        if (stopped || dsDisposed || document.hidden) return;
        wake();
      }, wait);
    }
    function wake() {
      if (stopped || dsDisposed || document.hidden) return;
      clearPending();
      if (!tasks.length) return;
      var now = nowMs();
      if (!skinLive && isBusy()) { resync = true; scheduleRetry(); return; }
      if (dsAnimPaused(now)) { resync = true; scheduleRetry(); return; }
      if (resync) {
        resync = false;
        for (var i = 0; i < tasks.length; i += 1) {
          var rt = tasks[i];
          if (!rt.active) continue;
          rt.grid = now;
          rt.nextDue = now;
          if (rt.onResume) { try { rt.onResume(now); } catch (resumeError) { /* ignore */ } }
        }
      }
      var due = nextDue();
      if (due === Infinity) return;
      var wait = due - now;
      if (wait < 0) wait = 0;
      timer = setTimeout(function () {
        timer = null;
        if (stopped || dsDisposed || document.hidden) return;
        var tnow = nowMs();
        if (!skinLive && isBusy()) { resync = true; scheduleRetry(); return; }
        if (dsAnimPaused(tnow)) { resync = true; scheduleRetry(); return; }
        rafId = requestAnimationFrame(onFrame);
      }, wait);
    }
    function onFrame(now) {
      rafId = 0;
      if (stopped || dsDisposed || document.hidden) return;
      var t = typeof now === "number" ? now : nowMs();
      if (!skinLive && isBusy()) { resync = true; scheduleRetry(); return; }
      if (dsAnimPaused(t)) { resync = true; scheduleRetry(); return; }
      var dueTasks = [];
      for (var i = 0; i < tasks.length; i += 1) {
        if (tasks[i].active && tasks[i].nextDue <= t + 0.5) dueTasks.push(tasks[i]);
      }
      /* 定时器可能落在 vsync 时间戳之前一点：这一帧没有到期任务时直接等下一帧，
         不经过 setTimeout，也不计入调度 tick。 */
      if (!dueTasks.length) { rafId = requestAnimationFrame(onFrame); return; }
      var st = window.__dshSkinStats;
      if (st) st.animTicks = (st.animTicks || 0) + 1;
      for (var j = 0; j < dueTasks.length; j += 1) {
        var task = dueTasks[j];
        if (!task.active) continue;
        var drawn = false;
        try { drawn = task.draw(t) !== false; } catch (drawError) { drawn = false; }
        if (drawn) {
          /* 对齐到全局时间栅格（interval 的整数倍），而不是「各自上次绘制+interval」。
             极光与鲸鱼注册时刻不同，按各自相位排程会在每个 33ms 内触发两次 rAF
             （一次极光、一次鲸鱼）；对齐同一栅格后两条任务在同一次 rAF 内一起绘制。 */
          task.grid = Math.floor((t + 0.5) / task.interval) * task.interval;
          task.nextDue = task.grid + task.interval;
          if (st) st.animRenders = (st.animRenders || 0) + 1;
        } else {
          /* 本帧没画（隐藏/暂停）也要留在同一全局栅格上，避免醒来时与其它任务错相。 */
          task.grid = Math.floor((t + 0.5) / task.interval) * task.interval;
          task.nextDue = task.grid + task.interval;
        }
      }
      wake();
    }
    function onPumpVisibility() {
      if (stopped || dsDisposed) return;
      if (document.hidden) { clearPending(); }
      else { resync = true; wake(); }
    }
    document.addEventListener("visibilitychange", onPumpVisibility);
    function add(opts) {
      if (stopped) return null;
      var now = nowMs();
      var interval = opts.interval > 0 ? opts.interval : 1000 / 30;
      var task = { id: opts.id, interval: interval, draw: opts.draw, onResume: opts.onResume || null,
        active: true, grid: 0, nextDue: 0 };
      tasks.push(task);
      /* 新任务首帧立即绘制（与旧实现首帧一致），随后对齐到全局时间栅格。 */
      resync = false;
      wake();
      return task;
    }
    function remove(task) {
      if (!task) return;
      task.active = false;
      var idx = tasks.indexOf(task);
      if (idx !== -1) tasks.splice(idx, 1);
      if (!tasks.length) clearPending();
      else wake();
    }
    function destroy() {
      if (stopped) return;
      stopped = true;
      tasks.length = 0;
      clearPending();
      document.removeEventListener("visibilitychange", onPumpVisibility);
    }
    animPump = { add: add, remove: remove, wake: wake, destroy: destroy, count: function () { return tasks.length; } };
    if (themeCleanup) themeCleanup.push(destroy);
    return animPump;
  }
  function animPumpAdd(opts) { return ensureAnimPump().add(opts); }
  function animPumpRemove(task) { if (animPump && task) animPump.remove(task); }

  function currentAuroraConfig() { return state.dark ? DARK_AURORA : LIGHT_AURORA; }
  function currentConstellation() { return state.dark ? DARK_CONSTELLATION : LIGHT_CONSTELLATION; }

  /* ------------------------------------------------------------------ *
   * DOM 骨架
   * ------------------------------------------------------------------ */
  /* 上一份实例如果还活着（插件被重新 activate、HMR、重复 apply），先彻底收掉。
     不收的话每次激活都多一个活着的 WebGL context，Chromium 允许的上下文数量
     有限，十几次之后就会抛 "Too many active WebGL contexts. Oldest context
     will be lost."，把最老的上下文（往往就是极光）丢掉 —— 表现是极光突然
     不亮、动画发卡。 */
  if (typeof window.__dshDsDispose === "function") {
    try { window.__dshDsDispose(); } catch (disposeError) { /* 旧实例清理失败不影响新实例 */ }
    window.__dshDsDispose = null;
  }
  var container = document.createElement("div");
  container.id = "dsh-ds-bg";
  container.dataset.version = "48"; // 部署版本标记：页面控制台可查 document.getElementById('dsh-ds-bg')?.dataset.version
  // 关键样式内联兜底：即使外部 CSS 未加载，背景层也保持 fixed + 底层
  container.style.cssText = "position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;" +
    "background:transparent;" +
    "animation:dsh-ds-enter 1.8s ease-out backwards;will-change:opacity,filter;";
  var MASK = "linear-gradient(#000000fc 0%,#000000e8 8.98%,transparent 100%)";
  /* 底色拆成「浅色层 + 深色层」两张叠在一起的纯色/渐变层：切主题时只切换两层
     的 opacity（CSS transition），背景就是淡入淡出而不是硬切。
     以前是直接改 container.style.background —— 渐变缩写在 CSS 里不可动画，
     所以每次切换都是「啪」地一下跳过去。 */
  var lightLayer = document.createElement("div");
  lightLayer.id = "dsh-ds-bg-light";
  lightLayer.className = "dsh-ds-bg-layer";
  /* 注意：这里绝对不能写 inline opacity —— inline 样式优先级高于样式表，
       .dsh-ds-dark 的 opacity:0 永远盖不过它，深色下浅色渐变会一直糊在上面。 */
  lightLayer.style.cssText = "position:absolute;inset:0;background:linear-gradient(180deg,#9cc1e7 0%,rgba(250,250,250,0) 100%),#f9f8f8;";
  var darkLayer = document.createElement("div");
  darkLayer.id = "dsh-ds-bg-dark";
  darkLayer.className = "dsh-ds-bg-layer";
  /* 深色底 = origin 原版 #0a0a0a，顶部加一层几乎看不出来的深蓝辉光（最亮处
     也只有 #0d1622），既保留「深蓝」的冷调，又不会像之前那版藏蓝渐变那样发亮。 */
  darkLayer.style.cssText = "position:absolute;inset:0;" +
      "background:radial-gradient(165% 115% at 50% -8%, #14385c 0%, #102a45 22%, #0b1a2b 45%, #080f18 70%, #06080c 100%);";
  container.appendChild(lightLayer);
  container.appendChild(darkLayer);
  var auroraCanvas = document.createElement("canvas");
  auroraCanvas.id = "dsh-ds-aurora";
  auroraCanvas.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;display:block;" +
    "mask:" + MASK + ";-webkit-mask:" + MASK + ";";
  var constellationCanvas = document.createElement("canvas");
  constellationCanvas.id = "dsh-ds-constellation";
  constellationCanvas.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;display:block;background:transparent;" +
    "mask:" + MASK + ";-webkit-mask:" + MASK + ";";
  container.appendChild(auroraCanvas);
  // 官方 hero 鲸鱼层（仅暗色主题显示）：粒子化鲸鱼，光线跟随鼠标互动
  // （官网用 R3F DigitileR3F 懒加载实现，未被缓存抓取；此处用官方鲸鱼路径
  //   重建粒子引擎，交互原理一致：lightParams 的 followX/range/shadeMin/shadeMax）
  var whaleLayer = document.createElement("div");
  whaleLayer.className = "dsh-ds-whale";
  whaleLayer.setAttribute("aria-hidden", "true");
  whaleLayer.style.cssText = "position:absolute;inset:0;display:none;align-items:center;justify-content:center;" +
    "pointer-events:none;mix-blend-mode:screen;z-index:2;";
  var whaleCanvas = document.createElement("canvas");
  whaleCanvas.className = "dsh-ds-whale-canvas";
  whaleCanvas.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;display:block;";
  whaleLayer.appendChild(whaleCanvas);
  container.appendChild(whaleLayer);
  container.appendChild(constellationCanvas);

  /* 把这一份实例的收尾逻辑暴露出去：停掉三条动画循环 + 释放两个 WebGL 上下文
     + 摘掉 DOM。下一次 activate 进来会先调用它。 */
  var instanceDisposed = false;
  var disposeInstance = function () {
    if (instanceDisposed) return;
    instanceDisposed = true;
    dsDisposed = true;
    dsAnimPauseUntil = Infinity;
    if (themeSwitchTimer !== null) { clearTimeout(themeSwitchTimer); themeSwitchTimer = null; }
    if (flipRetryTimer !== null) { clearTimeout(flipRetryTimer); flipRetryTimer = null; }
    if (skinCtl && typeof skinCtl.dispose === "function") {
      try { skinCtl.dispose(); } catch (skinCtlError) { /* ignore */ }
      skinCtl = null;
    }
    for (var ci = 0; ci < themeCleanup.length; ci += 1) {
      try { themeCleanup[ci](); } catch (cleanupError) { /* ignore */ }
    }
    themeCleanup.length = 0;
    window.__dshDsPunchOnce = null;
    window.__dshDsRefreshShell = null;
    window.__dshDsRefreshTheme = null;
    window.__dshSkinStats = null;
    if (window.__dshDsToggleContext === ctx) window.__dshDsToggleContext = null;
    if (window.__dshDsLegacySweepTimer) {
      clearInterval(window.__dshDsLegacySweepTimer);
      window.__dshDsLegacySweepTimer = null;
    }
    if (window.__dshDsThemeAnimTimer) {
      clearTimeout(window.__dshDsThemeAnimTimer);
      window.__dshDsThemeAnimTimer = null;
    }
    try {
      document.documentElement.style.removeProperty("background");
      document.documentElement.removeAttribute("data-dsh-ds-native-leap");
      if (document.body) document.body.style.removeProperty("background");
      if (document.body) document.body.classList.remove("dsh-ds-theme-anim");
    } catch (pageStyleError) { /* ignore */ }
    try {
      [auroraCanvas, whaleCanvas].forEach(function (c) {
        var g = c && c.__dsGL;
        if (g && typeof g.getExtension === "function") {
          var lc = g.getExtension("WEBGL_lose_context");
          if (lc && typeof lc.loseContext === "function") lc.loseContext();
        }
      });
    } catch (glError) { /* 上下文已经丢了就跳过 */ }
    if (container.parentNode) container.parentNode.removeChild(container);
    if (window.__dshDsDispose === disposeInstance) window.__dshDsDispose = null;
    try {
      var instances = window.__dshDsSkinInstances;
      var own = instances ? instances.indexOf(disposeInstance) : -1;
      if (own !== -1) instances.splice(own, 1);
    } catch (registryError) { /* ignore */ }
  };
  window.__dshDsDispose = disposeInstance;

  /* 登记到实例表：下次 bundle 重新执行时逐个拆掉，避免旧实例泄漏。 */
  (window.__dshDsSkinInstances = window.__dshDsSkinInstances || []).push(disposeInstance);
  /* Cordis 在 fiber 卸载时执行 effect 返回的清理函数。只清理本实例，
     不能调用 window.__dshDsDispose（它可能已经指向新实例）。 */
  if (ctx && typeof ctx.effect === "function") {
    try {
      ctx.effect(function () {
        return function () { try { disposeInstance(); } catch (disposeError) { /* ignore */ } };
      }, "dsh-official-skin:web-client");
    } catch (effectError) {
      if (window.console && console.warn) console.warn("[dsh-official-skin] lifecycle effect unavailable:", effectError);
    }
  }

  /* 诊断信息（?dshtest=1 时输出到页面面板） */
  var diag = { theme: "?", bodyBg: "?", htmlBg: "?", containerPos: "?", containerZ: "?", containerBg: "?", frameFound: false, frameBg: "?", auroraGL: false, auroraProgs: "", constellation: false, canvasW: 0, canvasH: 0 };



  var lastAppliedDark = null;
  function applyThemeClass() {
    var themeChanged = lastAppliedDark !== null && lastAppliedDark !== state.dark;
    lastAppliedDark = state.dark;
    container.classList.toggle("dsh-ds-dark", state.dark);
    /* 切换的那 420ms 内给壳层容器挂上颜色过渡，和背景的淡入淡出同步；
       平时不挂，避免把 hover 反馈也拖慢。v1.4.0：暂停 700ms 覆盖宿主重渲染
       + 420ms 过渡的完整窗口（1.3.10 只按 360ms，过渡还没结束动画就回来了），
       同时暂停期间极光/鲸鱼/星座都不再排 rAF。 */
    if (themeChanged && document.body) {
      pauseAnimations(700);
      document.body.classList.add("dsh-ds-theme-anim");
      if (themeSwitchTimer !== null) clearTimeout(themeSwitchTimer);
      themeSwitchTimer = setTimeout(function () {
        themeSwitchTimer = null;
        document.body.classList.remove("dsh-ds-theme-anim");
      }, 420);
    }
    /* 底色不再写在这里：浅色渐变/深色纯色各是一层（lightLayer / darkLayer），
       由 .dsh-ds-dark 类切换 opacity，CSS transition 负责淡入淡出。 */
    container.style.setProperty("background", "transparent", "important");
    whaleLayer.style.display = "flex";
    /* 浅色下鲸鱼淡一点（官方 hero 里它是一层很轻的粒子），深色保持 1 */
    whaleLayer.style.opacity = state.dark ? "1" : "0.72";
    /* 混合模式必须写成内联：上面 DOM 骨架的 cssText 里写死了 mix-blend-mode:screen，
       内联优先级高于样式表，CSS 里的 normal 根本盖不住。深色用 screen（加亮发光），
       浅色必须 normal —— 白色粒子 + screen 会把整屏漂成纯白（实测 mean 241、#ffffff 占 74%）。 */
    whaleLayer.style.mixBlendMode = state.dark ? "screen" : "normal";
    /* 浅色专属的「鲸跃云澜」点击触发：切到深色时立刻取消并卸载画布，深色下不保留任何鲸跃云澜状态。 */
    if (leapWhale) {
      if (state.dark) leapWhale.cancel();
      else leapWhale.resumeAuto();
    }
    // 两种主题都要让背景透出（整屏背景），body 一律透明
    if (document.body) document.body.style.setProperty("background", "transparent", "important");
    /* v1.4.0：玻璃/卡片颜色已经由 body 上的 CSS 变量承担，切主题不需要深度扫描
       + punchThrough 全量遍历。这里只排一次轻量浅扫描（apply(false)：无
       punchThrough、无 GLASS_SEL querySelectorAll），保证壳层内联值就绪。 */
    if (typeof window.__dshDsRefreshTheme === "function") {
      try { window.__dshDsRefreshTheme(); } catch (refreshError) { /* ignore */ }
    } else if (typeof window.__dshDsRefreshShell === "function") {
      try { window.__dshDsRefreshShell(); } catch (refreshError2) { /* ignore */ }
    }
  }
  applyThemeClass();

  function boot() {
    if (!document.body) { document.addEventListener("DOMContentLoaded", boot); return; }
    // body 背景透明化由 applyThemeClass 按主题管理（浅色主题保持官方原版）
    applyThemeClass();
    document.body.appendChild(container);
    /* 入场动画（1.8s，含 filter: blur）结束后必须撤掉 will-change：
       否则浏览器会为了这个 filter 永久保留一张全屏渲染表面，静止时也在
       多付一次全屏滤镜合成。reduced-motion 下没有动画、animationend 不触发，
       用定时器兜底。 */
    var enterCleaned = false;
    function endEnterAnimation() {
      if (enterCleaned) return;
      enterCleaned = true;
      container.style.willChange = "auto";
      container.removeEventListener("animationend", onEnterAnimationEnd);
    }
    function onEnterAnimationEnd(e) {
      if (e && e.animationName && e.animationName !== "dsh-ds-enter") return;
      endEnterAnimation();
    }
    container.addEventListener("animationend", onEnterAnimationEnd);
    themeLater(endEnterAnimation, 2400);
    startAurora();
    if (typeof location === "undefined" || location.search.indexOf("nowhale") === -1) startWhale();
    if (!coarse || reducedMotion) startConstellation();
    /* 浅色专属的「鲸跃云澜」只登记一个轻量监听器；画布、图样和帧循环都在真正点击后才创建。 */
    if (typeof location === "undefined" || (location.search.indexOf("nowhale") === -1 && location.search.indexOf("noleap") === -1)) {
      try {
        leapWhale = startLeapWhale(ctx);
        try { installLeapSettingsPanel(); } catch (panelError) {
          if (window.console && console.warn) console.warn("[dsh-official-skin] whale settings panel unavailable:", panelError);
        }
        /* 浅色专属融合规则只在本插件的「鲸跃云澜」模块启用时生效；disposeInstance 会摘掉标记。 */
        document.documentElement.setAttribute("data-dsh-ds-native-leap", "on");
      } catch (leapError) {
        leapWhale = null;
        document.documentElement.removeAttribute("data-dsh-ds-native-leap");
        if (window.console && console.warn) console.warn("[dsh-official-skin] light-theme Whale over Cloud Waves unavailable:", leapError);
      }
    }
    observeTheme();
    installInteractionPause();
    skinCtl = makeShellTransparent();
    if (typeof location !== "undefined" && (location.search.indexOf("dshtest") !== -1)) startDiagPanel();
    // 调试钩子：?opencv=1 时展开侧边栏并打开第一个会话（检查真实消息 DOM 的代码块类名）
    if (typeof location !== "undefined" && location.search.indexOf("opencv") !== -1) {
      themeLater(function () {
        var toggle = document.querySelector("[aria-label*=\"sidebar\"], [aria-label*=\"侧边栏\"]");
        if (toggle) toggle.click();
        themeLater(function () {
          var first = document.querySelector('.GAkraW_listArea [role="button"], .GAkraW_listArea button, [data-slot="sidebar.workspaces"] [role="button"]');
          if (first) first.click();
          themeLater(function () {
            var codes = document.querySelectorAll("pre, [class$=\"_block\"], [class*=\"_banner\"], [class*=\"_body\"], code");
            var dump = document.createElement("div");
            dump.id = "dsh-dbg-codes";
            dump.style.display = "none";
            var cls = [];
            for (var i = 0; i < codes.length; i++) {
              var c = codes[i].className;
              if (typeof c === "string" && c) cls.push(c.split(" ")[0]);
            }
            dump.setAttribute("data-classes", cls.join(","));
            document.body.appendChild(dump);
          }, 3000);
        }, 2500);
      }, 3500);
    }
    // 调试钩子：?opendbg=1 时自动打开设置页（用于无头浏览器检查设置页布局）
    if (typeof location !== "undefined" && location.search.indexOf("opendbg") !== -1) {
      themeLater(function () {
        var triggers = document.querySelectorAll('button, [role="button"]');
        for (var i = 0; i < triggers.length; i++) {
          var t = triggers[i];
          var label = (t.getAttribute("aria-label") || t.textContent || "").toLowerCase();
          if (label.indexOf("settings") !== -1 || label.indexOf("设置") !== -1) { t.click(); break; }
        }
        themeLater(function () {
          var panel = document.querySelector(".VOzbGW_panel");
          var dump = document.createElement("div");
          dump.id = "dsh-dbg-settings";
          dump.style.display = "none";
          dump.setAttribute("data-opened", panel ? "yes" : "no");
          if (panel) dump.setAttribute("data-html", panel.outerHTML.slice(0, 20000));
          document.body.appendChild(dump);
        }, 2500);
      }, 4000);
    }
  }

  /* ------------------------------------------------------------------ *
   * 诊断面板（?dshtest=1）：把计算样式与引擎状态渲染到页面
   * ------------------------------------------------------------------ */
  function startDiagPanel() {
    function collect() {
      var cs = function (el) { try { return window.getComputedStyle(el); } catch (e) { return null; } };
      var bcs = cs(document.body);
      var hcs = cs(document.documentElement);
      var ccs = cs(container);
      var frame = document.querySelector('[data-slot="root"] .mP3x-q_frame') ||
        document.querySelector('[data-slot="root"] > div');
      var fcs = frame ? cs(frame) : null;
      diag.theme = state.dark ? "dark" : "light";
      diag.bodyBg = bcs ? bcs.backgroundColor : "?";
      diag.htmlBg = hcs ? hcs.backgroundColor : "?";
      diag.containerPos = ccs ? ccs.position : "?";
      diag.containerZ = ccs ? ccs.zIndex : "?";
      diag.containerBg = ccs ? (ccs.backgroundImage + " / " + ccs.backgroundColor) : "?";
      diag.frameFound = !!frame;
      diag.frameBg = fcs ? fcs.backgroundColor : "?";
      diag.canvasW = auroraCanvas.width;
      diag.canvasH = auroraCanvas.height;
    }
    collect();
    var panel = document.createElement("pre");
    panel.id = "dsh-ds-diag";
    panel.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483000;background:#fff;color:#000;" +
      "font:11px/1.5 monospace;padding:10px 12px;border:2px solid #f00;max-width:520px;white-space:pre-wrap;";
    document.body.appendChild(panel);
    function render() {
      collect();
      panel.textContent = [
        "dsh-deepseek-bg v3 diagnostics",
        "theme: " + diag.theme,
        "body bg: " + diag.bodyBg,
        "html bg: " + diag.htmlBg,
        "container: pos=" + diag.containerPos + " z=" + diag.containerZ + " bg=" + diag.containerBg,
        "frame found: " + diag.frameFound + " bg=" + diag.frameBg,
        "aurora: gl=" + diag.auroraGL + " progs=[" + diag.auroraProgs + "]",
        "constellation: " + diag.constellation,
        "canvas: " + diag.canvasW + "x" + diag.canvasH
      ].join("\n");
    }
    render();
    var renderTimer = setInterval(render, 1000);
    themeCleanup.push(function () { clearInterval(renderTimer); });
  }

  /* ------------------------------------------------------------------ *
   * 外壳透明化（内联样式，最强优先级；轮询等待应用外壳挂载）
   * ------------------------------------------------------------------ */
  function makeShellTransparent() {
    // 深色主题要设置/撤销的内联样式属性集合
    var GLASS_PROPS = ["background", "background-color", "backdrop-filter", "-webkit-backdrop-filter",
      "box-shadow", "border-right-color", "border-color"];
    function clearInline(el) {
      if (!el || !el.style) return;
      for (var i = 0; i < GLASS_PROPS.length; i++) el.style.removeProperty(GLASS_PROPS[i]);
    }
    /* 兜底穿透：不依赖任何 CSS Modules 哈希类名。
       扫描 body 下所有元素，凡是「不透明 + 覆盖面积 >= 视口 25%」的整块表面，
       一律打 inline `background: transparent !important`。
       这样即使官方类名换了哈希、或插槽 anchor 是 display:contents 导致祖先选择器失效，
       背景层依然能透出来。 */
    var OWN_SELECTOR = "#dsh-ds-bg, #dsh-ds-diag";
    /* 设置页 / 弹窗 / 下拉菜单 / 选择器：这些面板要保留官方不透明外观，
       穿透器与玻璃化都必须跳过（面板同样占大面积，会被误伤成透明）。 */
    var PANEL_SELECTOR = '[role="dialog"], [role="menu"], [role="listbox"], [aria-modal="true"]';
    function inPanel(el) {
      try { return !!(el.closest && el.closest(PANEL_SELECTOR)); } catch (panelError) { return false; }
    }
    function alphaOf(bg) {
      if (!bg || bg === "transparent") return 0;
      var m = /rgba?\(([^)]+)\)/.exec(bg);
      if (!m) return 1;
      var parts = m[1].split(/[,\s\/]+/).filter(function (s) { return s.length > 0; });
      if (parts.length > 3) {
        var a = parseFloat(parts[3]);
        return isNaN(a) ? 1 : a;
      }
      return 1;
    }
    /* 只处理布局主脊（插槽 anchor 的祖先链 + 它们的直接子元素）。
       不要按「面积占比」盲扫整棵树 —— 设置页 / 弹窗 / 菜单也是大块不透明表面，
       会被误伤成透明（用户反馈「打开其他面板背景也变透明」）。 */
    function punchSpine() {
      var out = [];
      function add(node) { if (node && node !== document.body && out.indexOf(node) === -1) out.push(node); }
      var anchors;
      try { anchors = document.querySelectorAll("[data-slot]"); } catch (anchorError) { return out; }
      for (var i = 0; i < anchors.length; i += 1) {
        var node = anchors[i].parentElement;
        while (node && node !== document.body) { add(node); node = node.parentElement; }
        var kids = anchors[i].children;
        for (var k = 0; k < kids.length; k += 1) add(kids[k]);
      }
      return out;
    }

    /* 深穿透：会话列 / 详情列等表面往往藏在插槽 anchor 的更深层，
       只处理「祖先链 + 直接子元素」打不到它们（浅色下表现为整片纯白挡住背景）。
       这里在插槽子树里再往下找「不透明 + 面积 >= 视口 25%」的整块表面，
       面板（dialog/menu/listbox/aria-modal）依旧豁免。

       分片执行：会话 / 工作区切换会瞬间挂上几千个节点，一次性
       getComputedStyle + getBoundingClientRect 会把主线程按住几十毫秒
       （用户感知就是「切换时卡一下」）。现在每次只跑约 4ms，
       没跑完的排到下一帧继续，UI 照常渲染。 */
    var PUNCH_TAGS = { DIV: 1, SECTION: 1, MAIN: 1, ASIDE: 1, ARTICLE: 1, HEADER: 1, FOOTER: 1, NAV: 1, UL: 1, OL: 1, TABLE: 1, FORM: 1, DIALOG: 1 };
    var PUNCH_TAG_SEL = "div,section,main,aside,article,header,footer,nav,ul,ol,table,form,dialog";
    var punchJob = null;
    var punchRaf = 0;
    var punchQueued = false;

    /* 读相只做判定，把命中的元素收进 job.writes；同一 slice 的读全部结束后
       再统一写入。下一个 slice 在下一帧开始，浏览器自行重算，不主动强制布局。 */
    function flushPunchWrites(writes) {
      for (var wi = 0; wi < writes.length; wi += 1) {
        var item = writes[wi];
        try {
          item.el.style.setProperty(item.prop, "transparent", "important");
          item.el.setAttribute("data-dsh-punch", "");
        } catch (writeError) { /* ignore */ }
      }
      writes.length = 0;
    }

    function punchSlice(deadline) {
      var job = punchJob;
      if (!job) return true;
      if (job.disabled) return true;
      var minArea = job.minArea;
      var spineArea = job.spineArea;
      var writes = job.writes;
      /* 阶段 0：主脊（插槽 anchor 的祖先链 + 直接子元素）。
         旧版在 punchThrough 里同步扫完，deep 扫描每次都要几百次
          getComputedStyle + getBoundingClientRect；切换视图时正好赶上
          deep，于是「切一下卡一下」。现在同样按 4ms 分片。 */
      for (;;) {
        if (deadline && nowMs() > deadline) {
          flushPunchWrites(writes);
          return false;
        }
        if (job.si < job.spine.length) {
          var se = job.spine[job.si];
          job.si += 1;
          if (!se || !se.style) continue;
          if (se.closest && se.closest(OWN_SELECTOR)) continue;
          if (inPanel(se)) continue;
          var scs;
          try { scs = window.getComputedStyle(se); } catch (spineStyleError) { continue; }
          if (!scs) continue;
          var sOpaque = alphaOf(scs.backgroundColor) > 0.02;
          var sPainted = scs.backgroundImage && scs.backgroundImage !== "none";
          if (!sOpaque && !sPainted) continue;
          var srect;
          try { srect = se.getBoundingClientRect(); } catch (spineRectError) { continue; }
          if (srect.width * srect.height < spineArea) continue;
          writes.push({ el: se, prop: "background" });
          continue;
        }
        if (job.ai < job.anchors.length) {
          if (!job.nodes) {
            var anchor = job.anchors[job.ai];
            /* 面板（设置/弹窗/菜单）保留官方不透明外观：整个 anchor 子树跳过，
               不再逐节点调用 closest(PANEL_SELECTOR)。 */
            if (anchor && ((anchor.closest && anchor.closest(PANEL_SELECTOR)) ||
                (anchor.closest && anchor.closest(OWN_SELECTOR)))) {
              job.ai += 1;
              continue;
            }
            try { job.nodes = anchor ? anchor.querySelectorAll(PUNCH_TAG_SEL) : null; } catch (childError) { job.nodes = null; }
            job.ni = 0;
            if (!job.nodes || !job.nodes.length) { job.ai += 1; job.nodes = null; continue; }
          }
          if (job.ni < job.nodes.length) {
            var el = job.nodes[job.ni];
            job.ni += 1;
            if (!PUNCH_TAGS[el.tagName]) continue;
            /* 打过透（内联 !important 已写）的节点后续扫描直接跳过 */
            if (el.hasAttribute && el.hasAttribute("data-dsh-punch")) continue;
            if (el.closest && el.closest(OWN_SELECTOR)) continue;
            if (inPanel(el)) continue;
            var cs;
            try { cs = window.getComputedStyle(el); } catch (styleError) { continue; }
            if (!cs || alphaOf(cs.backgroundColor) <= 0.9) continue;
            if (cs.position === "fixed") continue;
            if (cs.position === "absolute" && (parseInt(cs.zIndex, 10) || 0) >= 20) continue;
            var rect;
            try { rect = el.getBoundingClientRect(); } catch (rectError) { continue; }
            if (rect.width * rect.height < minArea) continue;
            writes.push({ el: el, prop: "background-color" });
            continue;
          }
          job.ai += 1;
          job.nodes = null;
          continue;
        }
        flushPunchWrites(writes);
        return true;
      }
    }

    /* v1.4.0：新深度请求直接取消旧任务并从头开始。旧实现只标记 punchQueued，
       等旧任务（往往在扫已经卸载的旧视图）跑完再完整重扫一遍，视图切换时
       形成连续的主线程占用。 */
    function startPunchJob() {
      if (dsDisposed) return;
      if (punchRaf) { cancelAnimationFrame(punchRaf); punchRaf = 0; }
      punchJob = null;
      punchQueued = false;
      var vw = window.innerWidth || 0;
      var vh = window.innerHeight || 0;
      var job = {
        spine: [], si: 0, anchors: [], ai: 0, nodes: null, ni: 0, writes: [],
        vw: vw, vh: vh, minArea: vw * vh * 0.25, spineArea: vw * vh * 0.02,
        disabled: !vw || !vh
      };
      if (!job.disabled) {
        try { job.spine = punchSpine(); } catch (spineError) { job.spine = []; }
        try { job.anchors = document.querySelectorAll("[data-slot]"); } catch (anchorError) { job.anchors = []; }
      }
      punchJob = job;
      function step() {
        punchRaf = 0;
        if (dsDisposed) { punchJob = null; return; }
        var done = false;
        try { done = punchSlice(nowMs() + 3); } catch (sliceError) { done = true; }
        if (!done) { punchRaf = requestAnimationFrame(step); return; }
        punchJob = null;
      }
      punchRaf = requestAnimationFrame(step);
    }

    function punchThrough() {
      if (!document.body) return;
      // 先保证画布本身透明（否则 z-index:-1 的背景层会被 body 底色吃掉）
      try {
        document.documentElement.style.setProperty("background", "transparent", "important");
        document.body.style.setProperty("background", "transparent", "important");
      } catch (rootError) { /* ignore */ }
      try { startPunchJob(); } catch (deepError) { /* ignore */ }
    }

    function apply(deep) {
      // 浅色主题也保留整屏背景：不再撤销覆盖，直接走同一套穿透 + 玻璃拟态。
      // ---- 读相：只做查询与必要的样式读取，不写任何属性 ----
      var frame = document.querySelector('[data-slot="root"] .mP3x-q_frame') ||
        document.querySelector('[data-slot="root"] > div');
      var frameBg = "?";
      if (frame && window.getComputedStyle) {
        try { frameBg = window.getComputedStyle(frame).backgroundColor; } catch (frameStyleError) { frameBg = "?"; }
      }
      var bootEl = document.querySelector("#root ._boot_9gj4p_6");
      // 视图根容器（会话视图等全高不透明层）同样透明化
      var views = document.querySelectorAll('[data-slot="conversation"] > div, .mP3x-q_rightbarCol > div, .mP3x-q_centerCol, .mP3x-q_rightbarCol, .V4vHZW_root, .V4vHZW_frame, .acoR2W_panel');
      /* v1.4.0：官方玻璃拟态（ds-glass 令牌：blur 12px + 半透明表面色 + 官方边框/阴影）。
         具体颜色放进 body 上的主题变量（--dsh-ds-glass-* / --dsh-ds-card-*），
         内联只写 var() 引用一次：切主题时 CSS 自动换色，不再逐个元素重写内联。 */
      var GLASS_BG = "var(--dsh-ds-glass-bg)";
      var GLASS_RING = "var(--dsh-ds-glass-ring)";
      var CARD_BG = "var(--dsh-ds-card-bg)";
      var CARD_BORDER = "var(--dsh-ds-card-border)";
      var CARD_SHADOW = "var(--dsh-ds-card-shadow)";
      var SIDE_BORDER = "var(--dsh-ds-side-border)";
      var side = document.querySelector(".mP3x-q_sidebarCol");
      var sideRoot = document.querySelector(".wtg9ga_root, [data-slot=\"sidebar\"] > div");
      var card = document.querySelector(".uV2eYG_card, [data-composer-card=\"true\"]");
      var seat = document.querySelector("[data-composer-seat]");
      var fade = document.querySelector(".wtg9ga_scrollFade");
      // 消息气泡与代码块玻璃化（仅深度扫描时收集；新节点由 queueGlass 增量补齐）
      var glassEls = deep ? document.querySelectorAll(GLASS_SEL) : null;
      var glassKey = "vars";

      // ---- 写相：不再穿插 querySelector / getComputedStyle / getBoundingClientRect ----
      // 0) 兜底：把覆盖面积 >= 25% 视口的不透明表面全部打透（深穿透在分片任务里跑）。
      if (deep !== false) punchThrough();
      if (frame && frame.style) {
        diag.frameFound = true;
        diag.frameBg = frameBg;
        frame.style.setProperty("background", "transparent", "important");
      }
      if (bootEl && bootEl.style) {
        bootEl.style.setProperty("background", "transparent", "important");
      }
      for (var i = 0; i < views.length; i++) {
        var v = views[i];
        if (v && v.style) v.style.setProperty("background", "transparent", "important");
      }
      if (side && side.style) {
        // v1.3.10：侧边栏彻底透明（与 1.3.6 及更早版本一致）：不写底色、
        // 不设 backdrop-filter 模糊，只保留右侧描边；透明内联也与
        // punch-through 保持一致，不会再出现相互覆盖。
        side.style.setProperty("background", "transparent", "important");
        side.style.setProperty("border-right-color", SIDE_BORDER, "important");
      }
      if (sideRoot && sideRoot.style) {
        // 注意：不能给侧边栏内容根加 z-index/堆叠上下文——设置弹窗（fixed z-1000）
        // 挂载在侧边栏内部，被困在侧边栏堆叠上下文里会被输入框（z-7）盖住；
        // 模糊由 CSS 的 ::before z-index:-1 承担，内容自然在模糊层之上
        sideRoot.style.setProperty("background", "transparent", "important");
      }
      if (card && card.style) {
        card.style.setProperty("background", CARD_BG, "important");
        card.style.setProperty("border-color", CARD_BORDER, "important");
        card.style.setProperty("box-shadow", CARD_SHADOW, "important");
      }
      if (seat && seat.style) seat.style.setProperty("background", "transparent", "important");
      // 会话列表底部渐隐条（qDHVXG_fade）：玻璃侧边栏下会露出浅色白条，透明化
      if (fade && fade.style) fade.style.setProperty("background", "transparent", "important");
      lastGlass = { bg: GLASS_BG, ring: GLASS_RING, key: glassKey };
      for (var gi = 0; glassEls && gi < glassEls.length; gi++) {
        var ge = glassEls[gi];
        if (!ge || !ge.style) continue;
        if (ge.getAttribute("data-dsh-skin") === glassKey) continue;
        ge.setAttribute("data-dsh-skin", glassKey);
        ge.style.setProperty("background", GLASS_BG, "important");
        ge.style.setProperty("backdrop-filter", "blur(12px)", "important");
        ge.style.setProperty("-webkit-backdrop-filter", "blur(12px)", "important");
        ge.style.setProperty("box-shadow", GLASS_RING, "important");
      }
    }

    /* ------------------------------------------------------------------ *
     * 外壳扫描调度器（替代旧的「800ms×75 轮询 + #root 永久 MutationObserver」）
     *   旧 apply 里的 punchInsideSlots 会对每个 [data-slot] 做
     *   querySelectorAll("*")，再逐个 getComputedStyle + getBoundingClientRect。
     *   对话流式输出时每个 token 都触发一次全量强制样式重算 + 布局。
     *   现在：MutationObserver 只把「新增元素」送进来（文本节点不算），
     *   rAF 合并，普通扫描 ≥400ms 一次；深度兜底 ≥2000ms 一次且只在外壳级
     *   变更时跑；初始 6 次 settle 之后完全由事件驱动。
     * ------------------------------------------------------------------ */
    var SHELL_SELECTORS = [
      '[data-slot="root"] .mP3x-q_frame', '[data-slot="root"] > div',
      '#root ._boot_9gj4p_6',
      '[data-slot="conversation"] > div', '.mP3x-q_rightbarCol > div',
      '.mP3x-q_centerCol', '.mP3x-q_rightbarCol', '.V4vHZW_root', '.V4vHZW_frame', '.acoR2W_panel',
      '[data-composer-seat]',
      '[data-slot="sidebar"] > div', '.wtg9ga_root', '.wtg9ga_scrollFade',
      '.mP3x-q_sidebarCol', '.uV2eYG_card', '[data-composer-card="true"]'
    ];
    var GLASS_SEL = '._0b_jRq_bubble, .YktDMq_block, .x0dOuG_block, .VIGPSq_block, .VIGPSq_body, .CZiK_q_block, .CZiK_q_body, .CZiK_q_copyButton, .AhNOcG_block, .AhNOcG_bannerWrap, .dAOQIW_block, .x5c08G_body, .twcAya_body, [class$="_bubble"], [class$="_block"], [class$="_bannerWrap"], [class$="_copyButton"]';
    var lastGlass = null;
    var settleTimers = [];
    var shellTimer = null;
    var shellRaf = 0;
    var sweepRaf = 0;
    var applyQueued = false;
    var queuedDeep = false;
    var pendingImmediate = false;
    var pendingViewRoots = [];
    var viewDeepFollowup = false;
    var pendingGlass = [];
    var glassRaf = 0;
    var rootObserver = null;
    var outerObserver = null;
    var observedRoot = null;
    var lastApplyAt = 0;
    var lastDeepAt = 0;
    var stats = { scans: 0, deepScans: 0, lastScanMs: 0, maxScanMs: 0, slow: 0, slowMax: 0, animPaused: busyDialog };
    window.__dshSkinStats = stats;
    /* 只读诊断（不写 document.title，不影响宿主界面）：
       长任务次数 / 最长时长挂在 window.__dshSkinStats.lt / .ltMax 上，
       用户反馈卡顿时可直接在控制台读取。 */
    try {
      if (window.PerformanceObserver) {
        stats.lt = 0;
        stats.ltMax = 0;
        var ltObserver = new PerformanceObserver(function (list) {
          var entries = list.getEntries();
          for (var li = 0; li < entries.length; li += 1) {
            stats.lt += 1;
            if (entries[li].duration > stats.ltMax) stats.ltMax = Math.round(entries[li].duration);
          }
        });
        ltObserver.observe({ entryTypes: ["longtask"] });
        themeCleanup.push(function () { ltObserver.disconnect(); });
      }
    } catch (measureError) { /* ignore */ }

    function runApply(deep) {
      if (dsDisposed) return;
      var t0 = nowMs();
      stats.scans += 1;
      try {
        if (deep) {
          stats.deepScans += 1;
          lastDeepAt = nowMs();
          /* 深度穿透只做一次：apply(deep) 内部已经调用 punchThrough()，
             punchThrough 覆盖了旧 IIFE run() 的全部效果（html/body 透明 +
             插槽后代 + 主脊），再调一次 __dshDsPunchOnce 会白扫一遍全 DOM。 */
        }
        apply(deep);
        /* 首页出现 / 离开时即时起停自动重播；会话页不留常驻轮询。 */
        if (leapWhale) leapWhale.syncAuto();
      } finally {
        var cost = nowMs() - t0;
        stats.lastScanMs = Math.round(cost * 10) / 10;
        if (cost > 16) {
          stats.slow += 1;
          if (cost > stats.slowMax) stats.slowMax = Math.round(cost * 10) / 10;
        }
        if (cost > stats.maxScanMs) stats.maxScanMs = Math.round(cost * 10) / 10;
      }
    }

    function scheduleShell(deep, immediate, reason) {
      if (dsDisposed) return;
      if (deep) queuedDeep = true;
      if (immediate) pendingImmediate = true;
      if (applyQueued) {
        /* 已排程的任务不重建：只并入标志；若升级为立即执行，把等待中的定时器
           提前到下一个 rAF，不取消正在进行的 apply 链。 */
        if (pendingImmediate && shellTimer !== null) {
          clearTimeout(shellTimer);
          shellTimer = null;
          scheduleShellRaf();
        }
        return;
      }
      applyQueued = true;
      var t = nowMs();
      if (pendingImmediate) { scheduleShellRaf(); return; }
      var wait = Math.max(120, 400 - (t - lastApplyAt));
      if (queuedDeep && t - lastDeepAt < 2000) wait = Math.max(wait, 2000 - (t - lastDeepAt));
      if (shellTimer !== null) clearTimeout(shellTimer);
      shellTimer = setTimeout(function () {
        shellTimer = null;
        if (dsDisposed) { applyQueued = false; return; }
        scheduleShellRaf();
      }, wait);
    }
    function scheduleShellRaf() {
      if (shellRaf) return;
      shellRaf = requestAnimationFrame(function () {
        shellRaf = 0;
        if (dsDisposed) { applyQueued = false; return; }
        var deepNow = queuedDeep;
        queuedDeep = false;
        pendingImmediate = false;
        applyQueued = false;
        lastApplyAt = nowMs();
        runViewWork();
        runApply(deepNow);
        if (viewDeepFollowup) {
          viewDeepFollowup = false;
          scheduleShell(true, false, "view-deep");
        }
      });
    }

    /* 单元素玻璃材质：幂等，已有同主题标记就跳过 */
    function markGlassEl(el) {
      if (!el || !lastGlass || !el.style) return;
      if (el.getAttribute("data-dsh-skin") === lastGlass.key) return;
      el.setAttribute("data-dsh-skin", lastGlass.key);
      el.style.setProperty("background", lastGlass.bg, "important");
      el.style.setProperty("backdrop-filter", "blur(12px)", "important");
      el.style.setProperty("-webkit-backdrop-filter", "blur(12px)", "important");
      el.style.setProperty("box-shadow", lastGlass.ring, "important");
    }

    /* 视图切换第一帧兜底：新挂载的「载入历史…」会话底板是宿主的不透明表面，
       上一次 punch 写的行内样式随旧节点一起被卸载，于是整块会话区会先黑一下。
       MutationObserver 回调是微任务，在浏览器绘制之前执行 —— 这里只检查
       「刚新增的节点 + 最多 6 层祖先」，命中就当场打透，黑块不会出现在屏幕上。
       每批最多 8 个节点，避免流式追加时代价膨胀。 */
    function quickPunchTarget(node) {
      if (!node || node.nodeType !== 1) return null;
      if (node.closest && node.closest(OWN_SELECTOR)) return null;
      var vw = window.innerWidth || 0;
      var vh = window.innerHeight || 0;
      if (!vw || !vh) return null;
      var minArea = vw * vh * 0.18;
      var el = node;
      var target = null;
      /* 读相：只沿祖先链读取判定，命中后停止；不在这里写样式。 */
      for (var depth = 0; el && el !== document.body && depth < 6; depth += 1) {
        if (el.nodeType === 1 && PUNCH_TAGS[el.tagName] && !inPanel(el)) {
          var cs = null;
          try { cs = window.getComputedStyle(el); } catch (styleError) { cs = null; }
          if (cs && alphaOf(cs.backgroundColor) > 0.95 && cs.position !== "fixed" &&
              !(cs.position === "absolute" && (parseInt(cs.zIndex, 10) || 0) >= 20)) {
            var rect = null;
            try { rect = el.getBoundingClientRect(); } catch (rectError) { rect = null; }
            if (rect && rect.width * rect.height >= minArea) {
              target = el;
              break;
            }
          }
        }
        el = el.parentElement;
      }
      /* 写相：用 background 简写：宿主的「载入历史」底板可能是纯色，也可能带
         渐变/背景图，只清 background-color 会留下图片继续压住背景。 */
      return target;
    }
    function quickPunch(node) {
      var target = null;
      try { target = quickPunchTarget(node); } catch (quickError) { target = null; }
      if (target) {
        try {
          target.style.setProperty("background", "transparent", "important");
          target.setAttribute("data-dsh-punch", "");
        } catch (writeError) { /* ignore */ }
      }
    }

    /* 「载入历史…」底板不一定就是新增节点本身，也可能在新增节点下面一层。
       这里用 BFS 从新增节点往下扫 4 层（最多 90 个节点），先把上层容器看一遍，
       命中大块不透明表面就当场清背景 —— 只查祖先的那一版会漏掉这种结构。 */
    var sweepFrames = 0;

    function sweepPunch(roots, maxNodes) {
      if (!roots || !roots.length) return;
      var vw = window.innerWidth || 0;
      var vh = window.innerHeight || 0;
      if (!vw || !vh) return;
      var minArea = vw * vh * 0.15;
      var budget = maxNodes || 90;
      var queue = [];
      var qi = 0;
      var seen = 0;
      var targets = [];
      for (var ri = 0; ri < roots.length; ri += 1) queue.push({ el: roots[ri], d: 0 });
      while (qi < queue.length && seen < budget) {
        var item = queue[qi];
        qi += 1;
        seen += 1;
        var el = item.el;
        if (!el || el.nodeType !== 1 || el.isConnected === false) continue;
        if (el.closest && el.closest(OWN_SELECTOR)) continue;
        if (inPanel(el)) continue;
        if (PUNCH_TAGS[el.tagName]) {
          var cs = null;
          try { cs = window.getComputedStyle(el); } catch (styleError) { cs = null; }
          if (cs && alphaOf(cs.backgroundColor) > 0.9 && cs.position !== "fixed" &&
              !(cs.position === "absolute" && (parseInt(cs.zIndex, 10) || 0) >= 20)) {
            var rect = null;
            try { rect = el.getBoundingClientRect(); } catch (rectError) { rect = null; }
            if (rect && rect.width * rect.height >= minArea) {
              targets.push(el);
            }
          }
        }
        if (item.d < 4 && queue.length < budget * 2) {
          var kids = el.children;
          for (var ki = 0; ki < kids.length; ki += 1) queue.push({ el: kids[ki], d: item.d + 1 });
        }
      }
      /* 写相：BFS 读取全部结束后再统一写。 */
      for (var ti = 0; ti < targets.length; ti += 1) {
        try {
          targets[ti].style.setProperty("background", "transparent", "important");
          targets[ti].setAttribute("data-dsh-punch", "");
        } catch (writeError) { /* ignore */ }
      }
    }

    /* 宿主也可能「先挂载透明容器、下一帧才补上不透明类名」。
       切换后的前 6 帧各复查一次（只扫会话槽前 60 个节点），6 帧后自动停。 */
    var pendingSweepRoots = [];
    function sweepSoon() {
      if (dsDisposed) return;
      /* 不取消已有复查链：新视图只把复查计数重置为 6 帧，已排的 rAF 继续跑。 */
      sweepFrames = 4;
      if (sweepRaf) return;
      function tick() {
        sweepRaf = 0;
        if (dsDisposed || sweepFrames <= 0) return;
        sweepFrames -= 1;
        var queuedRoots = pendingSweepRoots;
        pendingSweepRoots = [];
        if (queuedRoots.length) {
          try { sweepPunch(queuedRoots, 90); } catch (queuedSweepError) { /* ignore */ }
        } else {
        var slot = null;
        try { slot = document.querySelector('[data-slot="conversation"]'); } catch (probeError) { slot = null; }
        if (slot) { try { sweepPunch([slot], 60); } catch (sweepError) { /* ignore */ } }
        }
        if (sweepFrames > 0) sweepRaf = requestAnimationFrame(tick);
      }
      sweepRaf = requestAnimationFrame(tick);
    }

    /* 视图级兜底全部移出 MutationObserver 回调：在下一帧绘制前（rAF 内）跑完
       新增节点祖先快速打透、向下 4 层 BFS 和随后 6 帧复查；MO 只收根节点。 */
    function runViewWork() {
      if (!pendingViewRoots.length) return;
      var roots = pendingViewRoots;
      pendingViewRoots = [];
      /* v1.4.0：纯读相收集 → 统一写相；向下 4 层 BFS（sweepPunch）挪到下一帧，
         避免同一次 rAF 里「quickPunch 写内联样式」紧接「sweepPunch 读
         getComputedStyle/getBoundingClientRect」的强制同步布局。 */
      var targets = [];
      for (var i = 0; i < roots.length && i < 8; i += 1) {
        try {
          var target = quickPunchTarget(roots[i]);
          if (target && targets.indexOf(target) === -1) targets.push(target);
        } catch (quickError) { /* ignore */ }
      }
      for (var ti = 0; ti < targets.length; ti += 1) {
        try {
          targets[ti].style.setProperty("background", "transparent", "important");
          targets[ti].setAttribute("data-dsh-punch", "");
        } catch (writeError) { /* ignore */ }
      }
      pendingSweepRoots = roots.slice(0, 16);
      sweepSoon();
    }

    /* 新增气泡的玻璃标记：MO 只入队，rAF 里统一写样式（纯写，无读取）。 */
    function queueGlass(node) {
      if (!node) return;
      if (pendingGlass.indexOf(node) === -1 && pendingGlass.length < 240) pendingGlass.push(node);
      if (!glassRaf) glassRaf = requestAnimationFrame(flushGlassQueue);
    }
    function flushGlassQueue() {
      glassRaf = 0;
      if (dsDisposed) { pendingGlass.length = 0; return; }
      var list = pendingGlass;
      pendingGlass = [];
      for (var i = 0; i < list.length; i += 1) {
        try { markGlassEl(list[i]); } catch (glassError) { /* ignore */ }
      }
    }

    function nodeDepth(node) {
      var d = 0;
      var p = node;
      while (p && p !== document.body && p.parentNode) {
        d += 1;
        if (d > 12) break;
        p = p.parentNode;
      }
      return d;
    }
    /* 返回值分级：0 = 与外壳无关；1 = 外壳级新增（排一次 400ms 扫描即可）；
       2 = 视图级切换（新视图整棵挂载，需要立刻做一次轻量 apply，避免白闪）。
       注意：视图级之外绝不在 MO 回调里同步 apply —— 打字 / 流式追加也会产生
       深度 <= 9 的新增节点，同步 apply 的样式写入会触发整文档重算，
       一次就是几十毫秒的长任务（用户感知：打字卡顿）。 */
    function isShellChange(node, target) {
      if (!node || node.nodeType !== 1) return 0;
      if (node.getAttribute("data-slot") || node.getAttribute("role") === "dialog") return 2;
      /* 工作区 / 会话切换：新视图整棵挂到会话容器 / 中列下面。
         只对 parent 做一次 matches（O(1)），绝不对新增子树 querySelector ——
         那会在切换瞬间同步遍历几千个节点，正是「阻塞感」的来源。 */
      if (target && target.nodeType === 1) {
        try {
          if (target.matches('[data-slot="conversation"], .mP3x-q_centerCol, .mP3x-q_rightbarCol, .mP3x-q_sidebarCol, .mP3x-q_frame, [data-slot="root"]')) return 2;
        } catch (probeError) { /* ignore */ }
      }
      if (nodeDepth(node) <= 9) return 1;
      return 0;
    }

    function refreshShell() { scheduleShell(true, true, "theme"); }
    window.__dshDsRefreshShell = refreshShell;
    /* v1.4.0：切主题专用轻量刷新。apply(false) 不跑 punchThrough、不扫 GLASS_SEL，
       只核对少数壳层节点；玻璃颜色本身由 body 上的 CSS 变量即时更新。 */
    function refreshTheme() { scheduleShell(false, true, "theme"); }
    window.__dshDsRefreshTheme = refreshTheme;

    refreshBusyDialog(true);
    if (window.MutationObserver) {
      function rebindRootObserver() {
        var root = null;
        try { root = document.getElementById("root"); } catch (rootError) { root = null; }
        if (!root) root = document.body || document.documentElement;
        if (!root || !rootObserver || observedRoot === root) return;
        try { rootObserver.disconnect(); } catch (disconnectError) { /* ignore */ }
        observedRoot = root;
        try { rootObserver.observe(root, { childList: true, subtree: true }); } catch (observeError) { /* ignore */ }
      }
      function addViewRoot(node) {
        if (!node || node.nodeType !== 1) return;
        var i;
        for (i = 0; i < pendingViewRoots.length; i += 1) {
          var ex = pendingViewRoots[i];
          if (!ex || !ex.isConnected) continue;
          if (ex === node || (ex.contains && ex.contains(node))) return;
        }
        for (i = pendingViewRoots.length - 1; i >= 0; i -= 1) {
          var old = pendingViewRoots[i];
          if (old && old !== node && node.contains && node.contains(old)) pendingViewRoots.splice(i, 1);
        }
        if (pendingViewRoots.length < 64) pendingViewRoots.push(node);
      }
      rootObserver = new MutationObserver(function (records) {
        if (dsDisposed) return;
        var shellLevel = 0;
        var anyAdded = false;
        var addedEls = [];
        var panelTouched = false;
        for (var ri = 0; ri < records.length; ri += 1) {
          var rec = records[ri];
          var target = rec.target;
          var added = rec.addedNodes;
          var removed = rec.removedNodes;
          /* 流式输出 / 打字几乎全部发生在会话槽内部：对话内容里的新增节点
             不需要对每棵子树做 querySelector 面板探测（对话内真正的 dialog
             由 node.matches 直接命中）。 */
          var targetInConversation = false;
          try {
            targetInConversation = !!(target && target.nodeType === 1 && target.closest &&
              target.closest('[data-slot="conversation"]'));
          } catch (convProbeError) { targetInConversation = false; }
          for (var rk = 0; rk < added.length; rk += 1) {
            var node = added[rk];
            if (!node || node.nodeType !== 1) continue;
            anyAdded = true;
            if (addedEls.length < 24) addedEls.push(node);
            if (!panelTouched) {
              var nodeIsPanel = false;
              try { nodeIsPanel = !!(node.matches && node.matches(ANIMATION_PANEL_SELECTOR)); } catch (nodePanelError) { nodeIsPanel = false; }
              if (nodeIsPanel) panelTouched = true;
              else if (!targetInConversation && gateIsPanelCandidate(node)) panelTouched = true;
            }
            /* 只检查新增节点自己（matches 是 O(1)）；子树里的气泡 / 代码块
               由随后的 apply 统一补齐。这里只入队，不读样式、不写样式。 */
            try { if (node.matches && node.matches(GLASS_SEL)) queueGlass(node); } catch (matchError) { /* ignore */ }
            var level = isShellChange(node, target);
            if (level > shellLevel) shellLevel = level;
          }
          for (var rr = 0; rr < removed.length; rr += 1) {
            var rn = removed[rr];
            if (rn && rn.nodeType === 1 && !panelTouched) {
              try {
                if ((rn.matches && rn.matches(ANIMATION_PANEL_SELECTOR)) || (!targetInConversation && gateIsPanelCandidate(rn))) panelTouched = true;
              } catch (rnPanelError) { /* ignore */ }
            }
          }
        }
        if (panelTouched) markGateDirty();
        if (!anyAdded) return;
        if (shellLevel === 2) {
          /* 视图级切换时先把背景按 600ms：这批 DOM 新增本身就要重排 + 重绘整屏，
             背景再叠 30fps 全屏绘制会争得更长。600ms 后自动续播。 */
          pauseAnimations(600);
          /* 通知浮动主题按钮立刻重查「header 里是否已经有按钮」。 */
          try { window.dispatchEvent(new CustomEvent("dsh-ds-shell-change")); } catch (evtError) { /* ignore */ }
          for (var qi = 0; qi < addedEls.length; qi += 1) addViewRoot(addedEls[qi]);
          /* 轻量外壳扫描 + 节点兜底延迟到下一帧绘制前（rAF），MO 回调内不做读写。 */
          viewDeepFollowup = true;
          scheduleShell(false, true, "view");
          return;
        }
        scheduleShell(shellLevel > 0, false, "dom");
      });
      rootObserver.observe(document.body || document.documentElement, { childList: true, subtree: true });
      observedRoot = document.body || document.documentElement;
      rebindRootObserver();
      themeCleanup.push(function () {
        try { if (rootObserver) rootObserver.disconnect(); } catch (rootDisconnectError) { /* ignore */ }
      });

      /* 只观察 body 的直接子节点：捕获 #root 之外新挂的弹窗 / 浮层 / 外壳替换，
         不深入扫描 #root 之外无关的流式 DOM。 */
      outerObserver = new MutationObserver(function (records) {
        if (dsDisposed) return;
        var rootChanged = false;
        var panelTouched = false;
        for (var oi = 0; oi < records.length; oi += 1) {
          var add = records[oi].addedNodes;
          var rem = records[oi].removedNodes;
          for (var ai = 0; ai < add.length; ai += 1) {
            var an = add[ai];
            if (!an || an.nodeType !== 1) continue;
            if (an.id === "root") rootChanged = true;
            if (!panelTouched && gateIsPanelCandidate(an)) panelTouched = true;
          }
          for (var di = 0; di < rem.length; di += 1) {
            var dn = rem[di];
            if (!dn || dn.nodeType !== 1) continue;
            if (dn.id === "root") rootChanged = true;
            if (!panelTouched && gateIsPanelCandidate(dn)) panelTouched = true;
          }
        }
        if (rootChanged) {
          rebindRootObserver();
          scheduleShell(true, true, "root");
        }
        if (panelTouched) markGateDirty();
      });
      try { outerObserver.observe(document.body || document.documentElement, { childList: true }); } catch (outerObserveError) { /* ignore */ }
      themeCleanup.push(function () {
        try { if (outerObserver) outerObserver.disconnect(); } catch (outerDisconnectError) { /* ignore */ }
      });
    }

    function onResize() {
      if (dsDisposed) return;
      scheduleShell(true, false, "resize");
    }
    function onVisibilityChange() {
      if (dsDisposed || document.hidden) return;
      scheduleShell(false, true, "visible");
    }
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    /* 初始 settle：等应用外壳挂载完成（原来是 800ms×75 的常驻轮询） */
    [0, 400, 1500, 3500, 6000].forEach(function (delay) {
      settleTimers.push(setTimeout(function () {
        scheduleShell(delay >= 400, delay === 0, "settle");
      }, delay));
    });

    return {
      refresh: refreshShell,
      dispose: function () {
        for (var st = 0; st < settleTimers.length; st += 1) clearTimeout(settleTimers[st]);
        settleTimers.length = 0;
        if (shellTimer !== null) { clearTimeout(shellTimer); shellTimer = null; }
        if (shellRaf) { cancelAnimationFrame(shellRaf); shellRaf = 0; }
        if (sweepRaf) { cancelAnimationFrame(sweepRaf); sweepRaf = 0; }
        if (glassRaf) { cancelAnimationFrame(glassRaf); glassRaf = 0; }
        if (punchRaf) { cancelAnimationFrame(punchRaf); punchRaf = 0; }
        punchJob = null;
        applyQueued = false;
        sweepFrames = 0;
        pendingGlass.length = 0;
        pendingViewRoots.length = 0;
        pendingSweepRoots.length = 0;
        viewDeepFollowup = false;
        try { window.removeEventListener("resize", onResize); } catch (resizeError) { /* ignore */ }
        try { document.removeEventListener("visibilitychange", onVisibilityChange); } catch (visError) { /* ignore */ }
        /* 摘掉本实例写过的内联样式与标记，把宿主还原成原样 */
        var els;
        try { els = document.querySelectorAll(SHELL_SELECTORS.join(", ") + ", [data-dsh-skin], [data-dsh-punch]"); } catch (queryError) { els = []; }
        for (var ei = 0; ei < els.length; ei += 1) {
          var el = els[ei];
          if (!el || !el.style) continue;
          for (var pi = 0; pi < GLASS_PROPS.length; pi += 1) el.style.removeProperty(GLASS_PROPS[pi]);
          el.removeAttribute("data-dsh-skin");
          el.removeAttribute("data-dsh-punch");
        }
        try {
          document.documentElement.style.removeProperty("background");
          if (document.body) document.body.style.removeProperty("background");
        } catch (pageStyleError) { /* ignore */ }
      }
    };
  }

  /* ------------------------------------------------------------------ *
   * 着色器（与 DeepSeek 打包产物逐字一致）
   * ------------------------------------------------------------------ */
  var VERT = "#version 300 es\nin vec4 a_position;\nout vec2 vUv;\nvoid main() {\n  vUv = a_position.xy * 0.5 + 0.5;\n  gl_Position = a_position;\n}\n";

  var FLOWMAP_FS = "#version 300 es\n" +
    "precision mediump float;\n" +
    "in vec2 vUv;\n" +
    "uniform sampler2D u_prev;\n" +
    "uniform vec2 u_mouse;\n" +
    "uniform vec2 u_velocity;\n" +
    "uniform float u_brushRadius;\n" +
    "uniform float u_brushStrength;\n" +
    "uniform float u_decay;\n" +
    "out vec4 fragColor;\n" +
    "\n" +
    "void main() {\n" +
    "  vec4 prev = texture(u_prev, vUv);\n" +
    "\n" +
    "  prev.r *= u_decay;\n" +
    "  prev.gb = mix(vec2(0.5), prev.gb, u_decay);\n" +
    "\n" +
    "  float dist = distance(vUv, u_mouse);\n" +
    "\n" +
    "  float influence = exp(-dist * dist / (u_brushRadius * u_brushRadius * 0.5));\n" +
    "  influence = max(0.0, influence - 0.01);\n" +
    "\n" +
    "  float speed = length(u_velocity);\n" +
    "  float presenceStrength = u_brushStrength * 0.3;\n" +
    "  float velBonus = min(speed * 3.0, 0.7) * u_brushStrength;\n" +
    "  float totalStrength = presenceStrength + velBonus;\n" +
    "\n" +
    "  prev.r = max(prev.r, influence * totalStrength);\n" +
    "  float blendAmt = influence * min(totalStrength, 0.4) * 0.3;\n" +
    "  prev.g = mix(prev.g, clamp(u_velocity.x * 2.0 + 0.5, 0.0, 1.0), blendAmt);\n" +
    "  prev.b = mix(prev.b, clamp(u_velocity.y * 2.0 + 0.5, 0.0, 1.0), blendAmt);\n" +
    "\n" +
    "  fragColor = prev;\n" +
    "}\n";

  var PARTICLE_FS = "#version 300 es\n" +
    "precision mediump float;\n" +
    "in vec2 vUv;\n" +
    "uniform float u_time;\n" +
    "uniform float u_pixelRatio;\n" +
    "uniform vec2 u_resolution;\n" +
    "uniform float u_scale;\n" +
    "uniform float u_rotation;\n" +
    "uniform vec4 u_color1, u_color2, u_color3, u_color4, u_color5;\n" +
    "uniform float u_colorCount;\n" +
    "uniform float u_proportion;\n" +
    "uniform float u_softness;\n" +
    "uniform float u_shape;\n" +
    "uniform float u_shapeScale;\n" +
    "uniform float u_distortion;\n" +
    "uniform float u_swirl;\n" +
    "uniform float u_swirlIterations;\n" +
    "uniform vec2 u_offset;\n" +
    "uniform sampler2D u_flowmap;\n" +
    "uniform float u_distortBoost;\n" +
    "uniform float u_noiseBoost;\n" +
    "uniform float u_swirlBoost;\n" +
    "uniform float u_glowIntensity;\n" +
    "uniform vec3 u_glowColor1;\n" +
    "uniform vec3 u_glowColor2;\n" +
    "uniform vec3 u_glowColor3;\n" +
    "out vec4 fragColor;\n" +
    "\n" +
    "#define TWO_PI 6.28318530718\n" +
    "#define PI 3.14159265358979323846\n" +
    "\n" +
    "vec2 rotate(vec2 uv, float th) { return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv; }\n" +
    "float random(vec2 st) { return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123); }\n" +
    "float noise(vec2 st) {\n" +
    "  vec2 i = floor(st); vec2 f = fract(st);\n" +
    "  float a = random(i), b = random(i + vec2(1,0)), c = random(i + vec2(0,1)), d = random(i + vec2(1,1));\n" +
    "  vec2 u = f*f*(3.0-2.0*f);\n" +
    "  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);\n" +
    "}\n" +
    "\n" +
    "vec3 blend_multi(float mixer, float softness) {\n" +
    "  float edge = 1.0 - softness;\n" +
    "  float n = u_colorCount;\n" +
    "  vec3 col = u_color1.rgb;\n" +
    "  if (n > 1.5) { col = mix(col, u_color2.rgb, smoothstep(0.0 + 0.2*edge, 1.0/(n-0.5) - 0.2*edge, mixer)); }\n" +
    "  if (n > 2.5) { col = mix(col, u_color3.rgb, smoothstep(1.0/(n-0.5) + 0.1*edge, 2.0/(n-0.5) - 0.1*edge, mixer)); }\n" +
    "  if (n > 3.5) { col = mix(col, u_color4.rgb, smoothstep(2.0/(n-0.5) + 0.1*edge, 3.0/(n-0.5) - 0.1*edge, mixer)); }\n" +
    "  if (n > 4.5) { col = mix(col, u_color5.rgb, smoothstep(3.0/(n-0.5) + 0.1*edge, 4.0/(n-0.5) - 0.1*edge, mixer)); }\n" +
    "  return col;\n" +
    "}\n" +
    "\n" +
    "void main() {\n" +
    "  vec2 uv = gl_FragCoord.xy / u_resolution.xy;\n" +
    "  float t = .5 * u_time;\n" +
    "  float ns = .0005 + .006 * u_scale;\n" +
    "  uv -= .5; uv *= (ns * u_resolution); uv = rotate(uv, u_rotation * .5 * PI);\n" +
    "  uv /= u_pixelRatio; uv += .5; uv += u_offset;\n" +
    "\n" +
    "  vec2 fragUV = gl_FragCoord.xy / u_resolution.xy;\n" +
    "  vec4 flow = texture(u_flowmap, fragUV);\n" +
    "  float influence = flow.r;\n" +
    "  vec2 flowDir = (flow.gb - 0.5) * 2.0;\n" +
    "\n" +
    "  float n1 = noise(uv + t), n2 = noise(uv*2. - t);\n" +
    "  float angle = n1 * TWO_PI;\n" +
    "\n" +
    "  float totalDistortion = u_distortion + influence * u_distortBoost;\n" +
    "  uv.x += 4. * totalDistortion * n2 * cos(angle);\n" +
    "  uv.y += 4. * totalDistortion * n2 * sin(angle);\n" +
    "\n" +
    "  uv += flowDir * influence * 0.15;\n" +
    "\n" +
    "  if (influence > 0.001) {\n" +
    "    float localNoise = noise(uv * 2.0 + t * 1.5);\n" +
    "    uv += influence * u_noiseBoost * vec2(cos(localNoise * TWO_PI), sin(localNoise * TWO_PI));\n" +
    "  }\n" +
    "\n" +
    "  float iters = ceil(clamp(u_swirlIterations, 1., 30.));\n" +
    "  float swirlAmt = clamp(u_swirl, 0., 2.) + influence * u_swirlBoost;\n" +
    "  for (float i = 1.; i <= 30.0; i++) {\n" +
    "    if (i > iters) break;\n" +
    "    uv.x += swirlAmt / i * cos(t + i*1.5*uv.y);\n" +
    "    uv.y += swirlAmt / i * cos(t + i*1.*uv.x);\n" +
    "  }\n" +
    "\n" +
    "  float proportion = clamp(u_proportion, 0., 1.);\n" +
    "  vec2 cuv = uv * (.5 + 3.5 * u_shapeScale);\n" +
    "  float shape = .5 + .5 * sin(cuv.x) * cos(cuv.y);\n" +
    "  float mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);\n" +
    "  vec3 col = blend_multi(mixer, clamp(u_softness, 0., 1.));\n" +
    "\n" +
    "  // Mouse proximity color shift: 3-color glow\n" +
    "  float glow = smoothstep(0.0, 0.8, influence);\n" +
    "  float glowNoise = noise(uv * 3.0 + u_time * 0.1) ;\n" +
    "  float glowDist = smoothstep(0.0, 1.0, influence);\n" +
    "  vec3 glowMix = mix(u_glowColor3, u_glowColor2, glowDist);\n" +
    "  glowMix = mix(glowMix, u_glowColor1, glowDist * glowNoise);\n" +
    "  col = mix(col, glowMix, glow * u_glowIntensity);\n" +
    "\n" +
    "  fragColor = vec4(col, 1.0);\n" +
    "}\n";

  var FLUID_FS = "#version 300 es\n" +
    "precision mediump float;\n" +
    "in vec2 vUv;\n" +
    "uniform float u_time;\n" +
    "uniform vec2 u_resolution;\n" +
    "uniform vec3 u_c1, u_c2, u_c3, u_c4, u_c5;\n" +
    "uniform float u_scale;\n" +
    "uniform vec2 u_offset;\n" +
    "uniform float u_grain;\n" +
    "uniform float u_speed;\n" +
    "uniform sampler2D u_flowmap;\n" +
    "uniform float u_distortBoost;\n" +
    "uniform float u_swirlBoost;\n" +
    "uniform float u_glowIntensity;\n" +
    "uniform vec3 u_glowColor1;\n" +
    "uniform vec3 u_glowColor2;\n" +
    "uniform vec3 u_glowColor3;\n" +
    "uniform vec2 u_lightPos;\n" +
    "uniform float u_lightCore;\n" +
    "uniform float u_lightHalo;\n" +
    "uniform float u_vignette;\n" +
    "uniform float u_bloomThreshold;\n" +
    "uniform float u_bloomRange;\n" +
    "uniform float u_bloomStrength;\n" +
    "out vec4 fragColor;\n" +
    "\n" +
    "vec3 mod289v3(vec3 x){return x-floor(x*(1./289.))*289.;}\n" +
    "vec4 mod289v4(vec4 x){return x-floor(x*(1./289.))*289.;}\n" +
    "vec4 permute(vec4 x){return mod289v4(((x*34.)+1.)*x);}\n" +
    "vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}\n" +
    "\n" +
    "float snoise(vec3 v){\n" +
    "  const vec2 C=vec2(1./6.,1./3.);\n" +
    "  const vec4 D=vec4(0.,.5,1.,2.);\n" +
    "  vec3 i=floor(v+dot(v,C.yyy));\n" +
    "  vec3 x0=v-i+dot(i,C.xxx);\n" +
    "  vec3 g=step(x0.yzx,x0.xyz);\n" +
    "  vec3 l=1.-g;\n" +
    "  vec3 i1=min(g.xyz,l.zxy);\n" +
    "  vec3 i2=max(g.xyz,l.zxy);\n" +
    "  vec3 x1=x0-i1+C.xxx;\n" +
    "  vec3 x2=x0-i2+C.yyy;\n" +
    "  vec3 x3=x0-D.yyy;\n" +
    "  i=mod289v3(i);\n" +
    "  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));\n" +
    "  float n_=.142857142857;\n" +
    "  vec3 ns=n_*D.wyz-D.xzx;\n" +
    "  vec4 j=p-49.*floor(p*ns.z*ns.z);\n" +
    "  vec4 x_=floor(j*ns.z);\n" +
    "  vec4 y_=floor(j-7.*x_);\n" +
    "  vec4 x=x_*ns.x+ns.yyyy;\n" +
    "  vec4 y=y_*ns.x+ns.yyyy;\n" +
    "  vec4 h=1.-abs(x)-abs(y);\n" +
    "  vec4 b0=vec4(x.xy,y.xy);\n" +
    "  vec4 b1=vec4(x.zw,y.zw);\n" +
    "  vec4 s0=floor(b0)*2.+1.;\n" +
    "  vec4 s1=floor(b1)*2.+1.;\n" +
    "  vec4 sh=-step(h,vec4(0.));\n" +
    "  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;\n" +
    "  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;\n" +
    "  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);\n" +
    "  vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);\n" +
    "  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));\n" +
    "  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;\n" +
    "  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);\n" +
    "  m=m*m;\n" +
    "  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));\n" +
    "}\n" +
    "\n" +
    "float hash(vec2 p){\n" +
    "  vec3 p3=fract(vec3(p.xyx)*.1031);\n" +
    "  p3+=dot(p3,p3.yzx+33.33);\n" +
    "  return fract((p3.x+p3.y)*p3.z);\n" +
    "}\n" +
    "\n" +
    "float fbm(vec3 p){\n" +
    "  float v=0.,amp=.6;vec3 shift=vec3(100.);\n" +
    "  for(int i=0;i<1;i++){v+=amp*snoise(p);p=p*2.+shift;amp*=.4;}\n" +
    "  return v;\n" +
    "}\n" +
    "\n" +
    "float fluidNoise(vec2 uv,float t){\n" +
    "  float n1=fbm(vec3(uv*.6,t*.06));\n" +
    "  float n2=fbm(vec3(uv*.6+5.2,t*.06+1.3));\n" +
    "  vec2 w1=vec2(n1,n2)*.6;\n" +
    "  float n3=fbm(vec3((uv+w1)*.7+1.7,t*.05+3.1));\n" +
    "  float n4=fbm(vec3((uv+w1)*.7+9.2,t*.05+5.7));\n" +
    "  vec2 w2=vec2(n3,n4)*.5;\n" +
    "  return fbm(vec3((uv+w1+w2)*.5,t*.04));\n" +
    "}\n" +
    "\n" +
    "vec2 curlish(vec2 uv,float t){\n" +
    "  float eps=.02;\n" +
    "  float n=snoise(vec3(uv*.8,t));\n" +
    "  float nx=snoise(vec3((uv+vec2(eps,0.))*.8,t));\n" +
    "  float ny=snoise(vec3((uv+vec2(0.,eps))*.8,t));\n" +
    "  return vec2(-(ny-n)/eps,(nx-n)/eps)*.003;\n" +
    "}\n" +
    "\n" +
    "void main(){\n" +
    "  float aspect=u_resolution.x/u_resolution.y;\n" +
    "  vec2 uv=gl_FragCoord.xy/u_resolution;\n" +
    "  vec2 suv=vec2(uv.x*aspect, uv.y) * u_scale + u_offset;\n" +
    "  float t=u_time;\n" +
    "\n" +
    "  // Mouse interaction via flowmap\n" +
    "  vec4 flow = texture(u_flowmap, uv);\n" +
    "  float influence = flow.r;\n" +
    "  vec2 flowDir = (flow.gb - 0.5) * 2.0;\n" +
    "\n" +
    "  // Apply mouse distortion to UV\n" +
    "  suv += flowDir * influence * u_distortBoost * 0.8;\n" +
    "  // Apply mouse swirl\n" +
    "  float swirlAngle = influence * u_swirlBoost * 2.5;\n" +
    "  float cs = cos(swirlAngle), sn = sin(swirlAngle);\n" +
    "  vec2 delta = suv - vec2(uv.x * aspect, uv.y) * u_scale;\n" +
    "  suv += (mat2(cs, sn, -sn, cs) * delta - delta) * influence;\n" +
    "\n" +
    "  vec2 curl=curlish(suv,t*.04);\n" +
    "  vec2 uvD=suv+curl*12.;\n" +
    "  float f=fluidNoise(uvD,t);\n" +
    "  float swirl=snoise(vec3(uvD*.8+f*1.5,t*.035))*.5+.5;\n" +
    "  float n=f*.5+.5;\n" +
    "  vec3 col=mix(u_c1,u_c2,smoothstep(.2,.5,n));\n" +
    "  col=mix(col,u_c3,smoothstep(.35,.65,n+swirl*.25));\n" +
    "  col=mix(col,u_c4,smoothstep(.6,.85,swirl)*.55);\n" +
    "  col=mix(col,u_c5,smoothstep(.5,.8,n*swirl)*.35);\n" +
    "\n" +
    "  // Mouse proximity color shift: 3-color glow blended by distance + noise\n" +
    "  float glow = smoothstep(0.0, 0.8, influence);\n" +
    "  float glowNoise = snoise(vec3(uvD * 1.5, t * 0.08)) * 0.5 + 0.5;\n" +
    "  float glowDist = smoothstep(0.0, 1.0, influence);\n" +
    "  vec3 glowMix = mix(u_glowColor3, u_glowColor2, glowDist);\n" +
    "  glowMix = mix(glowMix, u_glowColor1, glowDist * glowNoise);\n" +
    "  col = mix(col, glowMix, glow * u_glowIntensity);\n" +
    "\n" +
    "  if(u_grain>0.0){\n" +
    "    vec2 flowOffset = (uvD - suv) * u_resolution.y;\n" +
    "    vec2 gp = floor((gl_FragCoord.xy + flowOffset) / 5.0);\n" +
    "    float gr=hash(gp)*2.-1.;\n" +
    "    col+=gr*u_grain;\n" +
    "  }\n" +
    "\n" +
    "  // Self-luminance bloom: bright fluid regions become their own light spots,\n" +
    "  // so glow follows the flow and mouse disturbance instead of a fixed point\n" +
    "  float luma=dot(col,vec3(.299,.587,.114));\n" +
    "  float bloom=smoothstep(u_bloomThreshold-u_bloomRange,u_bloomThreshold+u_bloomRange,luma);\n" +
    "  col+=(col*.85+vec3(.15,.145,.13))*bloom*u_bloomStrength;\n" +
    "\n" +
    "  // Virtual light source: soft warm core (same side as helm lighting)\n" +
    "  float ld=length((uv-u_lightPos)*vec2(aspect,1.));\n" +
    "  float core=exp(-ld*ld*4.5);\n" +
    "  float halo=exp(-ld*1.8);\n" +
    "  col+=vec3(1.,.97,.9)*core*u_lightCore+vec3(.72,.8,1.)*halo*u_lightHalo;\n" +
    "\n" +
    "  float vig=1.-smoothstep(.35,.75,length(uv-.5));\n" +
    "  col=mix(col*(1.-u_vignette),col,vig);\n" +
    "  fragColor=vec4(col,1.);\n" +
    "}\n";

  /* ------------------------------------------------------------------ *
   * 极光引擎（WebGL2）
   * ------------------------------------------------------------------ */
  function startAurora() {
    var canvas = auroraCanvas;
    var gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) return;
    canvas.__dsGL = gl;   /* 供 __dshDsDispose 释放上下文 */
    diag.auroraGL = true;

    function compile(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    function link(vs, fs) {
      var p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }
    var vs = compile(gl.VERTEX_SHADER, VERT);
    var progFlow = link(vs, compile(gl.FRAGMENT_SHADER, FLOWMAP_FS));
    var progPart = link(vs, compile(gl.FRAGMENT_SHADER, PARTICLE_FS));
    var progFluid = link(vs, compile(gl.FRAGMENT_SHADER, FLUID_FS));
    diag.auroraProgs = [progFlow ? "flow" : "", progPart ? "particle" : "", progFluid ? "fluid" : ""].filter(Boolean).join(",");
    if (!progFlow || !progPart || !progFluid) return;

    var uFlow = {
      prev: gl.getUniformLocation(progFlow, "u_prev"),
      mouse: gl.getUniformLocation(progFlow, "u_mouse"),
      velocity: gl.getUniformLocation(progFlow, "u_velocity"),
      brushRadius: gl.getUniformLocation(progFlow, "u_brushRadius"),
      brushStrength: gl.getUniformLocation(progFlow, "u_brushStrength"),
      decay: gl.getUniformLocation(progFlow, "u_decay")
    };
    var uPart = {
      time: gl.getUniformLocation(progPart, "u_time"),
      pixelRatio: gl.getUniformLocation(progPart, "u_pixelRatio"),
      resolution: gl.getUniformLocation(progPart, "u_resolution"),
      scale: gl.getUniformLocation(progPart, "u_scale"),
      rotation: gl.getUniformLocation(progPart, "u_rotation"),
      offset: gl.getUniformLocation(progPart, "u_offset"),
      color1: gl.getUniformLocation(progPart, "u_color1"),
      color2: gl.getUniformLocation(progPart, "u_color2"),
      color3: gl.getUniformLocation(progPart, "u_color3"),
      color4: gl.getUniformLocation(progPart, "u_color4"),
      color5: gl.getUniformLocation(progPart, "u_color5"),
      colorCount: gl.getUniformLocation(progPart, "u_colorCount"),
      proportion: gl.getUniformLocation(progPart, "u_proportion"),
      softness: gl.getUniformLocation(progPart, "u_softness"),
      shape: gl.getUniformLocation(progPart, "u_shape"),
      shapeScale: gl.getUniformLocation(progPart, "u_shapeScale"),
      distortion: gl.getUniformLocation(progPart, "u_distortion"),
      swirl: gl.getUniformLocation(progPart, "u_swirl"),
      swirlIterations: gl.getUniformLocation(progPart, "u_swirlIterations"),
      flowmap: gl.getUniformLocation(progPart, "u_flowmap"),
      distortBoost: gl.getUniformLocation(progPart, "u_distortBoost"),
      noiseBoost: gl.getUniformLocation(progPart, "u_noiseBoost"),
      swirlBoost: gl.getUniformLocation(progPart, "u_swirlBoost"),
      glowIntensity: gl.getUniformLocation(progPart, "u_glowIntensity"),
      glowColor1: gl.getUniformLocation(progPart, "u_glowColor1"),
      glowColor2: gl.getUniformLocation(progPart, "u_glowColor2"),
      glowColor3: gl.getUniformLocation(progPart, "u_glowColor3")
    };
    var uFluid = {
      time: gl.getUniformLocation(progFluid, "u_time"),
      resolution: gl.getUniformLocation(progFluid, "u_resolution"),
      scale: gl.getUniformLocation(progFluid, "u_scale"),
      offset: gl.getUniformLocation(progFluid, "u_offset"),
      grain: gl.getUniformLocation(progFluid, "u_grain"),
      speed: gl.getUniformLocation(progFluid, "u_speed"),
      flowmap: gl.getUniformLocation(progFluid, "u_flowmap"),
      distortBoost: gl.getUniformLocation(progFluid, "u_distortBoost"),
      swirlBoost: gl.getUniformLocation(progFluid, "u_swirlBoost"),
      glowIntensity: gl.getUniformLocation(progFluid, "u_glowIntensity"),
      glowColor1: gl.getUniformLocation(progFluid, "u_glowColor1"),
      glowColor2: gl.getUniformLocation(progFluid, "u_glowColor2"),
      glowColor3: gl.getUniformLocation(progFluid, "u_glowColor3"),
      c1: gl.getUniformLocation(progFluid, "u_c1"),
      c2: gl.getUniformLocation(progFluid, "u_c2"),
      c3: gl.getUniformLocation(progFluid, "u_c3"),
      c4: gl.getUniformLocation(progFluid, "u_c4"),
      c5: gl.getUniformLocation(progFluid, "u_c5"),
      lightPos: gl.getUniformLocation(progFluid, "u_lightPos"),
      lightCore: gl.getUniformLocation(progFluid, "u_lightCore"),
      lightHalo: gl.getUniformLocation(progFluid, "u_lightHalo"),
      vignette: gl.getUniformLocation(progFluid, "u_vignette"),
      bloomThreshold: gl.getUniformLocation(progFluid, "u_bloomThreshold"),
      bloomRange: gl.getUniformLocation(progFluid, "u_bloomRange"),
      bloomStrength: gl.getUniformLocation(progFluid, "u_bloomStrength")
    };

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    function bindAttrib(prog) {
      var loc = gl.getAttribLocation(prog, "a_position");
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }
    function makeTarget(w, h, data) {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo: fbo, tex: tex };
    }

    var W = 0, H = 0, wQ = 0, hQ = 0;
    var flip = false;
    var k = 1;
    function resizeAll() {
      /* DPR 每次重算：窗口缩放（125%/150%）会改 devicePixelRatio，
         沿用初值会把画布按错误倍率栅格化。 */
      k = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.round(canvas.clientWidth * k);
      H = Math.round(canvas.clientHeight * k);
      /* 画布还没布局（display:none、切主题瞬间被隐藏、窗口最小化）时 clientWidth
         是 0。这时去建 0x0 的 texture/framebuffer，之后每帧 drawArrays 都会报
         GL_INVALID_FRAMEBUFFER_OPERATION: Attachment has zero size —— 控制台里
         刷屏那几百条就是这么来的，而且会把 WebGL 上下文拖死。宁可先不建。 */
      if (!(W > 0 && H > 0)) {
        W = 0; H = 0; wQ = 0; hQ = 0;
        targetA = null; targetB = null;
        return;
      }
      canvas.width = W; canvas.height = H;
      wQ = Math.round(W / 4); hQ = Math.round(H / 4);
      var init = new Uint8Array(wQ * hQ * 4);
      for (var i = 0; i < wQ * hQ; i++) { init[4 * i] = 0; init[4 * i + 1] = 128; init[4 * i + 2] = 128; init[4 * i + 3] = 255; }
      targetA = makeTarget(wQ, hQ, init);
      targetB = makeTarget(wQ, hQ, init);
    }
    var targetA = null, targetB = null;
    resizeAll();
    /* 尺寸变化交给 ResizeObserver，省掉每帧的 clientWidth 读取（那是一次
       强制布局查询，144Hz 下三条循环叠加会持续踩样式/布局缓存）。 */
    var auroraDirty = false;
    var auroraTick = 0;
    if (typeof ResizeObserver === "function") {
      try {
        var auroraRO = new ResizeObserver(function () { auroraDirty = true; });
        auroraRO.observe(canvas);
        themeCleanup.push(function () { auroraRO.disconnect(); });
      } catch (roError) { /* 没有 RO 时窗口 resize 监听仍在，功能不受影响 */ }
    }

    var mouse = { x: 0.5, y: 0.5, smoothX: 0.5, smoothY: 0.5, vx: 0, vy: 0, svx: 0, svy: 0 };
    var useMouse = !reducedMotion && !coarse && !isWindows;
    function onMove(e) {
      /* v1.4.0：画布是 fixed inset:0 的全屏层，直接除以视口尺寸即可，
         不再每次 mousemove 都 getBoundingClientRect 触发布局读取。 */
      var rw = window.innerWidth || 1, rh = window.innerHeight || 1;
      mouse.x = e.clientX / rw;
      mouse.y = 1 - e.clientY / rh;
    }
    if (useMouse) window.addEventListener("mousemove", onMove, { passive: true });

    var start = performance.now();
    var running = true;
    var FRAME = prefersReducedMotion ? 1000 / 12 : 1000 / 30;

    function hex2rgb(hex) {
      var h = hex.replace("#", "");
      return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
    }

    function frame(now) {
      if (dsDisposed || !running) return false;
      var cfg = currentAuroraConfig();

      if (auroraDirty) { auroraDirty = false; resizeAll(); }
      /* 跨屏拖动会改 devicePixelRatio，但 CSS 尺寸不变、ResizeObserver 不触发；
         每 60 帧（约 2s）兜一次，避免换到高分屏后极光变糊。 */
      else if ((++auroraTick % 60) === 0 && Math.round(canvas.clientWidth * k) !== W) resizeAll();
      if (!targetA || !targetB || wQ < 1 || hQ < 1) {
        resizeAll();
        if (!targetA || !targetB || wQ < 1 || hQ < 1) return false;
      }
      if (dsAnimPaused(now)) return false;

      mouse.smoothX += (mouse.x - mouse.smoothX) * cfg.mouseSmoothing;
      mouse.smoothY += (mouse.y - mouse.smoothY) * cfg.mouseSmoothing;
      mouse.svx += ((mouse.x - mouse.smoothX) * 0.5 - mouse.svx) * cfg.mouseVelocity;
      mouse.svy += ((mouse.y - mouse.smoothY) * 0.5 - mouse.svy) * cfg.mouseVelocity;

      // --- flowmap pass（鼠标笔刷 → 低分辨率流场，双缓冲乒乓） ---
      var src = flip ? targetA : targetB;
      var dst = flip ? targetB : targetA;
      flip = !flip;
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
      gl.viewport(0, 0, wQ, hQ);
      gl.useProgram(progFlow);
      bindAttrib(progFlow);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform1i(uFlow.prev, 0);
      gl.uniform2f(uFlow.mouse, mouse.smoothX, mouse.smoothY);
      gl.uniform2f(uFlow.velocity, mouse.svx, mouse.svy);
      gl.uniform1f(uFlow.brushRadius, cfg.mouseRadius);
      gl.uniform1f(uFlow.brushStrength, useMouse ? cfg.mouseStrength : 0);
      gl.uniform1f(uFlow.decay, cfg.decay);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);

      // --- 渲染 ---
      var t = (performance.now() - start) * 0.001 * (cfg.speed / 100);
      if (cfg.type === "fluid") {
        gl.useProgram(progFluid);
        bindAttrib(progFluid);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, dst.tex);
        gl.uniform1i(uFluid.flowmap, 0);
        gl.uniform1f(uFluid.time, t);
        gl.uniform2f(uFluid.resolution, W, H);
        gl.uniform1f(uFluid.scale, cfg.scale);
        gl.uniform2f(uFluid.offset, cfg.offsetX / 100, cfg.offsetY / 100);
        gl.uniform1f(uFluid.grain, cfg.grain);
        gl.uniform1f(uFluid.distortBoost, cfg.distortBoost);
        gl.uniform1f(uFluid.swirlBoost, cfg.swirlBoost);
        var lx = cfg.lightX != null ? cfg.lightX : 0.89;
        var lf = useMouse && cfg.lightFollow != null ? cfg.lightFollow : 0;
        gl.uniform2f(uFluid.lightPos, lx + (mouse.smoothX - lx) * lf, cfg.lightY != null ? cfg.lightY : 0.46);
        gl.uniform1f(uFluid.lightCore, coarse ? 0 : (cfg.lightCore != null ? cfg.lightCore : 0.14));
        gl.uniform1f(uFluid.lightHalo, coarse ? 0 : (cfg.lightHalo != null ? cfg.lightHalo : 0.2));
        gl.uniform1f(uFluid.vignette, cfg.vignette != null ? cfg.vignette : 0.38);
        gl.uniform1f(uFluid.bloomThreshold, cfg.bloomThreshold != null ? cfg.bloomThreshold : 0.61);
        gl.uniform1f(uFluid.bloomRange, cfg.bloomRange != null ? cfg.bloomRange : 0.18);
        gl.uniform1f(uFluid.bloomStrength, cfg.bloomStrength != null ? cfg.bloomStrength : 0.4);
        gl.uniform1f(uFluid.glowIntensity, cfg.glowIntensity);
        var gc1 = hex2rgb(cfg.glowColors[0] || "#ffffff");
        var gc2 = hex2rgb(cfg.glowColors[1] || cfg.glowColors[0] || "#ffffff");
        var gc3 = hex2rgb(cfg.glowColors[2] || cfg.glowColors[0] || "#ffffff");
        gl.uniform3f(uFluid.glowColor1, gc1[0], gc1[1], gc1[2]);
        gl.uniform3f(uFluid.glowColor2, gc2[0], gc2[1], gc2[2]);
        gl.uniform3f(uFluid.glowColor3, gc3[0], gc3[1], gc3[2]);
        var cs = cfg.colors || [];
        for (var ci = 0; ci < 5; ci++) {
          var c = hex2rgb(cs[ci] || cs[cs.length - 1] || "#000000");
          gl.uniform3f([uFluid.c1, uFluid.c2, uFluid.c3, uFluid.c4, uFluid.c5][ci], c[0], c[1], c[2]);
        }
      } else {
        gl.useProgram(progPart);
        bindAttrib(progPart);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, dst.tex);
        gl.uniform1i(uPart.flowmap, 0);
        gl.uniform1f(uPart.time, t);
        gl.uniform1f(uPart.pixelRatio, window.devicePixelRatio || 1);
        gl.uniform2f(uPart.resolution, W, H);
        gl.uniform1f(uPart.scale, cfg.scale);
        gl.uniform1f(uPart.rotation, cfg.rotation / 90);
        gl.uniform2f(uPart.offset, cfg.offsetX / 100, cfg.offsetY / 100);
        var cols = cfg.colors || ["#2E58A4", "#D2E2EE", "#FFFFFF"];
        for (var pi = 0; pi < 5; pi++) {
          var pc = hex2rgb(cols[pi] || cols[cols.length - 1] || "#000000");
          gl.uniform4f([uPart.color1, uPart.color2, uPart.color3, uPart.color4, uPart.color5][pi], pc[0], pc[1], pc[2], 1);
        }
        gl.uniform1f(uPart.colorCount, cols.length);
        gl.uniform1f(uPart.proportion, cfg.proportion / 100);
        gl.uniform1f(uPart.softness, cfg.softness / 100);
        gl.uniform1f(uPart.shape, 0);
        gl.uniform1f(uPart.shapeScale, cfg.shapeScale / 100);
        gl.uniform1f(uPart.distortion, cfg.distortion / 100);
        gl.uniform1f(uPart.swirl, cfg.swirl / 50);
        gl.uniform1f(uPart.swirlIterations, cfg.swirlIterations);
        gl.uniform1f(uPart.distortBoost, cfg.distortBoost);
        gl.uniform1f(uPart.noiseBoost, cfg.noiseBoost);
        gl.uniform1f(uPart.swirlBoost, cfg.swirlBoost);
        gl.uniform1f(uPart.glowIntensity, cfg.glowIntensity);
        var pc1 = hex2rgb(cfg.glowColors[0] || "#ffffff");
        var pc2 = hex2rgb(cfg.glowColors[1] || cfg.glowColors[0] || "#ffffff");
        var pc3 = hex2rgb(cfg.glowColors[2] || cfg.glowColors[0] || "#ffffff");
        gl.uniform3f(uPart.glowColor1, pc1[0], pc1[1], pc1[2]);
        gl.uniform3f(uPart.glowColor2, pc2[0], pc2[1], pc2[2]);
        gl.uniform3f(uPart.glowColor3, pc3[0], pc3[1], pc3[2]);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    }

    /* 帧率：浅色主题的「琉璃光感」全部来自这一层的粒子辉光，一旦停帧就只剩
       一条死渐变（实测两帧 diff 恒为 0，顶部 200px 内 stddev 不到 13）。
       所以「减少动态效果」只把帧率降到 12fps，而不是画一帧就停 —— 深色主题
       这层本来就是 opacity:0，降帧不影响观感。 */
    var auroraTask = animPumpAdd({ id: "aurora", interval: FRAME, draw: frame });
    function onAuroraResize() { if (!dsDisposed) resizeAll(); }
    window.addEventListener("resize", onAuroraResize, { passive: true });
    themeCleanup.push(function () {
      running = false;
      animPumpRemove(auroraTask);
      if (useMouse) window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onAuroraResize);
    });
  }

  /* ------------------------------------------------------------------ *
   * 粒子化鲸鱼引擎（官方移植：HeroDigitileR3F → 原生 WebGL2）
   * 源码取自官网 harness 页懒加载 chunk 776（未进缓存，已从官网抓取）：
   *   - 粒子位置：官方算法从 hero-whale.svg 像素亮度采样（60x60，边缘保留）
   *   - 顶点/片元 shader：官方 GLSL 逐字移植（three.js 矩阵替换为原生 uniform）
   *   - 交互：鼠标扭曲粒子（radius/strength/decay/distort）、光线跟随鼠标
   *     （lightParams.followX）、入场组装动画、松散漂移、游泳波动
   *   - 参数：DIGITILE_LIGHT_DEFAULTS / DIGITILE_MOUSE_DEFAULTS 与官方一致
   * ------------------------------------------------------------------ */
  // 官方鲸鱼纹理（hero-whale.svg，抓自 https://www.deepseek.com/harness/images/hero-whale.svg）
  var WHALE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="18" viewBox="0 0 24 18" fill="none"><path d="M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033C16.1121 6.30383 15.5611 5.90931 15.074 5.4328C14.2475 4.63328 13.5 3.75075 12.568 3.05973C12.349 2.89822 12.13 2.74822 11.9034 2.60522C10.9524 1.68169 12.028 0.923165 12.277 0.833162C12.5375 0.739159 12.3675 0.41615 11.5259 0.42015C10.6844 0.42365 9.91439 0.705658 8.93286 1.08117C8.78935 1.13767 8.63835 1.17867 8.48384 1.21267C7.59332 1.04367 6.66829 1.00617 5.70226 1.11517C3.88321 1.31768 2.43016 2.1777 1.36213 3.64575C0.0790928 5.4103 -0.222916 7.41536 0.146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018ZM11.1749 14.4736C9.15936 12.889 8.18184 12.3675 7.77832 12.39C7.40081 12.4125 7.46881 12.8445 7.55182 13.126C7.63882 13.404 7.75182 13.5955 7.91033 13.8396C8.01983 14.0011 8.09533 14.2411 7.80083 14.4216C7.15181 14.8231 6.02327 14.2866 5.97027 14.2601C4.65673 13.4865 3.5587 12.4655 2.78467 11.069C2.03715 9.72493 1.60314 8.28289 1.53164 6.74384C1.51264 6.37233 1.62214 6.24082 1.99215 6.17332C2.47916 6.08332 2.98118 6.06432 3.46769 6.13582C5.52476 6.43633 7.27581 7.35586 8.74385 8.8129C9.58188 9.64243 10.2159 10.634 10.8689 11.6025C11.5634 12.631 12.3105 13.611 13.262 14.4146C13.598 14.6961 13.866 14.9101 14.1225 15.0681C13.349 15.1546 12.058 15.1731 11.1749 14.4746V14.4736ZM12.141 8.25988C12.141 8.09488 12.273 7.96338 12.439 7.96338C12.4765 7.96338 12.5105 7.97088 12.541 7.98188C12.5825 7.99688 12.6205 8.01938 12.6505 8.05338C12.7035 8.10588 12.7335 8.18088 12.7335 8.25988C12.7335 8.42489 12.6015 8.55639 12.4355 8.55639C12.2695 8.55639 12.141 8.42489 12.141 8.25988ZM15.1415 9.79893C14.949 9.87793 14.7565 9.94544 14.5715 9.95294C14.2845 9.96794 13.9715 9.85143 13.8015 9.70893C13.5375 9.48742 13.3485 9.36342 13.2695 8.97691C13.2355 8.8119 13.2545 8.55639 13.2845 8.40989C13.3525 8.09438 13.277 7.89187 13.0545 7.70787C12.8735 7.55786 12.643 7.51636 12.39 7.51636C12.2955 7.51636 12.209 7.47486 12.1445 7.44136C12.039 7.38886 11.9519 7.25735 12.035 7.09585C12.0615 7.04335 12.19 6.91584 12.22 6.89334C12.5635 6.69784 12.9595 6.76184 13.326 6.90834C13.6655 7.04735 13.9225 7.30236 14.292 7.66287C14.6695 8.09838 14.7375 8.21838 14.9525 8.54539C15.1225 8.8009 15.277 9.06341 15.3831 9.36392C15.4471 9.55142 15.3641 9.70493 15.1415 9.79893Z" fill="#FFFFFF"/></svg>';
  var WHALE_SRC = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(WHALE_SVG);
  // 官方参数（chunk 776 源码常量，fish 变体：shadeMin .2 / shadeMax .4*2.79）——原值，未调参
  /* 官方参数是给官网那个更大场景的：光源 (4.5,5.5,3)、range 14、shadeMin .2
     搬到窗口尺寸的鲸鱼上时，大部分粒子离光源 >11 单位 —— lit 趋近 0，
     折出来的 vLight ~0.23、alpha ~0.12，画面上几乎看不见（实测亮度 21 vs 背景 21）。
     这里把光源移到鲸鱼中心附近、range 放大到覆盖整只鲸鱼、shadeMin 抬高，
     并加强鼠标跟随幅度，保证默认状态下鲸鱼清晰、鼠标交互明显。 */
  var LIGHT_DEFAULTS = { x: 0.0, y: 0.8, z: 3.2, range: 12, shadeMin: 0.5, shadeMax: 1.7, followX: 0.55 };
  var MOUSE_DEFAULTS = { radius: 4.9, strength: 0.8, decay: 0.2, distort: 5 };
  var WAVE_DEFAULTS = { speed: 1.5, amount: 0.06 };

  function sampleWhalePixels(img) {
    var T = 60;
    var c = document.createElement("canvas");
    c.width = T; c.height = T;
    var a = c.getContext("2d");
    a.fillStyle = "#000"; a.fillRect(0, 0, T, T);
    var r = Math.min(T / img.width, T / img.height);
    var o = img.width * r, s = img.height * r;
    a.drawImage(img, (T - o) / 2, (T - s) / 2, o, s);
    var d = a.getImageData(0, 0, T, T);
    var lum = new Float32Array(T * T);
    for (var i = 0; i < T * T; i++) lum[i] = (0.299 * d.data[4*i] + 0.587 * d.data[4*i+1] + 0.114 * d.data[4*i+2]) / 255;
    var positions = [], scattered = [], opacities = [], edges = [];
    var half = T / 2;
    function isEdge(x, y) {
      for (var yy = -2; yy <= 2; yy++) for (var xx = -2; xx <= 2; xx++) {
        if (xx === 0 && yy === 0) continue;
        var nx = x + xx, ny = y + yy;
        if (nx < 0 || ny < 0 || nx >= T || ny >= T) continue;
        if (lum[ny * T + nx] > 0.2) return false;
      }
      return true;
    }
    for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
      var l = lum[y * T + x];
      if (l > 0.2 && !isEdge(x, y)) {
        positions.push((x - half) * 0.15, (half - y) * 0.15, 0);
        opacities.push(l);
        var ec = 0;
        for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) {
          if (xx === 0 && yy === 0) continue;
          var nx = x + xx, ny = y + yy;
          if (nx < 0 || ny < 0 || nx >= T || ny >= T || lum[ny * T + nx] <= 0.2) ec++;
        }
        edges.push(ec / 8);
        var phi = Math.random() * Math.PI * 2;
        var th = Math.acos(2 * Math.random() - 1);
        var rad = 3 * (0.4 + 0.6 * Math.random());
        scattered.push(Math.sin(th) * Math.cos(phi) * rad, Math.sin(th) * Math.sin(phi) * rad, Math.cos(th) * rad * 0.5);
      }
    }
    return {
      positions: new Float32Array(positions),
      scatteredPositions: new Float32Array(scattered),
      opacities: new Float32Array(opacities),
      edges: new Float32Array(edges),
      count: positions.length / 3
    };
  }

  // ---- 官方 shader（GLSL 逐字移植，three.js 内建矩阵换为原生 uniform） ----
  var WHALE_VS = "#version 300 es\n" +
    "precision highp float;\n" +
    "in vec3 position;\n" +
    "in float aOpacity;\n" +
    "in float aIndex;\n" +
    "in float aEdge;\n" +
    "in vec3 aScattered;\n" +
    "in vec3 aCenter;\n" +
    "in float aScale;\n" +
    "uniform float uTime;\n" +
    "uniform float uWaveSpeed;\n" +
    "uniform float uWaveAmount;\n" +
    "uniform vec2 uMouse;\n" +
    "uniform float uMouseRadius;\n" +
    "uniform float uMouseStrength;\n" +
    "uniform float uMouseDistort;\n" +
    "uniform float uAssembly;\n" +
    "uniform float uLoose;\n" +
    "uniform float uScatter;\n" +
    "uniform vec3 uLightPos;\n" +
    "uniform float uLightRange;\n" +
    "uniform float uShadeMin;\n" +
    "uniform float uShadeMax;\n" +
    "uniform mat4 uModel;\n" +
    "uniform mat4 uView;\n" +
    "uniform mat4 uProj;\n" +
    "uniform float uPointScale;\n" +
    "out float vOpacity;\n" +
    "out vec3 vWorldPos;\n" +
    "out float vAssembly;\n" +
    "out float vLight;\n" +
    "void main() {\n" +
    "  vOpacity = aOpacity;\n" +
    "  vAssembly = uAssembly;\n" +
    "  vec3 targetCenter = aCenter;\n" +
    "  vec3 localOffset = position * aScale;\n" +
    "  vec3 scatteredCenter = aScattered;\n" +
    "  float assembly = smoothstep(0.0, 1.0, uAssembly);\n" +
    "  vec3 center = mix(scatteredCenter, targetCenter, assembly);\n" +
    "  vec3 pos = center + localOffset;\n" +
    "  vWorldPos = center;\n" +
    "  float loose = uLoose * mix(0.25, 1.0, aEdge) * assembly;\n" +
    "  if (loose > 0.001) {\n" +
    "    vec3 jitter = vec3(\n" +
    "      fract(sin(aIndex * 12.9898) * 43758.5453) - 0.5,\n" +
    "      fract(sin(aIndex * 78.2330) * 12543.1230) - 0.5,\n" +
    "      fract(sin(aIndex * 39.4250) * 26711.7700) - 0.5\n" +
    "    );\n" +
    "    pos += jitter * 0.05 * loose;\n" +
    "    pos.x += sin(uTime * 0.50 + aIndex * 0.53) * 0.06 * loose;\n" +
    "    pos.y += cos(uTime * 0.42 + aIndex * 0.71) * 0.06 * loose;\n" +
    "    pos.z += sin(uTime * 0.36 + aIndex * 0.91) * 0.08 * loose;\n" +
    "    float tail = smoothstep(0.5, 4.5, targetCenter.x) * uLoose * assembly;\n" +
    "    pos.y += sin(uTime * 1.1 - targetCenter.x * 0.7) * 0.1 * tail;\n" +
    "    pos.z += cos(uTime * 0.9 - targetCenter.x * 0.55) * 0.06 * tail;\n" +
    "  }\n" +
    "  if (uScatter > 0.001) {\n" +
    "    float disperse = uScatter * mix(0.5, 1.0, aEdge);\n" +
    "    pos += (scatteredCenter - center) * disperse;\n" +
    "    pos.z += sin(uTime * 0.6 + aIndex * 0.3) * disperse * 0.6;\n" +
    "  }\n" +
    "  if (assembly > 0.95) {\n" +
    "    float effectStrength = (assembly - 0.95) * 20.0;\n" +
    "    float dist = length(center.xy);\n" +
    "    float waveFade = smoothstep(0.0, 3.0, dist);\n" +
    "    float wave = sin(dist * 3.0 - uTime * uWaveSpeed) * uWaveAmount * effectStrength * waveFade;\n" +
    "    pos.z += wave;\n" +
    "  }\n" +
    "  if (assembly > 0.8) {\n" +
    "    float mouseEffect = (assembly - 0.8) * 5.0;\n" +
    "    vec2 toMouse = center.xy - uMouse;\n" +
    "    float mouseDist = length(toMouse);\n" +
    "    if (mouseDist < uMouseRadius && mouseDist > 0.001) {\n" +
    "      float t = 1.0 - mouseDist / uMouseRadius;\n" +
    "      float force = t * t * t * mouseEffect * uMouseStrength;\n" +
    "      vec2 radialDir = toMouse / mouseDist;\n" +
    "      float noiseAngle = sin(aIndex * 0.37 + uTime * 0.5) * uMouseDistort;\n" +
    "      float ca = cos(noiseAngle);\n" +
    "      float sa = sin(noiseAngle);\n" +
    "      vec2 pushDir = vec2(radialDir.x * ca - radialDir.y * sa, radialDir.x * sa + radialDir.y * ca);\n" +
    "      pos.xy += pushDir * force * 2.0;\n" +
    "      pos.z += sin(aIndex * 1.7 + uTime) * force * 0.8;\n" +
    "    }\n" +
    "  }\n" +
    "  if (assembly < 0.9) {\n" +
    "    float scatter = smoothstep(0.9, 0.0, assembly);\n" +
    "    pos.x += sin(uTime * 0.5 + aIndex * 0.1) * 0.2 * scatter;\n" +
    "    pos.y += cos(uTime * 0.4 + aIndex * 0.07) * 0.2 * scatter;\n" +
    "    pos.z += sin(uTime * 0.3 + aIndex * 0.13) * 0.15 * scatter;\n" +
    "  }\n" +
    "  vec4 worldPos = uModel * vec4(pos, 1.0);\n" +
    "  float lightDist = distance(worldPos.xyz, uLightPos);\n" +
    "  float lit = clamp(1.0 - lightDist / uLightRange, 0.0, 1.0);\n" +
    "  vLight = mix(uShadeMin, uShadeMax, lit * lit);\n" +
    "  vec4 mvPosition = uView * uModel * vec4(pos, 1.0);\n" +
    "  gl_PointSize = max(3.0, uPointScale * aScale);\n" +
    "  gl_Position = uProj * mvPosition;\n" +
    "}\n";

  var WHALE_FS = "#version 300 es\n" +
    "precision highp float;\n" +
    "in float vOpacity;\n" +
    "in vec3 vWorldPos;\n" +
    "in float vAssembly;\n" +
    "in float vLight;\n" +
    "uniform float uTime;\n" +
    "uniform vec3 uColor;\n" +
    "out vec4 fragColor;\n" +
    "void main() {\n" +
    "  float dist = length(vWorldPos.xy);\n" +
    "  float glow = smoothstep(8.0, 0.0, dist) * 0.3 * vAssembly;\n" +
    "  float baseAlpha = mix(0.55, 0.9, vAssembly);\n" +
    "  float alpha = vOpacity * (baseAlpha + glow);\n" +
    "  float shimmer = sin(uTime * 1.5 + vWorldPos.x * 5.0 + vWorldPos.y * 3.0) * 0.1 + 0.9;\n" +
    "  alpha *= shimmer * min(vLight, 1.0);\n" +
    "  vec3 color = (uColor + glow * vec3(0.2, 0.3, 0.5)) * vLight;\n" +
    "  color = mix(color, color * vec3(1.07, 1.02, 0.94), clamp(vLight - 1.0, 0.0, 1.0));\n" +
    "  fragColor = vec4(color, alpha);\n" +
    "}\n";

  // ---- 4x4 矩阵工具（列主序，与 WebGL uniform 一致） ----
  function m4Identity() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
  function m4Mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      o[c*4+r] = a[0*4+r]*b[c*4+0] + a[1*4+r]*b[c*4+1] + a[2*4+r]*b[c*4+2] + a[3*4+r]*b[c*4+3];
    }
    return o;
  }
  function m4Translation(tx, ty, tz) {
    var m = m4Identity(); m[12] = tx; m[13] = ty; m[14] = tz; return m;
  }
  function m4RotationX(a) { var c = Math.cos(a), s = Math.sin(a); var m = m4Identity(); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
  function m4RotationY(a) { var c = Math.cos(a), s = Math.sin(a); var m = m4Identity(); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
  function m4RotationZ(a) { var c = Math.cos(a), s = Math.sin(a); var m = m4Identity(); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
  function m4Scale(s) { var m = m4Identity(); m[0] = s; m[5] = s; m[10] = s; return m; }
  function m4Perspective(fovY, aspect, near, far) {
    var f = 1 / Math.tan(fovY / 2), nf = 1 / (near - far);
    return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
  }
  function m4Inverse(m) {
    var o = new Float32Array(16);
    var i = new Float32Array([m[0],m[4],m[8],m[12], m[1],m[5],m[9],m[13], m[2],m[6],m[10],m[14], m[3],m[7],m[11],m[15]]);
    var d = 1 / (i[0]*i[5]*i[10]*i[15] - i[0]*i[5]*i[11]*i[14] - i[0]*i[9]*i[6]*i[15] + i[0]*i[9]*i[7]*i[14] +
                i[0]*i[13]*i[6]*i[11] - i[0]*i[13]*i[7]*i[10] - i[4]*i[1]*i[10]*i[15] + i[4]*i[1]*i[11]*i[14] +
                i[4]*i[9]*i[2]*i[15] - i[4]*i[9]*i[3]*i[14] - i[4]*i[13]*i[2]*i[11] + i[4]*i[13]*i[3]*i[10] +
                i[8]*i[1]*i[6]*i[15] - i[8]*i[1]*i[7]*i[14] - i[8]*i[5]*i[2]*i[15] + i[8]*i[5]*i[3]*i[14] +
                i[8]*i[13]*i[2]*i[7] - i[8]*i[13]*i[3]*i[6] - i[12]*i[1]*i[6]*i[11] + i[12]*i[1]*i[7]*i[10] +
                i[12]*i[5]*i[2]*i[11] - i[12]*i[5]*i[3]*i[10] - i[12]*i[9]*i[2]*i[7] + i[12]*i[9]*i[3]*i[6]);
    o[0] = (i[5]*i[10]*i[15] - i[5]*i[11]*i[14] - i[9]*i[6]*i[15] + i[9]*i[7]*i[14] + i[13]*i[6]*i[11] - i[13]*i[7]*i[10]) * d;
    o[4] = (-i[4]*i[10]*i[15] + i[4]*i[11]*i[14] + i[8]*i[6]*i[15] - i[8]*i[7]*i[14] - i[12]*i[6]*i[11] + i[12]*i[7]*i[10]) * d;
    o[8] = (i[4]*i[9]*i[15] - i[4]*i[11]*i[13] - i[8]*i[5]*i[15] + i[8]*i[7]*i[13] + i[12]*i[5]*i[11] - i[12]*i[9]*i[7]) * d;
    o[12] = (-i[4]*i[9]*i[14] + i[4]*i[10]*i[13] + i[8]*i[5]*i[14] - i[8]*i[6]*i[13] - i[12]*i[5]*i[10] + i[12]*i[9]*i[6]) * d;
    o[1] = (-i[1]*i[10]*i[15] + i[1]*i[11]*i[14] + i[9]*i[2]*i[15] - i[9]*i[3]*i[14] - i[13]*i[2]*i[11] + i[13]*i[3]*i[10]) * d;
    o[5] = (i[0]*i[10]*i[15] - i[0]*i[11]*i[14] - i[8]*i[2]*i[15] + i[8]*i[3]*i[14] + i[12]*i[2]*i[11] - i[12]*i[3]*i[10]) * d;
    o[9] = (-i[0]*i[9]*i[15] + i[0]*i[11]*i[13] + i[8]*i[1]*i[15] - i[8]*i[3]*i[13] - i[12]*i[1]*i[11] + i[12]*i[9]*i[3]) * d;
    o[13] = (i[0]*i[9]*i[14] - i[0]*i[10]*i[13] - i[8]*i[1]*i[14] + i[8]*i[2]*i[13] + i[12]*i[1]*i[10] - i[12]*i[9]*i[2]) * d;
    o[2] = (i[1]*i[6]*i[15] - i[1]*i[7]*i[14] - i[5]*i[2]*i[15] + i[5]*i[3]*i[14] + i[13]*i[2]*i[7] - i[13]*i[3]*i[6]) * d;
    o[6] = (-i[0]*i[6]*i[15] + i[0]*i[7]*i[14] + i[4]*i[2]*i[15] - i[4]*i[3]*i[14] - i[12]*i[2]*i[7] + i[12]*i[3]*i[6]) * d;
    o[10] = (i[0]*i[5]*i[15] - i[0]*i[7]*i[13] - i[4]*i[1]*i[15] + i[4]*i[3]*i[13] + i[12]*i[1]*i[7] - i[12]*i[5]*i[3]) * d;
    o[14] = (-i[0]*i[5]*i[14] + i[0]*i[6]*i[13] + i[4]*i[1]*i[14] - i[4]*i[2]*i[13] - i[12]*i[1]*i[6] + i[12]*i[5]*i[2]) * d;
    o[3] = (-i[1]*i[6]*i[11] + i[1]*i[7]*i[10] + i[5]*i[2]*i[11] - i[5]*i[3]*i[10] - i[9]*i[2]*i[7] + i[9]*i[3]*i[6]) * d;
    o[7] = (i[0]*i[6]*i[11] - i[0]*i[7]*i[10] - i[4]*i[2]*i[11] + i[4]*i[3]*i[10] + i[8]*i[2]*i[7] - i[8]*i[3]*i[6]) * d;
    o[11] = (-i[0]*i[5]*i[11] + i[0]*i[7]*i[9] + i[4]*i[1]*i[11] - i[4]*i[3]*i[9] - i[8]*i[1]*i[7] + i[8]*i[5]*i[3]) * d;
    o[15] = (i[0]*i[5]*i[10] - i[0]*i[6]*i[9] - i[4]*i[1]*i[10] + i[4]*i[2]*i[9] + i[8]*i[1]*i[6] - i[8]*i[5]*i[2]) * d;
    return o;
  }

  function startWhale() {
    var canvas = whaleCanvas;
    // premultipliedAlpha:true —— three.js WebGLRenderer 官方默认值，
    // 与官网 R3F 渲染管线一致（gl: {alpha:true, antialias:true}）
    var gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
    canvas.__dsGL = gl;   /* 供 __dshDsDispose 释放上下文 */
    if (!gl) { canvas.dataset.state = "no-webgl2"; return; }
    diag.whaleGL = true;
    var img = new Image();
    img.onload = function () {
      if (dsDisposed) return;
      var data;
      try { data = sampleWhalePixels(img); } catch (e) { canvas.dataset.state = "sample-fail"; return; }
      if (!data || data.count === 0) { canvas.dataset.state = "sample-empty"; return; }
      canvas.dataset.count = data.count;
      initWhaleGL(gl, canvas, data);
    };
    img.onerror = function () { if (!dsDisposed) canvas.dataset.state = "img-fail"; };
    img.src = WHALE_SRC;
    themeCleanup.push(function () { img.onload = null; img.onerror = null; });
  }

  function initWhaleGL(gl, canvas, data) {
    function compile(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        if (typeof console !== "undefined") console.error("whale shader:", gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, WHALE_VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, WHALE_FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.dataset.state = "link-fail";
      diag.whaleProgs = "link-fail";
      return;
    }
    canvas.dataset.state = "shader-ok";
    diag.whaleProgs = "ok";
    gl.useProgram(prog);

    function buf(attr, arr, size) {
      var loc = gl.getAttribLocation(prog, attr);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }
    buf("aCenter", data.positions, 3);
    buf("aScattered", data.scatteredPositions, 3);
    buf("aOpacity", data.opacities, 1);
    buf("aEdge", data.edges, 1);
    var idx = new Float32Array(data.count);
    for (var i = 0; i < data.count; i++) idx[i] = i;
    buf("aIndex", idx, 1);
    // 官方实例缩放：s = .5 + 1*Math.random()（0.5–1.5）——粒子大小有变化，
    // 大粒子呈现小方块，是官方鲸鱼层次感的关键（chunk 776 源码原逻辑）
    var scaleArr = new Float32Array(data.count);
    for (var i2 = 0; i2 < data.count; i2++) scaleArr[i2] = 0.5 + 1 * Math.random();
    buf("aScale", scaleArr, 1);
    // position 属性默认 (0,0,0,1) —— 官方 BoxGeometry 的局部偏移对点精灵为 0

    var u = {};
    ["uTime","uWaveSpeed","uWaveAmount","uMouse","uMouseRadius","uMouseStrength","uMouseDistort",
     "uAssembly","uLoose","uScatter","uLightPos","uLightRange","uShadeMin","uShadeMax",
     "uModel","uView","uProj","uPointScale","uColor"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // three.js AdditiveBlending
    gl.disable(gl.DEPTH_TEST);

    // 鼠标状态机（官方：mouseActive / mouseHasMoved）
    var mouse = { x: 0, y: 0, active: false, hasMoved: false };
    function onMove(e) {
      mouse.active = true;
      mouse.hasMoved = true;
      var w = window.innerWidth || 1, h = window.innerHeight || 1;
      mouse.x = (e.clientX / w) * 2 - 1;
      mouse.y = -((e.clientY / h) * 2 - 1);
    }
    function onLeave() { mouse.active = false; }
    function onVis() { if (document.hidden) mouse.active = false; }
    if (!reducedMotion) {
      window.addEventListener("mousemove", onMove, { passive: true });
      window.addEventListener("mouseleave", onLeave);
      document.addEventListener("visibilitychange", onVis);
    }

    var start = performance.now();
    var last = 0;
    var FRAME = 1000 / 30;
    var strength = 0;
    var b = { x: 0, y: 0 };
    var FOV = 50 * Math.PI / 180;
    // 相机距离：官方 18 → 15（18/15 = 1.2），鲸鱼整体等比放大 1.2 倍
    var CAM_DIST = 15;
    var HALF_H = Math.tan(FOV / 2) * CAM_DIST; // viewport（z=0 平面）半高
    var view = m4Translation(0, 0, -15);

    function resize() {
      var w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    resize();
    /* 同极光：尺寸变化用 ResizeObserver 打脏标记，帧内只比 canvas 字段。 */
    var whaleDirty = false;
    var whaleTick = 0;
    if (typeof ResizeObserver === "function") {
      try {
        var whaleRO = new ResizeObserver(function () { whaleDirty = true; });
        whaleRO.observe(canvas);
        themeCleanup.push(function () { whaleRO.disconnect(); });
      } catch (roError) { /* ignore */ }
    }
    function onWhaleResize() { if (!dsDisposed) whaleDirty = true; }
    window.addEventListener("resize", onWhaleResize, { passive: true });

    function frame(now) {
      if (dsDisposed) return false;
      if (dsAnimPaused(now)) return false;
      if (whaleLayer.style.display === "none") return false;
      var dt = Math.min(0.5, (now - last) / 1000);
      last = now - (now - last) % FRAME;

      if (whaleDirty) { whaleDirty = false; resize(); }
      /* 跨屏（DPR 变化但尺寸不变）每 60 帧兜一次 */
      else if ((++whaleTick % 60) === 0 &&
               Math.round((canvas.clientWidth || 1) * Math.min(window.devicePixelRatio || 1, 1.5)) !== canvas.width) resize();

      var elapsed = (now - start) / 1000;
      var L = Math.max(0, Math.min(1, (elapsed - 0.3) / 2.5));
      var D = 1 - Math.pow(1 - L, 3); // 官方 easeOutCubic 组装
      var E = 0; // 固定背景无滚动分散

      // 官方 group 变换（fish：spin=false）
      var rotZ = elapsed * ((1 - D) * 0.3) + 0.04 * Math.sin(0.25 * elapsed);
      var rotX = 0.05 * Math.sin(0.08 * elapsed * 0.7);
      var rotY = 0.1 * Math.sin(0.08 * elapsed);
      var posY = 0.15 * Math.sin(0.4 * elapsed);
      var scale = 0.75 + 0.25 * D;
      var model = m4Mul(m4Mul(m4Translation(0, posY, 0),
        m4Mul(m4RotationZ(rotZ), m4Mul(m4RotationY(rotY), m4RotationX(rotX)))), m4Scale(scale));

      var aspect = canvas.width / canvas.height;
      var proj = m4Perspective(FOV, aspect, 0.1, 100);
      gl.uniformMatrix4fv(u.uModel, false, model);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniformMatrix4fv(u.uProj, false, proj);
      gl.uniform1f(u.uTime, elapsed);
      gl.uniform1f(u.uWaveSpeed, WAVE_DEFAULTS.speed);
      gl.uniform1f(u.uWaveAmount, WAVE_DEFAULTS.amount);
      gl.uniform1f(u.uAssembly, D);
      gl.uniform1f(u.uLoose, 1);
      gl.uniform1f(u.uScatter, 0);
      gl.uniform1f(u.uMouseRadius, MOUSE_DEFAULTS.radius);
      gl.uniform1f(u.uMouseDistort, MOUSE_DEFAULTS.distort);
      // 鼠标强度：官方以 (1-0.05^dt) 插值
      var target = mouse.active ? MOUSE_DEFAULTS.strength : 0;
      strength += (target - strength) * (1 - Math.pow(0.05, dt));
      gl.uniform1f(u.uMouseStrength, strength);
      // 光线：官方 lightParams.followX —— light.x 跟随鼠标世界坐标
      var halfW = HALF_H * aspect;
      gl.uniform3f(u.uLightPos, LIGHT_DEFAULTS.x + mouse.x * halfW * LIGHT_DEFAULTS.followX, LIGHT_DEFAULTS.y, LIGHT_DEFAULTS.z);
      gl.uniform1f(u.uLightRange, LIGHT_DEFAULTS.range);
      /* 浅色底上的白色粒子没有 additive 加成，官方 0.5/1.7 的明暗区间在这里
         只能得到极淡的灰白；抬高下界让它直接落到接近纯白，才能看清鲸鱼剪影。 */
      gl.uniform1f(u.uShadeMin, state.dark ? LIGHT_DEFAULTS.shadeMin : 1.25);
      gl.uniform1f(u.uShadeMax, state.dark ? LIGHT_DEFAULTS.shadeMax : 1.9);
      // uMouse：屏幕鼠标 → 世界(z=0) → 组局部空间（官方 matrixWorld 逆变换）
      if (mouse.hasMoved) {
        var wx = mouse.x * halfW, wy = mouse.y * HALF_H;
        if (strength < 0.01) { b.x = wx; b.y = wy; }
        else { b.x += (wx - b.x) * MOUSE_DEFAULTS.decay; b.y += (wy - b.y) * MOUSE_DEFAULTS.decay; }
      }
      var inv = m4Inverse(model);
      var ux = inv[0]*b.x + inv[4]*b.y + inv[12];
      var uy = inv[1]*b.x + inv[5]*b.y + inv[13];
      gl.uniform2f(u.uMouse, ux, uy);
      // 颜色：官方 uColor = (.75P, .8P, .9P)，P = D*max(0,1-1.5E)
      // 两种主题都用作者原设计的白色粒子：深色靠 additive 发光，浅色靠
      // normal 合成压在中蓝 hero 渐变上（官网首页的白鲸就是这样浮在蓝色上的）。
      if (state.dark) {
        gl.uniform3f(u.uColor, 0.92 * D, 0.96 * D, 1.0 * D);
      } else {
        gl.uniform3f(u.uColor, 0.97 * D, 0.98 * D, 1.0 * D);
      }
      // 点尺寸：官方 BoxGeometry 0.06 单位 × 实例缩放 × 组缩放
      // 浅色底上需要更大的点才看得清（深色有 screen 混合加成）
      gl.uniform1f(u.uPointScale, (state.dark ? 0.06 : 0.095) * scale * (canvas.height / (2 * HALF_H)));

      /* 混合模式必须随主题切换：深色用 additive（加亮发光），
         浅色底上加亮等于看不见 —— 必须换成普通 alpha 混合，深蓝粒子才能真正压暗背景。 */
      if (state.dark) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      } else {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, data.count);
      return true;
    }

    var whaleTask = null;
    if (reducedMotion) {
      start = performance.now() - 30000; // 组装动画已完成的状态下绘制单帧
      last = 0;
      frame(performance.now());
    } else {
      whaleTask = animPumpAdd({
        id: "whale", interval: FRAME, draw: frame,
        onResume: function (now) { last = now; }
      });
    }
    themeCleanup.push(function () {
      animPumpRemove(whaleTask);
      window.removeEventListener("resize", onWhaleResize);
      if (!reducedMotion) {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseleave", onLeave);
        document.removeEventListener("visibilitychange", onVis);
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 浅色专属「鲸跃云澜」点击触发：官方原生优先，自研 2D canvas 作为兼容回退
   *   - 宿主提供可见的官方 canvas[data-home-whale] 时不启动自研画布，点击仍由
   *     官方自己的监听播放点阵 / 代码两轮；本插件只以 CSS 染色和提亮（见上方规则）。
   *   - 宿主没有官方画布（旧版或上游结构变动）时，自研版本按原样接管，能力不倒退；
   *     它只在点击且确认没有原生画布后才创建，因此不会产生两层叠加或双重帧循环。
   *   - 只在浅色主题的空白首页生效：点击主区域空白处，在背景里跃起一条鲸鱼；
   *   - 第一次是点阵，之后每次点击在点阵 / 代码字符之间交替，单次 5.7 秒；
   *   - 不替换现有蓝 hero、极光、白色粒子鲸鱼：跃起时白鲸暂时让出台面，结束后恢复；
   *   - 鲸形取自皮肤自带的 WHALE_SVG（官方首页公开的 24×18 鱼标矢量）当场栅格化；
   *     点阵与代码填充均由本文件实时绘制，不复制官方演示视频采样图集；
   *   - 播放中忽略再次点击；切深色、减少动态效果、卸载时立即停表并清干净资源；
   *   - 空闲时没有帧循环或画布；原生大鲸用一条轻量定时器周期重播（首轮约 1.8s，
   *     此后约每 9s 一轮），自研回退仍只在点击后创建并在结束后移除。
   * ------------------------------------------------------------------ */
  /* 官方 DSH home-whale 的 137 帧 WebP 图集（192×108/格，12 列，24fps，单次 5700ms）。
     随客户端内嵌，避免会话叠鲸依赖外网或本机路径。只作为会话叠层的素材，
     宿主的首页 canvas[data-home-whale] 仍由官方自己加载、调度和绘制。 */
  var OFFICIAL_WHALE_ATLAS_URL = "data:image/webp;base64,UklGRhDjAgBXRUJQVlA4TAPjAgAv/8hDAT/kRNveMIlMHHOrjCwSx+RkJZIdAQlXmePBMQdysnIS2cnIyMr+nks4rbVtSG78/vbT+EdgBUYwarManU1GIBI1Eol/lMYXY/6rMM797zlbuq2z4jHSxlF2Eh/mnSQGgSZxZ5M7ivPCd2PoG6EgrB3DpCbA+GUpEtcAKBl0CQUAv0s+Id1GALS0ngQK5+AJABADBaQGAAD8ryYOAAt+ooK7oQKgoTDCBqgIsagIFSWHlDL46B7aKlQ2oAPfTOz0fBfTXUXZMWxDP/HtzbChJOnQ2Fd5Oa5Og3LoKsDh0synSAhGchwAbdwg7GAj7z9xZPfuOyIUuW3b1Cd2r1cAiI8FcIQdJAnMiDljlpz2QNZ9zBIiBExAgAi5i3NXF/u9T4bIo1S3VEvdxltEb4oimjBph7eE3Rtf0VXHYTu+LUcZ12QUScbIlHu7HqrdyoPGSIm4lWXcYT1UjVscI89a79falN7k47j0g/2sddznyhIigcwyDm/7kCgJbAv8mTzdfNG/tj1tm41Jy09Jx5T0bHbWwJiZl1PDx5iT4/FWZvoY/vFYlmTBW3T1KqL/EiDbatvqqEzi7iciXR5F+QUsAUny/38QIiI87v//uG1rW6dlVScrtlrEYokkAJEgBUoAiDaDwRQUMsQPFHpjZ7iKS4qT5ZXT+zn/9/y+v6HX2vP97W5/vhH990DbVt7Wtq11y/+Op/cAQWcwQHJOur2Or2vbLiW2bWvOtd/MXbZMdanQakUhAAWitgBqGmxiAyra9AsMICLYa5o1M0uto7WyGbvTVdZfj+/9vgD76I6zNZ43ov8WaNsK21Z6SVrXTfrdC+JdHg+kdHwlj25p2+Q0tq2z1a+9t6erXNM0BwLUgVKEUxJESiKRvRp2lyVE64bGLjCEa/ZzXsK+c+UvUSFH7NP1Z0T/KdC2WreV1OeMl5v+kC1dAUKylyEZbdO2OW4jS1/PejtePaabGqOeaUxIZMSwSaEMDIEDFBRZVVkGkOGRYr33u79g/zfeJwvU6UzFftvniei/B0iSLEmSJIvd/P8zYFVTERMVU++Ps1uGx23b57aRZOnMTF+ntqjOdlikgloyTFIEARKAHFgsAyAhaKWUEmRRqyVLshV22CddEZOR3dfs+/qH4/f9fqQj0+itqvN9I/rvgbbtum1t2xqkYpqWP6uDAjrHGACZudglh+P+/2/bSJIu3016nutKLtvydNnKsoJNkaIIgCACg1QiIIMgwSTJqdw1qcOEzTn+4fx9vj+AKrnuNtbnG9F/CrSthm0kErduks6mX7JAgOx0dr7tYJ/+T27bSO82tssljUdHJAKIDYBESBBomQ2AFHiAkOzEdiYtmqIl6uBlarhHjtrJTtVe7/ZfRzeY7JuuqZzfX0T/aUG2VbeVNijWO6mNLI4OhwO+Y+bD221bz9vWtvVt7Rynsz2n5TmpQC9SlClRJEiENwAgILyk9QYkYuYg75zzt/3X32eM8TyA9bwrL/Ue0X8JkG3VbfMk2c6vdc5DcHkgOcn0Jam2bdseSW6bj6SSEwjhMCkqL4zDOWd7sTupaysMqt63e6q6dmZ3ASuAQQGkcw6/vN/neaq63+ctBoPa+47oPwbaVsO2toXTJE3THncjwxaS3b4//q5zuU//J0luW+ulN/mFTMmKkIEI0wYoWWGrT1hUXIEEupYeYGbYVdnKrMrM3mbB0JRDpGRtts++n7+885tZ1QPw7vfq+43ovwfadvO21bYNtlvX+ZM3KWITgJSea1w7dINtfwbrP/7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++/9R///fff/5/8x3bzdH7kB65fbnjHo8mP96Aiux7qc/yID34RZEbT+QzjH29AWwZid/wqGE3bk+GPOOBja7mw+fLxlz/7VTCLMP3xhrs//eztZDyQFWyNX/1S5MM0xGogIvivdPGz6abT7de//PnbNvr2ftRbsgyjD53xZCBKIP8VLv7Z11MUXY7tzS/lV6fnIn1Y3G7S7byJU38FhcF/lYU3NO4AyU6+IucAbHjsVJMvf/nlWf/Nl3IuIAdqO4viS53uvdh6b04VAGo5arsCVeaXRbdTK978jEKsdPWw4Zv++SdA9T/Z2XDn8S3nfTP9jZ/7r7IORdfrRgAdzuzM8kFfSSn+4w0/OLC81f4Rn9SP+hx+/Y84/7EfiPrRn8NP/sN///3333///ff/J//hv//++++///77/5P/8N//P/yH//7/4T/89/8P//GH//D/twIwXYdx8tnv9sCLqhERxcNqPPvdBticiCLyn+kZIUsTLiOQpNXfaUAQpTER4Z/0rLnpccZtiv9J2T2Nl7/VBY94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RByBt3mtFabVYILb/gzWf/z333///ffff+s/1n/8999///3333/rP9Z//Pfff//9999/6z/Wf/z333///ffff//9999///3333///ffff//9999///3333///ffff//9999///3333///ffff//9999///3333///ffff//9999///3333///ffff//9999///3333///ffff//9999///3333///ffff//9999///3333///ffff//9999///3333///ffff//999//LfYQAA==";
  var leapWhale = null;
  function startLeapWhale(hostContext) {
    var DURATION = 5700;
    /* 1.3.4：首页保留浅色自动 + 手工点击；发送、回复结束与预览默认开启。
       首页仍由宿主原生官方鲸播放；会话内改用同一份官方图集与同款绘制，
       不再使用上一版的自绘 logo。面板先编辑草稿，点保存才应用并持久化。 */
    var CONFIG_KEY = "dsh-official-skin:whale-trigger-v1";
    var DEFAULT_CONFIG = {
      homeAuto: true, onSend: true, onReplyComplete: true,
      intervalMs: 9000, firstDelayMs: 1800, sendDelayMs: 650, replyDelayMs: 700
    };
    var CONFIG_KEYS = [
      "homeAuto", "onSend", "onReplyComplete",
      "intervalMs", "firstDelayMs", "sendDelayMs", "replyDelayMs"
    ];
    function clampNumber(value, min, max, fallback) {
      var n = Number(value);
      if (!isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, n));
    }
    function normalizeConfig(raw) {
      var src = raw && typeof raw === "object" ? raw : {};
      return {
        homeAuto: typeof src.homeAuto === "boolean" ? src.homeAuto : DEFAULT_CONFIG.homeAuto,
        onSend: typeof src.onSend === "boolean" ? src.onSend : DEFAULT_CONFIG.onSend,
        onReplyComplete: typeof src.onReplyComplete === "boolean" ? src.onReplyComplete : DEFAULT_CONFIG.onReplyComplete,
        intervalMs: clampNumber(src.intervalMs, 5000, 120000, DEFAULT_CONFIG.intervalMs),
        firstDelayMs: clampNumber(src.firstDelayMs, 500, 60000, DEFAULT_CONFIG.firstDelayMs),
        sendDelayMs: clampNumber(src.sendDelayMs, 0, 5000, DEFAULT_CONFIG.sendDelayMs),
        replyDelayMs: clampNumber(src.replyDelayMs, 0, 5000, DEFAULT_CONFIG.replyDelayMs)
      };
    }
    function loadConfig() {
      try {
        var saved = window.localStorage ? window.localStorage.getItem(CONFIG_KEY) : null;
        return normalizeConfig(saved ? JSON.parse(saved) : null);
      } catch (readError) { return normalizeConfig(null); }
    }
    var config = loadConfig();
    function getConfig() {
      var copy = {};
      for (var ci = 0; ci < CONFIG_KEYS.length; ci += 1) copy[CONFIG_KEYS[ci]] = config[CONFIG_KEYS[ci]];
      return copy;
    }
    function getDefaultConfig() { return normalizeConfig(DEFAULT_CONFIG); }
    function publishConfig() {
      try {
        window.dispatchEvent(new CustomEvent("dsh-ds-whale-config", { detail: getConfig() }));
      } catch (eventError) { /* 旧 WebView 无 CustomEvent 时仅 API 可用 */ }
    }
    function setConfig(patch) {
      if (disposed || !patch || typeof patch !== "object") return getConfig();
      var merged = getConfig();
      for (var ci = 0; ci < CONFIG_KEYS.length; ci += 1) {
        var key = CONFIG_KEYS[ci];
        if (Object.prototype.hasOwnProperty.call(patch, key)) merged[key] = patch[key];
      }
      config = normalizeConfig(merged);
      try { if (window.localStorage) window.localStorage.setItem(CONFIG_KEY, JSON.stringify(config)); } catch (writeError) { /* 存储被禁仍会话内生效 */ }
      applyConfigSchedule();
      publishConfig();
      return getConfig();
    }
    function resetConfig() {
      if (disposed) return getConfig();
      config = normalizeConfig(null);
      try { if (window.localStorage) window.localStorage.removeItem(CONFIG_KEY); } catch (removeError) { /* ignore */ }
      applyConfigSchedule();
      publishConfig();
      return getConfig();
    }
    function openSettings() {
      try { window.dispatchEvent(new CustomEvent("dsh-ds-open-whale-settings")); } catch (openError) { /* ignore */ }
    }
    var FILL_ALPHA = 0.52;
    var INK = "#0f3f73";
    var MASK_WIDTH = 320;
    var MASK_HEIGHT = 240;
    var MASK_GRID = 3;
    var PHRASES = [
      "// Everything is a plugin", "ctx.plugin(Agent)", "await agent.run()", 'ctx.on("turn/end", next)',
      "const tools = ctx.tools", "await session.append(event)", "return next()", "ctx.effect(() => dispose)",
      "const { skills } = ctx", "yield tool.result", "type Context = Harness", "MCP.connect()",
      "useSession()", "const workspace = cwd", "await runtime.start()", "// Creator Mode"
    ];
    /* 交互元素一律不触发装饰；只把主区域里的空白处当作「舞台」。 */
    var CONTROLS = [
      "button", "a", "input", "textarea", "select", "label", "summary",
      '[contenteditable=""]', '[contenteditable="true"]', '[role="button"]', '[role="link"]',
      '[role="tab"]', '[role="menuitem"]', '[role="option"]', '[role="dialog"]', '[role="menu"]',
      '[role="listbox"]', '[role="switch"]', '[role="checkbox"]', '[role="radio"]',
      '[role="combobox"]', '[role="textbox"]', "[data-composer-card]", ".dsh-ds-theme-toggle"
    ].join(", ");
    var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var image = new Image();
    var imageReady = false;
    var imageFailed = false;
    var pending = false;
    var active = false;
    var stageActive = false;
    var disposed = false;
    var raf = 0;
    var stageRaf = 0;
    var autoTimer = 0;
    var motionWatchTimer = 0;
    var lastReducedMotion = !!(reducedQuery && reducedQuery.matches);
    var queueTimer = 0;
    var eventTimers = { send: 0, reply: 0 };
    var queuedSource = null;
    var activeSource = "click";
    var playbackSurface = "home";
    var hostBridge = null;
    var hostRetryTimer = 0;
    var startedAt = 0;
    var stageStartedAt = 0;
    var canvas = null;
    var ctx = null;
    var layout = null;
    var viewW = 0;
    var viewH = 0;
    var nextFill = "pixels";
    var currentFill = "pixels";
    var activeEngine = null;
    var officialAtlasPixels = null;
    var officialAtlasLoading = false;
    var officialAtlasFailed = false;
    var officialCode = null;
    var officialLastPaint = -Infinity;
    var officialQueuedSource = null;

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function smooth01(v) { return v * v * (3 - 2 * v); }
    function prefersReduced() { return !!(reducedQuery && reducedQuery.matches); }

    /* 小而有固定种子的 PRNG：同一客户端的散点 / 漂移方向每次一致，便于复现画面。 */
    function seededRandom(seed) {
      var s = seed >>> 0;
      return function () {
        s = (s + 0x6D2B79F5) >>> 0;
        var t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    /* 空白首页判定：hero.frame 插槽仍在且品牌鱼标真实渲染（display:contents 插槽没有自身矩形）。 */
    function onHomeSurface() {
      var frame = document.querySelector('[data-slot="conversation.hero.frame"]');
      if (!frame) return false;
      var mark = frame.querySelector('[data-slot="conversation.hero.brand.mark"]');
      if (!mark || !mark.firstElementChild) return false;
      var rect = mark.firstElementChild.getBoundingClientRect();
      return rect.width > 1 && rect.height > 1;
    }

    /* 登录、授权、确认等模态窗在前台时，背后的首页/会话都不是可播放舞台。 */
    function hasBlockingModal() {
      /* 隐藏的旧模态窗可能仍留在 DOM（例如刚关闭的引导窗），不能因为它排第一
         就漏掉后面真正可见的确认窗。逐个检查所有模态窗的可见几何尺寸。 */
      var modals = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
      for (var mi = 0; mi < modals.length; mi += 1) {
        var rect = modals[mi].getBoundingClientRect();
        if (rect.width > 1 && rect.height > 1) return true;
      }
      return false;
    }

    /* 会话页舞台：有真实消息区或输入卡片，且已离开首页。只作触发前的可见性
       判断；绘制仍发生在皮肤自己的固定背景层，不改宿主 DOM、不拦截输入。 */
    function onConversationSurface() {
      if (onHomeSurface()) return false;
      if (hasBlockingModal()) return false;
      var candidates = document.querySelectorAll("[data-conversation-content], [data-composer-card]");
      for (var si = 0; si < candidates.length; si += 1) {
        var rect = candidates[si].getBoundingClientRect();
        if (rect.width > 1 && rect.height > 1) return true;
      }
      return false;
    }

    /* 原生优先判定：必须是此刻已渲染、可见的官方首页画布；只读查询，不主动
       调用官方渲染器、不接管其事件，也不为它创建新的 canvas 或 rAF。 */
    function findNativeHomeWhale() {
      var nativeCanvas = document.querySelector("canvas[data-home-whale]");
      if (!nativeCanvas || !nativeCanvas.isConnected) return null;
      var rect = nativeCanvas.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return null;
      var nativeStyle = window.getComputedStyle ? window.getComputedStyle(nativeCanvas) : null;
      if (nativeStyle && (nativeStyle.display === "none" || nativeStyle.visibility === "hidden")) return null;
      return nativeCanvas;
    }

    /* 把 24×18 的鲸鱼矢量栅格化为 320×240 的透明蒙版；点阵坐标来自它的 alpha。 */
    function buildLayout(drawW, ratio) {
      var drawH = Math.round(drawW * 18 / 24);
      var mask = document.createElement("canvas");
      mask.width = MASK_WIDTH;
      mask.height = MASK_HEIGHT;
      var mctx = mask.getContext("2d", { willReadFrequently: true });
      mctx.clearRect(0, 0, MASK_WIDTH, MASK_HEIGHT);
      mctx.drawImage(image, 0, 0, MASK_WIDTH, MASK_HEIGHT);
      var pixels = mctx.getImageData(0, 0, MASK_WIDTH, MASK_HEIGHT).data;
      var spacing = drawW * MASK_GRID / MASK_WIDTH;
      var rnd = seededRandom(0x5EA51DE);
      var dots = [];
      for (var gy = MASK_GRID / 2; gy < MASK_HEIGHT; gy += MASK_GRID) {
        for (var gx = MASK_GRID / 2; gx < MASK_WIDTH; gx += MASK_GRID) {
          var mix = Math.floor(gx), miy = Math.floor(gy);
          var maskAlpha = pixels[(miy * MASK_WIDTH + mix) * 4 + 3];
          if (maskAlpha < 110) continue;
          var nx = gx / MASK_WIDTH, ny = gy / MASK_HEIGHT;
          var r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd(), r6 = rnd(), r7 = rnd();
          dots.push({
            tx: (nx - 0.5) * drawW,
            ty: (ny - 0.5) * drawH,
            radius: spacing * (0.25 + 0.17 * r1) * (maskAlpha < 220 ? 0.74 : 1),
            delay: r2 * 0.085,
            sx: ((r3 - 0.5) * 0.60 + (nx - 0.5) * 0.10) * drawW,
            sy: (0.28 + r4 * 0.36) * drawH,
            dx: (r5 - 0.5) * 0.34 * drawW,
            dy: -(0.015 + r6 * 0.16) * drawH,
            a: 0.64 + 0.36 * r7
          });
        }
      }

      /* 代码层：先把连续的代码短语逐行铺满离屏画布，再用鲸形 alpha 做 destination-in 裁切。 */
      var layer = document.createElement("canvas");
      layer.width = Math.round(drawW * ratio);
      layer.height = Math.round(drawH * ratio);
      var lctx = layer.getContext("2d");
      lctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      var fontSize = Math.max(9, drawW / 68);
      var lineHeight = fontSize * 1.26;
      var rows = Math.ceil(drawH / lineHeight) + 1;
      lctx.font = "600 " + fontSize.toFixed(2) + "px ui-monospace, SFMono-Regular, Menlo, Consolas, 'Courier New', monospace";
      lctx.textBaseline = "middle";
      lctx.textAlign = "left";
      lctx.fillStyle = INK;
      var charW = lctx.measureText("M").width || fontSize * 0.6;
      var cols = Math.ceil(drawW / charW) + 3;
      var stream = "";
      var pi = 0;
      while (stream.length < rows * 11 + cols + 32) {
        stream += PHRASES[pi % PHRASES.length] + "  ";
        pi += 1;
      }
      for (var row = 0; row < rows; row += 1) {
        lctx.fillText(stream.substr(row * 11, cols), 0, lineHeight * (row + 0.5));
      }
      lctx.globalCompositeOperation = "destination-in";
      lctx.drawImage(image, 0, 0, drawW, drawH);
      lctx.globalCompositeOperation = "source-over";

      return { key: drawW + "@" + ratio, drawW: drawW, drawH: drawH, ratio: ratio, dots: dots, code: layer };
    }

    function stop(restoreStage, natural) {
      active = false;
      pending = false;
      activeEngine = null;
      officialLastPaint = -Infinity;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (canvas) {
        if (ctx) {
          try {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          } catch (clearError) { /* ignore */ }
        }
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        canvas = null;
        ctx = null;
      }
      if (restoreStage !== false) whaleLayer.style.opacity = state.dark ? "1" : "0.72";
      if (natural) flushQueued();
    }

    /* 官方鲸鱼真的在播放时，皮肤只负责舞台：沿用旧版自研鲸鱼动画同一套白鲸让位曲线，
       但这里不创建/绘制任何 canvas，帧循环只读时钟并设置白鲸层透明度。
       官方结束后 skin 恢复浅色默认 .72；深色、离开首页、减少动态或卸载立即收尾。 */
    function stowWhiteWhale(p) {
      var envelope = smooth01(clamp01(p / 0.16)) * (1 - smooth01(clamp01((p - 0.80) / 0.20)));
      var resting = state.dark ? 1 : 0.72;
      whaleLayer.style.opacity = String(resting * (1 - 0.88 * envelope));
    }

    function stopNativeStage(restoreStage, natural) {
      if (stageRaf) { cancelAnimationFrame(stageRaf); stageRaf = 0; }
      if (!stageActive) return;
      stageActive = false;
      if (restoreStage !== false) whaleLayer.style.opacity = state.dark ? "1" : "0.72";
      if (natural) {
        /* “间隔”是上一轮退场后的空档：播完再等用户设定的秒数，不在忙时
           空转定时器；发送/回复的排队事件仍立即补播。 */
        armAuto(config.intervalMs);
        flushQueued();
      }
    }

    function clearAuto() {
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = 0; }
    }
    function clearEventTimers() {
      if (eventTimers.send) { clearTimeout(eventTimers.send); eventTimers.send = 0; }
      if (eventTimers.reply) { clearTimeout(eventTimers.reply); eventTimers.reply = 0; }
      if (queueTimer) { clearTimeout(queueTimer); queueTimer = 0; }
      queuedSource = null;
    }
    function flushQueued() {
      if (!queuedSource || disposed || state.dark || prefersReduced()) return;
      var nextSource = queuedSource;
      queuedSource = null;
      if (queueTimer) clearTimeout(queueTimer);
      queueTimer = setTimeout(function () {
        queueTimer = 0;
        if (disposed || state.dark || prefersReduced()) return;
        fireHostEvent(nextSource);
      }, 0);
    }

    /* 单条 setTimeout 链，不增加常驻 rAF 或 canvas。深色 / 减少动态时停表；
       回到浅色或取消减少动态后由 resumeAuto() 重新起表。 */
    function armAuto(delay) {
      clearAuto();
      if (disposed || state.dark || prefersReduced() || !config.homeAuto) return;
      autoTimer = setTimeout(autoTick, delay === undefined ? config.firstDelayMs : delay);
    }

    function autoTick() {
      autoTimer = 0;
      if (disposed || state.dark || prefersReduced() || !config.homeAuto) return;
      var hidden = typeof document.visibilityState === "string" && document.visibilityState === "hidden";
      if (hidden) return;
      if (!onHomeSurface() || hasBlockingModal()) {
        /* 自动重播不因草稿、菜单或登录弹窗永久停表：空出首页后下一拍自然恢复。 */
        armAuto(config.intervalMs);
        return;
      }
      if (!isDrafting() && !active && !pending && !stageActive && findNativeHomeWhale()) {
        triggerNative("auto");
        return;
      }
      armAuto(config.intervalMs);
    }

    /* 正在输入草稿时绝不插播：只看真实文本，空输入框仍允许背景自动重播。
       草稿发送后首页卸载，原生画布一并由宿主回收，不会留下孤儿动画。 */
    function isDrafting() {
      var el = document.activeElement;
      if (!el) return false;
      var tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea") return String(el.value || "").trim().length > 0;
      if (el.isContentEditable) return String(el.innerText || el.textContent || "").trim().length > 0;
      var host = el.closest ? el.closest('[contenteditable="true"],[contenteditable=""]') : null;
      return !!(host && String(host.innerText || host.textContent || "").trim().length > 0);
    }

    function resumeAuto() {
      if (disposed || state.dark || autoTimer || !config.homeAuto) return;
      if (prefersReduced() || !onHomeSurface()) return;
      armAuto(config.firstDelayMs);
    }

    /* 外壳视图切换时由 runApply 调用：进入空白首页后短延迟起表，
       会话页 / 设置面板等非首页立即清表，不在后台空转查询。 */
    function syncAuto() {
      if (disposed) return;
      if (!onHomeSurface()) { clearAuto(); return; }
      resumeAuto();
    }

    /* 后台标签页不保留定时器；回到前台后重新从短延迟起表。 */
    function onVisibilityChange() {
      if (disposed) return;
      if (document.visibilityState === "hidden") {
        clearAuto();
        clearEventTimers();
      } else resumeAuto();
    }

    function applyConfigSchedule() {
      clearAuto();
      clearEventTimers();
      if (disposed || state.dark || prefersReduced()) return;
      if (config.homeAuto && onHomeSurface()) armAuto(config.firstDelayMs);
    }

    /* 宿主状态只负责发信号；这里先按用户配置过滤，再留一小段导航 / 落盘缓冲。
       若另一轮正在播放，保留最近一个事件（回复优先），自然结束后只补播一次。 */
    function scheduleHostEvent(source) {
      if (disposed || state.dark || prefersReduced()) return;
      if (source === "send" && !config.onSend) return;
      if (source === "reply" && !config.onReplyComplete) return;
      if (eventTimers[source]) clearTimeout(eventTimers[source]);
      var delay = source === "send" ? config.sendDelayMs : config.replyDelayMs;
      eventTimers[source] = setTimeout(function () {
        eventTimers[source] = 0;
        fireHostEvent(source);
      }, delay);
    }

    function fireHostEvent(source) {
      if (disposed || state.dark || prefersReduced() || hasBlockingModal()) return;
      if (source === "send" && !config.onSend) return;
      if (source === "reply" && !config.onReplyComplete) return;
      if (stageActive || active || pending) {
        if (source === "reply" || !queuedSource) queuedSource = source;
        return;
      }
      if (onHomeSurface()) {
        if (findNativeHomeWhale()) {
          triggerNative(source);
          return;
        }
        launch(source);
        return;
      }
      if (onConversationSurface()) launchOfficial(source);
    }

    /* ---- 官方会话状态桥：只读 uiSession，订阅当前会话的公开快照 ----
       新 pendingSubmissions（新的 requestId）代表本轮提交进入 Host；
       running false→true 是可能错过 pending 时的兜底，一秒半内去重；
       running true→false 表示本轮已结束（正常完成、停止或失败都走这里）。
       初次绑定、切换会话只建立基线，不把历史运行状态当成新事件。 */
    function setupHostBridge() {
      hostBridge = {
        available: false, error: null, source: null, bindingOff: null,
        hook: null, hookOff: null, sessionId: null, bindingKey: null,
        running: false, pendingSeen: {}, pendingCount: 0,
        lastSendAt: 0, lastEvent: null, lastEventAt: 0
      };
      if (!hostContext || typeof hostContext.get !== "function") {
        hostBridge.error = "uiSession context unavailable";
        scheduleHostRetry();
        return;
      }
      var ui = null;
      try { ui = hostContext.get("uiSession"); } catch (getError) {
        hostBridge.error = String(getError && getError.message || getError);
      }
      if (!ui || !ui.adapter || !ui.adapter.current || typeof ui.adapter.current.subscribe !== "function") {
        if (!hostBridge.error) hostBridge.error = "uiSession adapter unavailable";
        scheduleHostRetry();
        return;
      }
      hostBridge.available = true;
      hostBridge.source = ui.adapter.current;
      try {
        hostBridge.bindingOff = hostBridge.source.subscribe(onHostBindingChange);
      } catch (bindError) {
        hostBridge.error = String(bindError && bindError.message || bindError);
      }
      onHostBindingChange();
    }
    function scheduleHostRetry() {
      if (disposed || hostRetryTimer) return;
      hostRetryTimer = setTimeout(function () {
        hostRetryTimer = 0;
        if (disposed || (hostBridge && hostBridge.available)) return;
        setupHostBridge();
      }, 250);
    }
    function detachHostSession() {
      if (hostBridge && hostBridge.hookOff) {
        try { hostBridge.hookOff(); } catch (offError) { /* ignore */ }
      }
      if (hostBridge) {
        hostBridge.hook = null;
        hostBridge.hookOff = null;
        hostBridge.sessionId = null;
        hostBridge.bindingKey = null;
        hostBridge.running = false;
        hostBridge.pendingSeen = {};
        hostBridge.pendingCount = 0;
        hostBridge.lastSendAt = 0;
      }
    }
    function disconnectHostBridge() {
      detachHostSession();
      if (hostBridge && hostBridge.bindingOff) {
        try { hostBridge.bindingOff(); } catch (offError) { /* ignore */ }
        hostBridge.bindingOff = null;
      }
    }
    function baselineHost(session, snap, sid) {
      hostBridge.sessionId = sid;
      hostBridge.hook = session;
      hostBridge.running = !!snap.running;
      hostBridge.pendingSeen = {};
      hostBridge.pendingCount = 0;
      hostBridge.lastSendAt = 0;
      var pendingList = Array.isArray(snap.pendingSubmissions) ? snap.pendingSubmissions : [];
      for (var bi = 0; bi < pendingList.length; bi += 1) {
        var bitem = pendingList[bi];
        var bid = bitem && (bitem.requestId || bitem.id);
        if (bid !== undefined && bid !== null) {
          hostBridge.pendingSeen[String(bid)] = true;
          hostBridge.pendingCount += 1;
        }
      }
    }
    function onHostBindingChange() {
      if (disposed || !hostBridge || !hostBridge.source) return;
      if (hostBridge.hookOff) {
        try { hostBridge.hookOff(); } catch (offError) { /* ignore */ }
        hostBridge.hookOff = null;
      }
      hostBridge.hook = null;
      hostBridge.sessionId = null;
      hostBridge.bindingKey = null;
      hostBridge.running = false;
      hostBridge.pendingSeen = {};
      hostBridge.pendingCount = 0;
      hostBridge.lastSendAt = 0;
      var binding = null;
      try { binding = hostBridge.source.getSnapshot(); } catch (snapshotError) {
        hostBridge.error = String(snapshotError && snapshotError.message || snapshotError);
        return;
      }
      var session = binding && binding.hooks && binding.hooks.session;
      if (!session || typeof session.getSnapshot !== "function" || typeof session.subscribe !== "function") return;
      hostBridge.bindingKey = binding.key === undefined || binding.key === null ? null : String(binding.key);
      var snap = null;
      try { snap = session.getSnapshot(); } catch (readError) { return; }
      if (!snap) return;
      var sid = snap.sessionId || hostBridge.bindingKey || "session";
      baselineHost(session, snap, sid);
      try {
        hostBridge.hookOff = session.subscribe(onHostSessionSnapshot);
      } catch (subError) {
        hostBridge.error = String(subError && subError.message || subError);
      }
    }
    function onHostSessionSnapshot() {
      if (disposed || !hostBridge || !hostBridge.hook) return;
      var snap = null;
      try { snap = hostBridge.hook.getSnapshot(); } catch (readError) { return; }
      if (!snap) return;
      var sid = snap.sessionId || hostBridge.bindingKey || "session";
      if (sid !== hostBridge.sessionId) {
        baselineHost(hostBridge.hook, snap, sid);
        return;
      }
      var now = performance.now();
      var pendingList = Array.isArray(snap.pendingSubmissions) ? snap.pendingSubmissions : [];
      var fresh = false;
      for (var pi = 0; pi < pendingList.length; pi += 1) {
        var item = pendingList[pi];
        var id = item && (item.requestId || item.id);
        if (id === undefined || id === null) continue;
        var key = String(id);
        if (!hostBridge.pendingSeen[key]) {
          hostBridge.pendingSeen[key] = true;
          fresh = true;
        }
      }
      hostBridge.pendingCount = pendingList.length;
      var wasRunning = hostBridge.running;
      if (fresh) {
        hostBridge.lastSendAt = now;
        hostBridge.lastEvent = "send";
        hostBridge.lastEventAt = now;
        scheduleHostEvent("send");
      }
      if (snap.running && !wasRunning) {
        if (!hostBridge.lastSendAt || now - hostBridge.lastSendAt > 1500) {
          hostBridge.lastSendAt = now;
          hostBridge.lastEvent = "send";
          hostBridge.lastEventAt = now;
          scheduleHostEvent("send");
        }
      }
      if (!snap.running && wasRunning) {
        hostBridge.lastSendAt = 0;
        hostBridge.lastEvent = "reply";
        hostBridge.lastEventAt = now;
        scheduleHostEvent("reply");
      }
      hostBridge.running = !!snap.running;
    }

    function nativeTick(now) {
      stageRaf = 0;
      if (!stageActive || disposed || state.dark) { stopNativeStage(); return; }
      if (!onHomeSurface() || prefersReduced() || hasBlockingModal()) { stopNativeStage(); return; }
      var p = (now - stageStartedAt) / DURATION;
      if (!(p >= 0)) p = 0;
      if (p > 1) p = 1;
      stowWhiteWhale(p);
      if (p >= 1) { stopNativeStage(undefined, true); return; }
      stageRaf = requestAnimationFrame(nativeTick);
    }

    function startNativeStage() {
      if (disposed || state.dark || stageActive || active || pending || prefersReduced()) return false;
      if (!findNativeHomeWhale()) return false;
      stageActive = true;
      stageStartedAt = performance.now();
      stowWhiteWhale(0);
      stageRaf = requestAnimationFrame(nativeTick);
      return true;
    }

    /* 人工点击由浏览器原生事件直接交给官方；周期触发则在官方画布上派发一次
       合成主按钮 click，让官方自己的 React 监听按同一路径开始播放。
       仅此一处使用合成事件，且不阻止、不转发、不改写用户真实输入。 */
    function triggerNative(source) {
      if (disposed || state.dark || stageActive || active || pending || prefersReduced() || hasBlockingModal() || !onHomeSurface()) return false;
      var targetCanvas = findNativeHomeWhale();
      if (!targetCanvas) return false;
      container.dataset.leapEngine = "native-fused";
      container.dataset.leapTrigger = source;
      activeSource = source;
      playbackSurface = "home";
      container.dataset.leapSurface = playbackSurface;
      if (!startNativeStage()) return false;
      if (source !== "manual") {
        try {
          var MouseEventCtor = window.MouseEvent || MouseEvent;
          targetCanvas.dispatchEvent(new MouseEventCtor("click", {
            bubbles: true, cancelable: true, composed: true, view: window, button: 0, detail: 1
          }));
        } catch (dispatchError) {
          stopNativeStage();
          delete container.dataset.leapTrigger;
          return false;
        }
      }
      return true;
    }

    /* ---- 会话叠鲸：官方像素 / 代码鲸的同款图集与绘制 ----
       素材、帧数、列数、字号、语句、24fps 与 5700ms 生命周期均取自官方
       home-whale（breach-atlas.webp + renderer.ts + code-fill.ts）。
       它只画在本插件已染色的背景容器里，位于 DSH 内容之下、不接收鼠标；
       不改官方首页 canvas，也不触发任何模型调用。视觉仍遵循浅色保护：
       深色、减少动态、模态窗、离开当前舞台与卸载时立即停画并清空像素。 */
    var OFFICIAL_ATLAS = { width: 192, height: 108, columns: 12, frames: 137 };
    var OFFICIAL_ARTWORK = {
      activeOpacity: 0.65, fontSize: 7, frameRate: 24, rippleDurationMs: DURATION,
      phrases: [
        "// Everything is a plugin", "ctx.plugin(Agent)", "await agent.run()",
        'ctx.on("turn/end", next)', "const tools = ctx.tools", "await session.append(event)",
        "return next()", "ctx.effect(() => dispose)", "const { skills } = ctx",
        "yield tool.result", "type Context = Harness", "MCP.connect()",
        "useSession()", "const workspace = cwd", "await runtime.start()", "// Creator Mode"
      ]
    };
    var officialSceneWidth = 0;
    var officialLeft = 0;
    var officialTop = 0;
    var officialInk = "#475569";

    function loadOfficialAtlas() {
      if (disposed || officialAtlasPixels || officialAtlasLoading || officialAtlasFailed) return;
      officialAtlasLoading = true;
      var atlasImage = new Image();
      atlasImage.onload = function () {
        officialAtlasLoading = false;
        if (disposed) return;
        var source = document.createElement("canvas");
        source.width = atlasImage.naturalWidth;
        source.height = atlasImage.naturalHeight;
        try {
          if (source.width !== OFFICIAL_ATLAS.width * OFFICIAL_ATLAS.columns ||
              source.height !== OFFICIAL_ATLAS.height * Math.ceil(OFFICIAL_ATLAS.frames / OFFICIAL_ATLAS.columns)) {
            throw new Error("official whale atlas dimensions do not match its frame geometry");
          }
          var reader = source.getContext("2d", { willReadFrequently: true });
          if (!reader) throw new Error("official whale atlas Canvas context unavailable");
          reader.drawImage(atlasImage, 0, 0);
          officialAtlasPixels = reader.getImageData(0, 0, source.width, source.height).data;
          var queued = officialQueuedSource;
          officialQueuedSource = null;
          if (queued && !disposed && !state.dark && !prefersReduced()) launchOfficial(queued);
        } catch (atlasError) {
          officialAtlasFailed = true;
          if (window.console && console.warn) console.warn("[dsh-official-skin] official overlay atlas unavailable:", atlasError);
        } finally {
          atlasImage.onload = atlasImage.onerror = null;
          source.width = source.height = 0;
          atlasImage.removeAttribute("src");
        }
      };
      atlasImage.onerror = function () {
        officialAtlasLoading = false;
        officialAtlasFailed = true;
        if (window.console && console.warn) console.warn("[dsh-official-skin] official overlay atlas could not be decoded");
      };
      atlasImage.src = OFFICIAL_WHALE_ATLAS_URL;
    }

    function createOfficialCode() {
      if (officialCode) return officialCode;
      var lettering = document.createElement("canvas");
      var mask = document.createElement("canvas");
      var ink = lettering.getContext("2d");
      var matte = mask.getContext("2d");
      if (!ink || !matte) return null;
      mask.width = OFFICIAL_ATLAS.width;
      mask.height = OFFICIAL_ATLAS.height;
      var alpha = matte.createImageData(OFFICIAL_ATLAS.width, OFFICIAL_ATLAS.height);
      var stride = OFFICIAL_ATLAS.width * OFFICIAL_ATLAS.columns;
      function opacity(pixels, frame, x, y) {
        var offsetX = (frame % OFFICIAL_ATLAS.columns) * OFFICIAL_ATLAS.width;
        var offsetY = Math.floor(frame / OFFICIAL_ATLAS.columns) * OFFICIAL_ATLAS.height;
        return pixels[((offsetY + y) * stride + offsetX + x) * 4 + 1];
      }
      officialCode = {
        resize: function (target, width) {
          var height = width * OFFICIAL_ATLAS.height / OFFICIAL_ATLAS.width;
          var dpr = Math.min(window.devicePixelRatio || 1, 2);
          lettering.width = Math.ceil(width * dpr);
          lettering.height = Math.ceil(height * dpr);
          ink.setTransform(dpr, 0, 0, dpr, 0, 0);
          var style = window.getComputedStyle(target);
          var codeInk = style.getPropertyValue("--home-whale-code-ink").trim();
          ink.fillStyle = codeInk || style.color || "#111827";
          ink.font = "500 " + OFFICIAL_ARTWORK.fontSize + "px " + (style.fontFamily || "monospace");
          ink.textBaseline = "middle";
          var seed = 0x9e3779b9;
          function random() {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
          }
          var words = [];
          var fontSize = OFFICIAL_ARTWORK.fontSize;
          for (var y = fontSize; y < height; y += fontSize * 1.2) {
            for (var x = -random() * fontSize * 10; x < width;) {
              var text = OFFICIAL_ARTWORK.phrases[Math.floor(random() * OFFICIAL_ARTWORK.phrases.length)];
              var room = ink.measureText(text).width;
              words.push({ text: text, x: x, y: y, room: room, alpha: 0.65 + random() * 0.35 });
              x += room + fontSize * (0.35 + random() * 0.65);
            }
          }
          for (var wi = 0; wi < words.length; wi += 1) {
            var word = words[wi];
            ink.globalAlpha = word.alpha;
            ink.fillText(word.text, word.x, word.y);
          }
          ink.globalAlpha = 1;
        },
        paint: function (target, pixels, frame, left, top, width, level) {
          for (var y = 0; y < OFFICIAL_ATLAS.height; y += 1) {
            for (var x = 0; x < OFFICIAL_ATLAS.width; x += 1) {
              alpha.data[(y * OFFICIAL_ATLAS.width + x) * 4 + 3] = opacity(pixels, frame, x, y);
            }
          }
          matte.putImageData(alpha, 0, 0);
          var height = width * OFFICIAL_ATLAS.height / OFFICIAL_ATLAS.width;
          target.globalAlpha = level;
          target.drawImage(lettering, left, top, width, height);
          target.globalAlpha = 1;
          target.globalCompositeOperation = "destination-in";
          target.drawImage(mask, left, top, width, height);
          target.globalCompositeOperation = "source-over";
        },
        dispose: function () {
          lettering.width = lettering.height = mask.width = mask.height = 0;
        }
      };
      return officialCode;
    }

    function resizeOfficialCanvas() {
      viewW = Math.max(1, window.innerWidth || 1);
      viewH = Math.max(1, window.innerHeight || 1);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx = canvas.getContext("2d");
      if (!ctx) return false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var style = window.getComputedStyle(canvas);
      officialInk = style.color || "#475569";
      ctx.fillStyle = officialInk;
      officialSceneWidth = Math.min(Math.max(viewW * 0.94, 720), viewH * 1.6, 1120) * 1.12;
      var sceneHeight = officialSceneWidth * OFFICIAL_ATLAS.height / OFFICIAL_ATLAS.width;
      officialLeft = (viewW - officialSceneWidth) / 2;
      officialTop = viewH * 0.43 - sceneHeight / 2;
      officialCode = officialCode || createOfficialCode();
      if (!officialCode) return false;
      if (officialSceneWidth > 0) officialCode.resize(canvas, officialSceneWidth);
      return true;
    }

    /* 官方首轮先是点阵、第二轮代码，随后交替。此处仅在会话页推出背景叠鲸；
       首页仍走 triggerNative，原生官方 canvas 是本插件唯一使用的首页引擎。 */
    function launchOfficial(source) {
      source = source || "preview";
      if (disposed || state.dark || active || stageActive || pending || prefersReduced() || hasBlockingModal() || !onConversationSurface()) return false;
      if (!officialAtlasPixels) {
        officialQueuedSource = source;
        loadOfficialAtlas();
        return false;
      }
      try {
        canvas = document.createElement("canvas");
        canvas.id = "dsh-ds-official-whale-overlay";
        canvas.className = "dsh-ds-official-whale";
        canvas.setAttribute("aria-hidden", "true");
        canvas.setAttribute("data-official-whale-overlay", "true");
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:3;" +
          "opacity:var(--dsh-ds-overlay-whale-opacity,.42);" +
          "filter:var(--dsh-ds-overlay-whale-filter,grayscale(1) brightness(.50) sepia(1) saturate(6) hue-rotate(185deg) drop-shadow(0 0 .38px rgba(2,36,82,.95)));" +
          "color:var(--dsw-alias-label-secondary,#475569);--home-whale-code-ink:var(--dsw-alias-label-primary,#111827);" +
          "font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,Consolas,'Courier New',monospace);";
        container.appendChild(canvas);
        if (!resizeOfficialCanvas()) { stop(); return false; }
        activeEngine = "official-overlay";
        container.dataset.leapEngine = "official-overlay";
        container.dataset.leapTrigger = source;
        activeSource = source;
        playbackSurface = "conversation";
        container.dataset.leapSurface = playbackSurface;
        currentFill = nextFill;
        nextFill = nextFill === "pixels" ? "code" : "pixels";
        canvas.dataset.mode = currentFill;
        canvas.dataset.state = "playing";
        canvas.dataset.progress = "0";
        officialLastPaint = -Infinity;
        officialQueuedSource = null;
        active = true;
        startedAt = performance.now();
        raf = requestAnimationFrame(tick);
        return true;
      } catch (officialError) {
        if (window.console && console.warn) console.warn("[dsh-official-skin] official conversation overlay unavailable:", officialError);
        stop();
        return false;
      }
    }

    function paintOfficial(progress, now) {
      if (activeEngine !== "official-overlay" || !ctx || !canvas || !officialAtlasPixels) return;
      if (now - officialLastPaint + 0.5 < 1000 / OFFICIAL_ARTWORK.frameRate) return;
      officialLastPaint = now;
      ctx.clearRect(0, 0, viewW, viewH);
      if (progress >= 1) { ctx.globalAlpha = 1; return; }
      var index = Math.floor(progress * OFFICIAL_ATLAS.frames);
      if (index < 0) index = 0;
      if (index >= OFFICIAL_ATLAS.frames) index = OFFICIAL_ATLAS.frames - 1;
      var offsetX = (index % OFFICIAL_ATLAS.columns) * OFFICIAL_ATLAS.width;
      var offsetY = Math.floor(index / OFFICIAL_ATLAS.columns) * OFFICIAL_ATLAS.height;
      var stride = OFFICIAL_ATLAS.width * OFFICIAL_ATLAS.columns;
      var cell = officialSceneWidth / OFFICIAL_ATLAS.width;
      var fade = Math.min(1, progress * 15, (1 - progress) * 10);
      if (currentFill === "code" && officialCode) {
        officialCode.paint(ctx, officialAtlasPixels, index, officialLeft, officialTop, officialSceneWidth, Math.min(1, OFFICIAL_ARTWORK.activeOpacity * 1.5) * fade);
        return;
      }
      ctx.fillStyle = officialInk;
      for (var y = 0; y < OFFICIAL_ATLAS.height; y += 1) {
        for (var x = 0; x < OFFICIAL_ATLAS.width; x += 1) {
          var offset = ((offsetY + y) * stride + offsetX + x) * 4;
          var alpha = officialAtlasPixels[offset + 1] / 255;
          if (alpha < 0.015) continue;
          ctx.globalAlpha = alpha * OFFICIAL_ARTWORK.activeOpacity * fade * 0.8;
          ctx.beginPath();
          ctx.arc(officialLeft + (x + 0.5) * cell, officialTop + (y + 0.5) * cell, officialAtlasPixels[offset] / 255 * cell, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawFrame(p, now) {
      if (activeEngine === "official-overlay") { paintOfficial(p, now); return; }
      if (!ctx || !layout) return;
      var lay = layout;
      var W = lay.drawW, H = lay.drawH;
      var cx = viewW * 0.5;
      var cy = viewH * 0.5;
      var rise = H * 0.30;
      var arc = Math.sin(clamp01(p) * Math.PI);
      var xOff = Math.sin(p * Math.PI * 2) * W * 0.008;
      var yOff = rise * (0.42 - arc);
      /* 鲸头（左半）在上升段微微抬起，回落时轻轻俯下。 */
      var rad = (9 * Math.sin(p * Math.PI * 1.15)) * Math.PI / 180;
      var ca = Math.cos(rad), sa = Math.sin(rad);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(lay.ratio, 0, 0, lay.ratio, 0, 0);

      /* 鲸跃云澜出场时让原有白鲸暂时退到幕后，收尾再交还舞台；只改 whaleLayer 的不透明度。 */
      stowWhiteWhale(p);

      if (currentFill === "pixels") {
        ctx.fillStyle = INK;
        var dots = lay.dots;
        var dissolve = p > 0.76 ? (p - 0.76) / 0.24 : 0;
        for (var i = 0; i < dots.length; i += 1) {
          var d = dots[i];
          var t = (p - d.delay) / 0.25;
          if (t <= 0) continue;
          var a = t >= 1 ? 1 : t;
          var easeA = 1 - Math.pow(1 - a, 3);
          var x = d.tx + d.sx * (1 - easeA);
          var y = d.ty + d.sy * (1 - easeA);
          var vis = a < 1 ? (0.20 + 0.80 * easeA) : 1;
          var radius = d.radius;
          if (dissolve > 0) {
            var ed = dissolve * dissolve;
            x += d.dx * ed;
            y += d.dy * ed;
            vis *= (1 - dissolve) * (1 - dissolve);
            radius *= 1 - 0.35 * dissolve;
          }
          var alpha = FILL_ALPHA * d.a * vis;
          if (alpha < 0.012) continue;
          var px = cx + xOff + x * ca - y * sa;
          var py = cy + yOff + x * sa + y * ca;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        var fadeIn = smooth01(clamp01(p / 0.18));
        var fadeOut = 1 - smooth01(clamp01((p - 0.78) / 0.22));
        var alphaC = FILL_ALPHA * fadeIn * fadeOut;
        if (alphaC > 0.004) {
          ctx.save();
          ctx.translate(cx + xOff, cy + yOff);
          ctx.rotate(rad);
          ctx.globalAlpha = alphaC;
          if (p < 0.26) {
            /* 「打印」式显现：代码从上到下逐行露出鲸形。 */
            var reveal = 1 - Math.pow(1 - clamp01(p / 0.26), 3);
            ctx.beginPath();
            ctx.rect(-W / 2 - 2, -H / 2, W + 4, H * reveal + 1);
            ctx.clip();
          }
          ctx.drawImage(lay.code, -W / 2, -H / 2, W, H);
          ctx.restore();
        }
      }
    }

    function tick(now) {
      raf = 0;
      if (!active || disposed || state.dark) { stop(); return; }
      /* 手工 / 首页周期属于首页舞台；发送 / 回复 / 预览落在会话里的鲸只在
         会话页继续。离开对应舞台、进入深色或减少动态，下一帧立即收尾。
         playSurface = "conversation" 时不会在空白首页误播会话鲸。 */
      var stillOnStage = playbackSurface === "conversation" ? onConversationSurface() : onHomeSurface();
      if (!stillOnStage || prefersReduced() || hasBlockingModal()) { stop(); return; }
      var p = (now - startedAt) / DURATION;
      if (!(p >= 0)) p = 0;
      if (p > 1) p = 1;
      try {
        drawFrame(p, now);
      } catch (drawError) {
        stop();
        return;
      }
      if (canvas) canvas.dataset.progress = p.toFixed(3);
      if (p >= 1) { stop(undefined, true); return; }
      raf = requestAnimationFrame(tick);
    }

    function launch(source) {
      source = source || "click";
      if (disposed || state.dark || active || stageActive || pending || prefersReduced() || !imageReady) return;
      if (source !== "click" && !onConversationSurface() && !onHomeSurface()) return;
      if (findNativeHomeWhale()) {
        container.dataset.leapEngine = "native-fused";
        startNativeStage();
        return;
      }
      try {
        viewW = Math.max(1, window.innerWidth || 1);
        viewH = Math.max(1, window.innerHeight || 1);
        var ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
        var drawW = Math.round(Math.max(260, Math.min(980, Math.min(viewW * 0.62, viewH * 0.92))));
        if (!layout || layout.key !== drawW + "@" + ratio) layout = buildLayout(drawW, ratio);
        if (!layout.dots.length) return;
        canvas = document.createElement("canvas");
        canvas.id = "dsh-ds-leap";
        canvas.className = "dsh-ds-leap";
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:3;";
        canvas.width = Math.round(viewW * ratio);
        canvas.height = Math.round(viewH * ratio);
        ctx = canvas.getContext("2d");
        if (!ctx) { canvas = null; return; }
        container.appendChild(canvas);
        container.dataset.leapEngine = "skin-fallback";
        activeEngine = "skin-fallback";
        container.dataset.leapTrigger = source;
        activeSource = source;
        playbackSurface = (source === "send" || source === "reply" || source === "preview") && !onHomeSurface() ? "conversation" : "home";
        container.dataset.leapSurface = playbackSurface;
        currentFill = nextFill;
        nextFill = nextFill === "pixels" ? "code" : "pixels";
        canvas.dataset.mode = currentFill;
        canvas.dataset.state = "playing";
        canvas.dataset.progress = "0";
        active = true;
        startedAt = performance.now();
        raf = requestAnimationFrame(tick);
      } catch (launchError) {
        stop();
      }
    }

    function onClick(event) {
      if (disposed || active || pending || stageActive) return;
      if (state.dark || prefersReduced()) return;
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      var frame = document.querySelector('[data-slot="conversation.hero.frame"]');
      if (!frame || !target || !frame.contains(target)) return;
      if (!onHomeSurface()) return;
      if (typeof target.closest === "function" && target.closest(CONTROLS)) return;
      var selection = window.getSelection ? window.getSelection() : null;
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) return;
      /* 确认是一次合法空白点击后，官方原生在场就让官方播，skin 只负责白鲸让位。
         不调用 preventDefault/stopPropagation，也不置 pending，避免稍后图样预载
         完毕再叠一条自研鲸。其它按钮、输入与侧栏点击不进入这里。 */
      if (findNativeHomeWhale()) {
        container.dataset.leapEngine = "native-fused";
        startNativeStage();
        return;
      }
      if (imageFailed) return;
      if (!imageReady) { pending = true; return; }
      launch();
    }

    function manualTrigger(source) {
      source = source || "click";
      if (disposed || state.dark || prefersReduced() || hasBlockingModal() || active || stageActive || pending) return false;
      if (onHomeSurface()) {
        if (findNativeHomeWhale()) {
          container.dataset.leapEngine = "native-fused";
          if (source === "click") return startNativeStage();
          return triggerNative(source);
        }
        if (!imageReady) return false;
        launch(source);
        return active;
      }
      if (onConversationSurface()) {
        return launchOfficial(source);
      }
      return false;
    }

    function getApiState() {
      return {
    version: "1.4.0",
        config: getConfig(),
        autoArmed: autoTimer !== 0,
        active: active,
        pending: pending,
        stageActive: stageActive,
        queuedSource: queuedSource,
        activeSource: activeSource,
        playbackSurface: playbackSurface,
        engine: container.dataset.leapEngine || null,
        activeEngine: activeEngine,
        officialAtlasReady: !!officialAtlasPixels,
        trigger: container.dataset.leapTrigger || null,
        themeDark: !!state.dark,
        prefersReduced: prefersReduced(),
        host: hostBridge ? {
          available: hostBridge.available,
          error: hostBridge.error,
          sessionId: hostBridge.sessionId,
          running: hostBridge.running,
          pendingCount: hostBridge.pendingCount,
          lastEvent: hostBridge.lastEvent,
          lastEventAt: hostBridge.lastEventAt
        } : null
      };
    }

    function onMotionPreference() {
      if (disposed) return;
      lastReducedMotion = prefersReduced();
      if (lastReducedMotion) {
        clearAuto();
        clearEventTimers();
        if (active || pending) stop();
        if (stageActive) stopNativeStage();
      } else {
        resumeAuto();
      }
    }

    function cancel() { clearAuto(); clearEventTimers(); if (active || pending) stop(); if (stageActive) stopNativeStage(); }
    function dispose() {
      if (disposed) return;
      disposed = true;
      if (hostRetryTimer) { clearTimeout(hostRetryTimer); hostRetryTimer = 0; }
      if (motionWatchTimer) { clearInterval(motionWatchTimer); motionWatchTimer = 0; }
      disconnectHostBridge();
      clearAuto();
      clearEventTimers();
      stop();
      stopNativeStage();
      if (reducedQuery) {
        if (typeof reducedQuery.removeEventListener === "function") reducedQuery.removeEventListener("change", onMotionPreference);
        else if (typeof reducedQuery.removeListener === "function") reducedQuery.removeListener(onMotionPreference);
      }
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      image.onload = null;
      image.onerror = null;
      layout = null;
      officialQueuedSource = null;
      officialAtlasPixels = null;
      if (officialCode) {
        try { officialCode.dispose(); } catch (disposeOfficialError) { /* ignore */ }
        officialCode = null;
      }
      if (window.__dshDsWhale === whaleApi) {
        try { delete window.__dshDsWhale; } catch (deleteError) { window.__dshDsWhale = undefined; }
      }
      leapWhale = null;
    }

    image.onload = function () {
      imageReady = true;
      if (pending && !disposed && !state.dark && onHomeSurface()) {
        pending = false;
        launch();
      } else {
        pending = false;
      }
    };
    image.onerror = function () { imageFailed = true; pending = false; };
    image.src = WHALE_SRC;
    loadOfficialAtlas();
    document.addEventListener("click", onClick, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (reducedQuery) {
      if (typeof reducedQuery.addEventListener === "function") reducedQuery.addEventListener("change", onMotionPreference);
      else if (typeof reducedQuery.addListener === "function") reducedQuery.addListener(onMotionPreference);
    }
    /* 个别 Chromium/嵌入环境会漏发媒体查询 change；以轻量对账保证减少动态
       在播也能及时刹车，并在恢复后自动续排。正常收到事件时对账无副作用。 */
    /* v1.4.0：media query change 事件是主路径；对账从 120ms 放宽到 1500ms，
       避免平时每 120ms 轮询一次 matchMedia。 */
    motionWatchTimer = setInterval(function () {
      if (disposed) return;
      if (prefersReduced() !== lastReducedMotion) onMotionPreference();
    }, 1500);
    setupHostBridge();
    armAuto(config.firstDelayMs);
    var whaleApi = {
    version: "1.4.0",
      getConfig: getConfig,
      getDefaultConfig: getDefaultConfig,
      setConfig: setConfig,
      resetConfig: resetConfig,
      getState: getApiState,
      trigger: manualTrigger,
      cancel: cancel,
      openSettings: openSettings
    };
    window.__dshDsWhale = whaleApi;
    themeCleanup.push(dispose);
    return { cancel: cancel, resumeAuto: resumeAuto, syncAuto: syncAuto, dispose: dispose, isActive: function () { return active || stageActive; }, getState: getApiState };
  }

  /* ------------------------------------------------------------------ *
   * 星座网格引擎（2D canvas）
   * ------------------------------------------------------------------ */
  function startConstellation() {
    var canvas = constellationCanvas;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    diag.constellation = true;

    var dpr = 1;
    var dots = [], cols = 0, rows = 0;
    var CW = 0, CH = 0;
    var constTick = 0;
    var mouse = { x: NaN, y: NaN };
    var raf = 0;
    var idle = false;
    var last = 0;
    var FRAME = 1000 / 30;
    var resizeTimer = null;
    var resumeTimer = null;

    function buildGrid() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      cols = Math.ceil(w / 90) + 1;
      rows = Math.ceil(h / 90) + 1;
      var ox = (w - (cols - 1) * 90) / 2;
      var oy = (h - (rows - 1) * 90) / 2;
      dots = [];
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var rx = ox + 90 * x, ry = oy + 90 * y;
          dots.push({ restX: rx, restY: ry, x: rx, y: ry, vx: 0, vy: 0 });
        }
      }
    }
    function resize() {
      var cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!(cw > 0 && ch > 0)) return;   /* 未布局：不要用 0 宽高建网格 */
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      CW = cw; CH = ch;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid();
    }
    resize();

    function onMove(e) {
      /* v1.4.0：画布是 fixed inset:0 的全屏层，视口坐标即画布坐标，
         不再每次 mousemove 都 getBoundingClientRect 触发布局读取。 */
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      wake();
    }
    if (!reducedMotion) window.addEventListener("mousemove", onMove, { passive: true });

    function draw(mx, my, active) {
      var opts = currentConstellation();
      var w = CW || canvas.clientWidth, h = CH || canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = opts.lineColor + " " + opts.lineOpacity + ")";
      ctx.lineWidth = 0.5;
      var i, j, a, b, dx, dy, dist, ux, uy;
      for (j = 0; j < rows; j++) {
        for (i = 0; i < cols - 1; i++) {
          a = dots[j * cols + i]; b = dots[j * cols + i + 1];
          dx = b.x - a.x; dy = b.y - a.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 20) continue;
          ux = dx / dist; uy = dy / dist;
          ctx.beginPath();
          ctx.moveTo(a.x + 10 * ux, a.y + 10 * uy);
          ctx.lineTo(b.x - 10 * ux, b.y - 10 * uy);
          ctx.stroke();
        }
      }
      for (i = 0; i < cols; i++) {
        for (j = 0; j < rows - 1; j++) {
          a = dots[j * cols + i]; b = dots[(j + 1) * cols + i];
          dx = b.x - a.x; dy = b.y - a.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 20) continue;
          ux = dx / dist; uy = dy / dist;
          ctx.beginPath();
          ctx.moveTo(a.x + 10 * ux, a.y + 10 * uy);
          ctx.lineTo(b.x - 10 * ux, b.y - 10 * uy);
          ctx.stroke();
        }
      }

      ctx.fillStyle = opts.dotColor + " " + opts.dotOpacity + ")";
      for (i = 0; i < dots.length; i++) {
        var p = dots[i];
        var n = 1.8, alpha = opts.dotOpacity;
        if (!isNaN(mx) && !isNaN(my)) {
          dx = p.x - mx; dy = p.y - my;
          dist = Math.sqrt(dx * dx + dy * dy);
          var l = Math.max(0, 1 - dist / 140);
          n = 1.8 + 2 * l;
          alpha = opts.dotOpacity + 0.4 * l;
        }
        ctx.globalAlpha = alpha;
        if (opts.round) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, n, 0, 2 * Math.PI);
          ctx.fill();
        } else {
          ctx.fillRect(p.x - n, p.y - n, 2 * n, 2 * n);
        }
      }
      ctx.globalAlpha = 1;
    }

    function wake() {
      if (dsDisposed) return;
      if (nowMs() < dsAnimPauseUntil) return; /* 暂停中：由 loop 的恢复定时器续跑 */
      if (idle) {
        idle = false;
        last = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      }
    }

    function loop(now) {
      if (dsDisposed) return;
      raf = 0;
      if (isBusy()) { last = now; raf = requestAnimationFrame(loop); return; }
      /* v1.4.0：暂停期间不再用 rAF 空转（原来每帧都排一次 rAF 只做判断），
         改为一次性恢复定时器；暂停窗口一到直接续上下一帧。 */
      if (dsAnimPaused(now)) {
        last = 0;
        if (resumeTimer !== null) clearTimeout(resumeTimer);
        var waitMs = Math.max(16, Math.min(900, dsAnimPauseUntil - now + 8));
        resumeTimer = setTimeout(function () {
          resumeTimer = null;
          if (dsDisposed || idle) return;
          last = 0;
          if (!raf) raf = requestAnimationFrame(loop);
        }, waitMs);
        return;
      }
      if (now - last < FRAME) { raf = requestAnimationFrame(loop); return; }
      last = now - (now - last) % FRAME;

      // 尺寸由 resize 监听（150ms 去抖）驱动；这里只兜「首帧早于布局」
      if (!CW) resize();
      else if ((++constTick % 60) === 0 && Math.round(CW * dpr) !== canvas.width) resize();

      var mx = mouse.x, my = mouse.y;
      var maxSpeed = 0;
      for (var i = 0; i < dots.length; i++) {
        var p = dots[i];
        if (!isNaN(mx) && !isNaN(my)) {
          var dx = p.x - mx, dy = p.y - my;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < 140 && d > 0.1) {
            var e = (1 - d / 140) * 30;
            var ux = dx / d, uy = dy / d;
            p.vx += ux * e * 0.1;
            p.vy += uy * e * 0.1;
          }
        }
        p.vx += 0.05 * (p.restX - p.x);
        p.vy += 0.05 * (p.restY - p.y);
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.x += p.vx;
        p.y += p.vy;
        var sp = Math.abs(p.vx) + Math.abs(p.vy);
        if (sp > maxSpeed) maxSpeed = sp;
      }
      draw(mx, my, true);
      if (maxSpeed < 0.01) {
        idle = true;
        return;
      }
      raf = requestAnimationFrame(loop);
    }

    if (reducedMotion) {
      draw(NaN, NaN, false); // 静态单帧
    } else {
      idle = false;
      raf = requestAnimationFrame(loop);
    }

    function onConstellationResize() {
      if (dsDisposed) return;
      if (resizeTimer !== null) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resizeTimer = null;
        if (dsDisposed) return;
        resize();
        wake();
      }, 150);
    }
    window.addEventListener("resize", onConstellationResize, { passive: true });
    themeCleanup.push(function () {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (resumeTimer !== null) { clearTimeout(resumeTimer); resumeTimer = null; }
      if (resizeTimer !== null) { clearTimeout(resizeTimer); resizeTimer = null; }
      if (!reducedMotion) window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onConstellationResize);
    });
  }

  /* ------------------------------------------------------------------ *
   * 主题联动
   * ------------------------------------------------------------------ */
  function observeTheme() {
    var apply = function () {
      if (dsDisposed) return;
      var d = detectDark();
      if (d !== state.dark) {
        state.dark = d;
        applyThemeClass();
      }
    };
    if (window.MutationObserver) {
      var mo = new MutationObserver(apply);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ds-dark-theme", "data-ds-light-theme", "class"] });
      function observeBody() {
        if (!dsDisposed && document.body) mo.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme", "data-ds-light-theme"] });
      }
      if (document.body) observeBody();
      else document.addEventListener("DOMContentLoaded", observeBody);
      themeCleanup.push(function () {
        mo.disconnect();
        document.removeEventListener("DOMContentLoaded", observeBody);
      });
    }
    if (darkQuery && darkQuery.addEventListener) {
      darkQuery.addEventListener("change", apply);
      themeCleanup.push(function () { darkQuery.removeEventListener("change", apply); });
    }
    /* 属性监听之外再加一条低频对账：宿主重连、主题服务晚到、或者
       data-* 属性没变化但实际配色已经换掉时，光靠 MutationObserver 会一直岔着
       （浅底 + 深色文字那种「洗白」就是这个岔掉的样子）。
       注意只在「主题真的变了」时才跑 apply：apply 里要扫一遍所有 [data-slot]
       做穿透，每 2 秒无条件跑一次会持续触发布局计算，拖动窗口和切主题都会卡。 */
    var themeTimer = setInterval(function () {
      var nowDark = detectDark();
      if (nowDark !== state.dark) apply();
    }, 2500);
    themeCleanup.push(function () { clearInterval(themeTimer); });
  }

  /* ------------------------------------------------------------------ *
   * 右上角主题切换按钮
   *   座位：conversation.session.header.utilities（header 最右侧工具区，list、
   *         replaceRisk=none，不会顶掉官方控件）
   *   唯一的偏好写入口是 theme service 的 setTheme(id)；连续同步只订阅
   *   `theme/change` 事件（不轮询 DOM）。theme 服务缺失时按钮整体不出现。
   * ------------------------------------------------------------------ */
  function isChineseUI() {
    var lang = (navigator.language || navigator.userLanguage || "").toLowerCase();
    return lang.indexOf("zh") === 0;
  }

  function themeServiceOf(context) {
    if (!context || typeof context.get !== "function") return null;
    var service = null;
    try { service = context.get("theme"); } catch (error) { service = null; }
    if (!service || typeof service.getTheme !== "function" || typeof service.setTheme !== "function") return null;
    return service;
  }

  function currentDark(service) {
    try {
      var snapshot = service.getTheme();
      if (snapshot && snapshot.active && snapshot.active.colorScheme) return snapshot.active.colorScheme === "dark";
    } catch (error) { /* 快照不可读时退回 DOM 探测 */ }
    return detectDark();
  }

  function themeToggleIcon(targetDark) {
    if (primitives) {
      var Icon = targetDark ? primitives.IconDarkOutline16 : primitives.IconLightOutline16;
      if (typeof Icon === "function") return React.createElement(Icon, { size: 16 });
    }
    var svg = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", focusable: "false" };
    if (targetDark) {
      return React.createElement("svg", svg,
        React.createElement("path", {
          d: "M13.2 9.6A5.6 5.6 0 0 1 6.4 2.8a5.6 5.6 0 1 0 6.8 6.8Z",
          fill: "currentColor"
        }));
    }
    return React.createElement("svg", svg,
      React.createElement("circle", { cx: 8, cy: 8, r: 3.1, fill: "currentColor" }),
      React.createElement("path", {
        d: "M8 1.4v1.6M8 13v1.6M1.4 8H3M13 8h1.6M3.5 3.5 4.6 4.6M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1",
        stroke: "currentColor",
        strokeWidth: 1.3,
        strokeLinecap: "round"
      }));
  }

  function whaleSettingsIcon() {
    var svg = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", "aria-hidden": "true", focusable: "false" };
    return React.createElement("svg", svg,
      React.createElement("path", { d: "M4 7h10M18 7h2M4 17h2M10 17h10M4 12h2M10 12h10" }),
      React.createElement("circle", { cx: 16, cy: 7, r: 2 }),
      React.createElement("circle", { cx: 8, cy: 17, r: 2 }),
      React.createElement("circle", { cx: 8, cy: 12, r: 2 }));
  }

  /* ------------------------------------------------------------------ *
   * 令牌覆盖（与构建版本无关的透出方案）
   *
   * 这条路径存在的理由：插件 CSS 里的 CSS Modules 类名（.pI_x6G_frame、
   * .wSkVaW_root 等）是构建时哈希出来的，换一个 DSH 版本就会整体失效 ——
   * 那时背景被盖住、玻璃拟态不生效，只能靠肉眼发现。而底色其实全部来自
   * theme 令牌：layout 的 ThemePresenter 会把 snapshot.active.tokens 逐条
   * 写成 body 的内联样式，布局容器再 background:var(--dsw-alias-bg-base)
   * 消费它。所以只要把这两个令牌改成半透明，所有层（不管类名叫什么）都会
   * 一起透出背景，且浅色主题保持官方原值不受影响。
   * ------------------------------------------------------------------ */
  var TOKEN_OVERRIDE_SOURCE = "dsh-official-skin";
  /* 只覆盖侧边栏填充色。
     --dsw-alias-bg-base 是「应用底色」，弹窗 / 设置页 / 菜单也用同一个令牌 ——
     把它改成半透明会连带把面板一起变透明（用户反馈「打开其他面板背景也变透明」）。
     主布局的透出改由「布局主脊 punch-through」负责，面板因此保持官方不透明。 */
  var TOKEN_OVERRIDE_LAYER = {
    "--dsw-specific-sidebar-fill": {
      /* 浅色主题原本是 rgba(255,255,255,0.08)：会在顶部压出一层比页面更亮的白膜，
         同样是「多出来一条带」的观感。和深色一样改成 fully transparent。
         浅色侧边栏玻璃自带 rgba(255,255,255,.18) 的独立规则，不吃这个令牌。 */
      light: "transparent",
      /* 深色主题：这个令牌除了侧边栏，还被两处 Windows 标题栏消费 ——
         `.pI_x6G_frame::before`（40px 标题栏条）与 titleBarOverlay 的 caption 底色。
         0.42 的黑会让顶部出现一条比页面更暗、且没有渐变的实心带，caption 区则被
         压在同一个实心底上，看起来像「窗口没被皮肤覆盖到」。改成 fully transparent
         后条带与页面渐变连成一片，caption 也直接透出背景；侧边栏自身的底色在
         上方 CSS 里另有 !important 覆盖（rgba(13,15,19,.55)），不受影响。 */
      dark: "transparent"
    }
  };

  function installTokenOverrides(context) {
    var settled = false;
    var timer = null;
    var release = null;
    function attempt() {
      if (settled) return true;
      var service = themeServiceOf(context);
      if (service === null || typeof service.overrideTokens !== "function") return false;
      try {
        var result = service.overrideTokens(TOKEN_OVERRIDE_SOURCE, TOKEN_OVERRIDE_LAYER);
        if (typeof result === "function") release = result;
        settled = true;
        return true;
      } catch (error) {
        // 令牌名不被接受（旧版本/自定义主题注册表）时静默放弃，CSS 路径仍在
        return false;
      }
    }
    themeCleanup.push(function () {
      settled = true;
      if (timer !== null) { clearInterval(timer); timer = null; }
      var fn = release;
      release = null;
      if (typeof fn === "function") {
        try { fn(); } catch (releaseError) { /* ignore */ }
      }
    });
    if (attempt()) return;
    // theme 服务可能晚于本插件就绪：轮询一段时间后放弃（不阻塞、不抛错）
    var attempts = 0;
    timer = setInterval(function () {
      attempts += 1;
      if (attempt() || attempts > 60) { clearInterval(timer); timer = null; }
    }, 500);
  }

  /* 兜底按钮：不再依赖插槽渲染。
     会话 header 在没有活跃会话时整块不渲染（renderOutletContent 对
     scope==="session" 且 sessionId===undefined 的插槽直接返回 fallback），
     shell.overlay 座位也受插槽系统/布局时机影响 —— 实测两个座位都可能不出现。
     这里直接往 body 上挂一个 fixed 定位的普通 button，完全不经过 React 插槽，
     只要插件 apply 成功就一定看得见。header 座位真有可见按钮时自动让位。 */
  function toggleIconMarkup(targetDark) {
    if (targetDark) {
      return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M13.2 9.6A5.6 5.6 0 0 1 6.4 2.8a5.6 5.6 0 1 0 6.8 6.8Z" fill="currentColor"/></svg>';
    }
    return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="3.1" fill="currentColor"/><path d="M8 1.4v1.6M8 13v1.6M1.4 8H3M13 8h1.6M3.5 3.5 4.6 4.6M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  }

  /* 点一下就把主题翻过去；theme 服务暂时拿不到（客户端正在重连）时，
     每 400ms 重试一次，最多 8 次 —— 否则点了完全没反应，只能等重连完再点。 */
  function requestThemeFlip() {
    if (dsDisposed) return;
    if (flipRetryTimer !== null) { clearTimeout(flipRetryTimer); flipRetryTimer = null; }
    var tries = 0;
    (function attempt() {
      flipRetryTimer = null;
      if (dsDisposed) return;
      var ctx = window.__dshDsToggleContext;
      var service = themeServiceOf(ctx);
      if (service !== null) {
        /* 目标值以「页面当前真实配色」为准（detectDark 读 body 属性）。
           用 service.getTheme() 的快照会在宿主还没重渲染时给出上一次的状态，
           于是 setTheme 被写成「当前已经是这个值」，点击看起来完全没反应。 */
        var nextDark = !detectDark();
        /* v1.4.0：在 setTheme 之前就按下背景动画，让暂停窗口从宿主同步重渲染
           那一刻开始计算（之前等 MutationObserver 回调才暂停，已经晚了一步）。 */
        pauseAnimations(700);
        try {
          service.setTheme(nextDark ? "dark" : "light");
        } catch (flipError) {
          if (window.console && console.warn) console.warn("[dsh-official-skin] setTheme failed:", flipError);
        }
        return;
      }
      tries += 1;
      if (tries > 8) {
        if (window.console && console.warn) console.warn("[dsh-official-skin] theme service unavailable");
        return;
      }
      if (typeof setTimeout === "function") flipRetryTimer = setTimeout(attempt, 400);
    })();
  }

  function installFloatingButton(context) {
    if (!document.body) return;
    /* 每个实例独占自己的 DOM 节点与订阅；销毁时一并移除，避免旧监听器
       在重新 activate 后继续修改新按钮或读取已失效的 context。 */
    window.__dshDsToggleContext = context;
    var stale = document.getElementById("dsh-ds-theme-btn");
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    var btn = document.createElement("button");
    btn.id = "dsh-ds-theme-btn";
    btn.type = "button";
    btn.className = "dsh-ds-theme-toggle";
    btn.setAttribute("data-dsh-deepseek-bg", "theme-toggle-dom");
    btn.style.cssText = "position:fixed;top:46px;right:20px;z-index:2147483000;pointer-events:auto;-webkit-app-region:no-drag;";
    document.body.appendChild(btn);
    btn.addEventListener("click", requestThemeFlip);
    var zh = isChineseUI();
    function sync() {
      if (dsDisposed) return;
      var service = themeServiceOf(window.__dshDsToggleContext);
      var dark = service === null ? detectDark() : currentDark(service);
      var label = dark ? (zh ? "切换到浅色主题" : "Switch to light theme")
        : (zh ? "切换到深色主题" : "Switch to dark theme");
      if (btn.title !== label) {
        btn.title = label;
        btn.setAttribute("aria-label", label);
        btn.innerHTML = toggleIconMarkup(!dark);
      }
      /* header 座位真有可见按钮时让位，避免右上角出现两个 */
      var visible = false;
      var nodes = document.querySelectorAll('[data-dsh-deepseek-bg="theme-toggle"]:not(.dsh-ds-theme-toggle--floating)');
      for (var i = 0; i < nodes.length; i += 1) {
        var box = nodes[i].getBoundingClientRect();
        if (box.width > 2 && box.height > 2) { visible = true; break; }
      }
      var nextDisplay = visible ? "none" : "inline-flex";
      if (btn.style.display !== nextDisplay) btn.style.display = nextDisplay;
    }
    sync();
    var offTheme = typeof context.on === "function" ? context.on("theme/change", sync) : null;
    var mo = null;
    if (window.MutationObserver && document.body) {
      mo = new MutationObserver(sync);
      mo.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme", "data-ds-light-theme"] });
    }
    /* v1.4.0：壳层切换事件立即对账；兜底轮询从 1500ms 放宽到 3000ms。 */
    var onShellChange = function () { sync(); };
    window.addEventListener("dsh-ds-shell-change", onShellChange);
    var poll = setInterval(sync, 3000);
    themeCleanup.push(function () {
      clearInterval(poll);
      window.removeEventListener("dsh-ds-shell-change", onShellChange);
      if (mo) mo.disconnect();
      if (typeof offTheme === "function") offTheme();
      btn.removeEventListener("click", requestThemeFlip);
      if (btn.parentNode) btn.parentNode.removeChild(btn);
    });
  }

  /* 鲸跃云澜触发设置：原生 DOM 浮层，不依赖新槽位。入口由 ThemeToggle 同组按钮打开；
     控件只改本地配置，不调用宿主发送、不打断正在生成的回复。 */
  function installLeapSettingsPanel() {
    if (!document.body || document.getElementById("dsh-ds-whale-settings")) return;
    var api = window.__dshDsWhale;
    if (!api || typeof api.setConfig !== "function") return;
    var zh = isChineseUI();
    var t = function (cn, en) { return zh ? cn : en; };
    var panel = document.createElement("section");
    panel.id = "dsh-ds-whale-settings";
    panel.className = "dsh-ds-whale-settings";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "dsh-ds-whale-settings-title");
    panel.innerHTML =
      '<div class="dsh-ds-ws-head"><div><div class="dsh-ds-ws-kicker">DSH · OFFICIAL SKIN</div>' +
      '<h2 id="dsh-ds-whale-settings-title">' + t("鲸跃云澜 · 触发设置", "Whale over Cloud Waves · triggers") + '</h2></div>' +
      '<button type="button" class="dsh-ds-ws-close" aria-label="' + t("关闭", "Close") + '">×</button></div>' +
      '<p class="dsh-ds-ws-intro">' + t("首页与对话页使用同一套官方点阵 / 代码鲸美术：首页按周期呈现「鲸跃云澜」，发送消息、回复结束与预览在浅色对话页背景叠鲸，不请求模型发消息。修改后请点“保存设置”生效；关闭面板会放弃未保存的修改。", "Home and conversations share the same official dot / code whale artwork. “Whale over Cloud Waves” replays on a cadence on Home; after sending, when a reply finishes, and on preview, the whale appears behind light-theme conversations. No message is sent to the model. Choose “Save settings” to apply your edits; closing the panel discards unsaved changes.") + '</p>' +
      '<div class="dsh-ds-ws-group">' +
      '<label class="dsh-ds-ws-check"><input type="checkbox" data-ws="homeAuto"><span><b>' + t("空白首页自动重播", "Automatic replay on Home") + '</b><small>' + t("官方鲸 · 浅色、无草稿时按周期播放", "Official whale · light theme, empty draft") + '</small></span></label>' +
      '<label class="dsh-ds-ws-check"><input type="checkbox" data-ws="onSend"><span><b>' + t("发送消息后 · 鲸跃云澜", "Whale over Cloud Waves · after sending") + '</b><small>' + t("默认开启 · 官方同款点阵 / 代码鲸 · 不代你发送任何内容", "On by default · official dot / code whale · never sends a message for you") + '</small></span></label>' +
      '<label class="dsh-ds-ws-check"><input type="checkbox" data-ws="onReplyComplete"><span><b>' + t("回复结束后 · 鲸跃云澜", "Whale over Cloud Waves · after a reply") + '</b><small>' + t("默认开启 · 含停止 / 失败的本轮结束 · 仅限当前会话", "On by default · includes stopped / failed turns · current session only") + '</small></span></label>' +
      '</div>' +
      '<div class="dsh-ds-ws-times">' +
      '<label><span>' + t("自动重播间隔", "Replay interval") + '</span><span class="dsh-ds-ws-unit"><input type="number" data-ws="intervalSec" min="5" max="120" step="1" inputmode="decimal"> ' + t("秒", "s") + '</span></label>' +
      '<label><span>' + t("进入首页后的首次等待", "First wait on Home") + '</span><span class="dsh-ds-ws-unit"><input type="number" data-ws="firstSec" min="0.5" max="60" step="0.5" inputmode="decimal"> ' + t("秒", "s") + '</span></label>' +
      '</div>' +
      '<div class="dsh-ds-ws-status" aria-live="polite"></div>' +
      '<div class="dsh-ds-ws-actions"><button type="button" data-ws-action="preview">' + t("预览鲸跃云澜", "Preview once") + '</button><button type="button" data-ws-action="reset">' + t("恢复默认", "Reset defaults") + '</button><button type="button" class="dsh-ds-ws-primary dsh-ds-ws-save" data-ws-action="save">' + t("保存设置", "Save settings") + '</button></div>';
    document.body.appendChild(panel);
    var home = panel.querySelector('[data-ws="homeAuto"]');
    var send = panel.querySelector('[data-ws="onSend"]');
    var reply = panel.querySelector('[data-ws="onReplyComplete"]');
    var interval = panel.querySelector('[data-ws="intervalSec"]');
    var first = panel.querySelector('[data-ws="firstSec"]');
    var status = panel.querySelector(".dsh-ds-ws-status");
    var closeBtn = panel.querySelector(".dsh-ds-ws-close");

    var saved = api.getConfig();
    var draft = saved;
    var dirty = false;
    var notice = "";
    var errorDetail = "";
    function applyToForm(c) {
      home.checked = c.homeAuto;
      send.checked = c.onSend;
      reply.checked = c.onReplyComplete;
      interval.value = String(Math.round(c.intervalMs / 100) / 10);
      first.value = String(Math.round(c.firstDelayMs / 100) / 10);
    }
    function readDraft() {
      return {
        homeAuto: !!home.checked,
        onSend: !!send.checked,
        onReplyComplete: !!reply.checked,
        intervalMs: Number(interval.value) * 1000,
        firstDelayMs: Number(first.value) * 1000
      };
    }
    function sameDraft(a, b) {
      return a.homeAuto === b.homeAuto && a.onSend === b.onSend && a.onReplyComplete === b.onReplyComplete &&
        Math.abs(a.intervalMs - b.intervalMs) < 0.5 && Math.abs(a.firstDelayMs - b.firstDelayMs) < 0.5;
    }
    function clearInvalid() {
      interval.removeAttribute("aria-invalid");
      first.removeAttribute("aria-invalid");
    }
    function baseNote(c) {
      var s = api.getState();
      var note = "";
      if (s.prefersReduced) note = t("系统“减少动态效果”已开启，鲸跃云澜已暂停；打开系统动画后恢复。", "Reduced motion is on: Whale over Cloud Waves is paused until system animations are enabled.");
      else if (s.themeDark) note = t("当前是深色主题，鲸跃云澜只在浅色主题呈现。", "Dark theme is active: Whale over Cloud Waves appears only in the light theme.");
      else if (!s.host || !s.host.available) note = t("官方会话状态不可用：首页周期与手工预览仍可用，发送 / 回复触发暂不可用。", "Session state unavailable: Home cadence and manual preview still work; send / reply triggers are temporarily unavailable.");
      else note = t("浅色已就绪 · 周期 ", "Light theme ready · cadence ") + (c.homeAuto ? t("开", "on") : t("关", "off")) + " · " + t("发送", "send") + " " + (c.onSend ? "✓" : "–") + " · " + t("回复结束", "reply") + " " + (c.onReplyComplete ? "✓" : "–");
      return note;
    }
    function renderStatus() {
      var note = "";
      var tone = "";
      if (notice === "error") {
        note = t("尚未保存：", "Not saved: ") + errorDetail;
        tone = "error";
      } else if (notice === "saved") {
        note = t("已保存并生效 · ", "Saved and applied · ") + baseNote(saved);
        tone = "saved";
      } else if (dirty) {
        note = notice === "reset" ? t("已填入默认值，尚未保存 · 点击“保存设置”后生效", "Defaults filled in, not saved yet · choose “Save settings” to apply.") : t("有未保存的修改 · 点击“保存设置”后生效", "Unsaved changes · choose “Save settings” to apply.");
        tone = "dirty";
      } else {
        note = baseNote(saved);
      }
      status.textContent = note;
      status.setAttribute("data-ws-tone", tone);
    }
    function setOpen(open) {
      var buttons = document.querySelectorAll(".dsh-ds-whale-settings-toggle");
      for (var i = 0; i < buttons.length; i += 1) buttons[i].setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      saved = api.getConfig();
      applyToForm(saved);
      draft = readDraft();
      dirty = false;
      notice = "";
      errorDetail = "";
      clearInvalid();
      renderStatus();
      if (open) {
        if (home && home.focus) { try { home.focus({ preventScroll: true }); } catch (focusError) { home.focus(); } }
      }
    }
    function onToggle(event) { event.stopPropagation(); setOpen(panel.hidden); }
    function onEdit() {
      draft = readDraft();
      dirty = !sameDraft(draft, saved);
      notice = "";
      errorDetail = "";
      clearInvalid();
      renderStatus();
    }
    function saveDraft() {
      var next = readDraft();
      var problems = [];
      if (!isFinite(next.intervalMs) || next.intervalMs < 5000 || next.intervalMs > 120000) {
        interval.setAttribute("aria-invalid", "true");
        problems.push(t("自动重播间隔需为 5–120 秒", "Replay interval must be 5–120 seconds"));
      } else interval.removeAttribute("aria-invalid");
      if (!isFinite(next.firstDelayMs) || next.firstDelayMs < 500 || next.firstDelayMs > 60000) {
        first.setAttribute("aria-invalid", "true");
        problems.push(t("首次等待需为 0.5–60 秒", "First wait must be 0.5–60 seconds"));
      } else first.removeAttribute("aria-invalid");
      if (problems.length) {
        errorDetail = problems.join(t("；", "; "));
        notice = "error";
        renderStatus();
        return;
      }
      saved = api.setConfig(next);
      applyToForm(saved);
      draft = readDraft();
      dirty = false;
      errorDetail = "";
      notice = "saved";
      renderStatus();
    }
    function onPanelClick(event) {
      event.stopPropagation();
      var action = event.target && event.target.getAttribute ? event.target.getAttribute("data-ws-action") : null;
      if (action === "save") {
        saveDraft();
      } else if (action === "reset") {
        var defaults = typeof api.getDefaultConfig === "function" ? api.getDefaultConfig() : {
          homeAuto: true, onSend: true, onReplyComplete: true,
          intervalMs: 9000, firstDelayMs: 1800
        };
        applyToForm(defaults);
        draft = readDraft();
        dirty = !sameDraft(draft, saved);
        errorDetail = "";
        clearInvalid();
        notice = dirty ? "reset" : "";
        renderStatus();
      } else if (action === "preview") {
        api.trigger("preview");
        renderStatus();
      }
    }
    function onConfig(event) {
      saved = api.getConfig();
      if (panel.hidden) return;
      if (!dirty) {
        applyToForm(saved);
        draft = readDraft();
      }
      renderStatus();
    }
    function onKeyDown(event) { if (!panel.hidden && event.key === "Escape") { event.preventDefault(); setOpen(false); } }
    function onPanelKeyDown(event) {
      if (event.key === "Enter" && event.target && event.target.matches && event.target.matches('input[type="number"]')) {
        event.preventDefault();
        saveDraft();
      }
    }
    function onOutside(event) {
      if (panel.hidden) return;
      if (panel.contains(event.target)) return;
      if (event.target && event.target.closest && event.target.closest(".dsh-ds-whale-settings-toggle")) return;
      setOpen(false);
    }
    panel.addEventListener("click", onPanelClick);
    panel.addEventListener("keydown", onPanelKeyDown);
    home.addEventListener("change", onEdit);
    send.addEventListener("change", onEdit);
    reply.addEventListener("change", onEdit);
    interval.addEventListener("input", onEdit);
    interval.addEventListener("change", onEdit);
    first.addEventListener("input", onEdit);
    first.addEventListener("change", onEdit);
    closeBtn.addEventListener("click", function () { setOpen(false); });
    window.addEventListener("dsh-ds-open-whale-settings", onToggle);
    window.addEventListener("dsh-ds-whale-config", onConfig);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside, true);
    renderStatus();
    themeCleanup.push(function () {
      window.removeEventListener("dsh-ds-open-whale-settings", onToggle);
      window.removeEventListener("dsh-ds-whale-config", onConfig);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside, true);
      if (panel.parentNode) panel.parentNode.removeChild(panel);
    });
  }

  function registerThemeToggle(context) {
    if (!context || !context.slots || typeof context.slots.inject !== "function") return;
    if (typeof React === "undefined" || !React || typeof React.createElement !== "function") return;
    /* 点击处理器统一从这里取服务实例（以前只有 DOM 兜底按钮会赋值，
       去掉兜底后必须在这里挂，否则点击拿不到主题服务）。 */
    window.__dshDsToggleContext = context;
    var zh = isChineseUI();

    /* 主题服务的取用全部做成「渲染时惰性解析」：不在 apply 阶段 inject("theme")，
       否则 theme 迟迟不出现时这条子 fiber 会停在 PENDING，把 web boot 的
       loader.await()/activate 断言一起拖死。读不到服务时退回 DOM 探测（layout 的
       ThemePresenter 会把 data-ds-dark-theme 同步写到 body，两者等价）。 */
    function readDark() {
      var service = themeServiceOf(context);
      return service === null ? detectDark() : currentDark(service);
    }

    function ThemeToggle(props) {
      var floating = !!(props && props.variant === "floating");
      var pair = React.useState(readDark);
      var renderedDark = pair[0];
      var setRenderedDark = pair[1];
      /* 兜底座位只在「header 里没有我们的按钮」时才显示，
         避免有会话时右上角出现两个一样的按钮 */
      var hidePair = React.useState(false);
      var hidden = hidePair[0];
      var setHidden = hidePair[1];
      React.useEffect(function () {
        var sync = function () { if (!dsDisposed) setRenderedDark(readDark()); };
        sync();
        var off = typeof context.on === "function" ? context.on("theme/change", sync) : undefined;
        var mo = null;
        if (window.MutationObserver && document.body) {
          mo = new MutationObserver(sync);
          mo.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme", "data-ds-light-theme"] });
        }
        var poll = null;
        var rafId = 0;
        var shortTimer = null;
        var onChange = null;
        if (floating) {
          var check = function () {
            if (dsDisposed) return;
            /* 只有「真的看得见」的 header 按钮才让浮动按钮让位：
               header 容器可能整块 display:none（无活跃会话），此时它的按钮仍在 DOM 里，
               按选择器判断会把两个按钮一起藏起来（正是此前按钮消失的原因）。 */
            var nodes = document.querySelectorAll('[data-dsh-deepseek-bg="theme-toggle"]:not(.dsh-ds-theme-toggle--floating)');
            var visible = false;
            for (var i = 0; i < nodes.length; i += 1) {
              var box = nodes[i].getBoundingClientRect();
              if (box.width > 2 && box.height > 2) { visible = true; break; }
            }
            setHidden(visible);
          };
          check();
          /* v1.4.0：不再每 600ms 做 querySelectorAll + getBoundingClientRect。
             视图级切换由 dsh-ds-shell-change 事件即时触发；resize 时补查；
             极低频兜底轮询只防御宿主不经这些信号换 header。 */
          poll = setInterval(check, 2000);
          /* 600ms 轮询在「新建会话」这一刻太慢：欢迎页的浮动按钮还在，header 的
             按钮已经挂上，两张图标会同时出现小半秒。视图级切换时立刻补查三次
             （当帧 / 下一帧 / 120ms 后），把重叠窗口压到一帧以内。 */
          onChange = function () {
            if (dsDisposed) return;
            check();
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(function () { rafId = 0; check(); });
            if (shortTimer !== null) clearTimeout(shortTimer);
            shortTimer = setTimeout(function () { shortTimer = null; check(); }, 120);
          };
          window.addEventListener("dsh-ds-shell-change", onChange);
          window.addEventListener("resize", onChange, { passive: true });
        }
        return function () {
          if (typeof off === "function") off();
          if (mo) mo.disconnect();
          if (poll) clearInterval(poll);
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          if (shortTimer !== null) { clearTimeout(shortTimer); shortTimer = null; }
          if (onChange) window.removeEventListener("dsh-ds-shell-change", onChange);
          if (onChange) window.removeEventListener("resize", onChange);
        };
      }, [floating]);
      if (floating && hidden) return null;
      var targetDark = !renderedDark;
      var label = targetDark ? (zh ? "切换到深色主题" : "Switch to dark theme")
        : (zh ? "切换到浅色主题" : "Switch to light theme");
      var themeButton = React.createElement("button", {
        type: "button",
        className: floating ? "dsh-ds-theme-toggle dsh-ds-theme-toggle--floating" : "dsh-ds-theme-toggle",
        /* 两种变体必须用不同的值：查「header 按钮是否可见」时若把自己也算进去，
           floating 按钮会判定「已有可见按钮」而隐藏自己，无会话时两个按钮一起消失。 */
        "data-dsh-deepseek-bg": floating ? "theme-toggle-overlay" : "theme-toggle",
        title: label,
        "aria-label": label,
        onClick: function (event) {
          /* 目标值必须「点击瞬间」读当前主题：用渲染期算出的 targetDark 会在
             React 尚未重渲染时给出上一次的目标，setTheme 因 preference 未变直接
             return，表现为「点两下才切换一次」。 */
          window.__dshDsToggleContext = context;
          requestThemeFlip();
        }
      }, themeToggleIcon(targetDark));
      var settingsLabel = zh ? "鲸跃云澜触发设置" : "Whale over Cloud Waves settings";
      var settingsButton = React.createElement("button", {
        type: "button",
        className: (floating ? "dsh-ds-theme-toggle dsh-ds-theme-toggle--floating dsh-ds-whale-settings-toggle" : "dsh-ds-theme-toggle dsh-ds-whale-settings-toggle"),
        "data-dsh-deepseek-bg": "whale-settings",
        title: settingsLabel,
        "aria-label": settingsLabel,
        "aria-haspopup": "dialog",
        "aria-expanded": "false",
        onClick: function (event) {
          if (event && event.stopPropagation) event.stopPropagation();
          if (window.__dshDsWhale && typeof window.__dshDsWhale.openSettings === "function") window.__dshDsWhale.openSettings();
        }
      }, whaleSettingsIcon());
      return React.createElement(React.Fragment, null, themeButton, settingsButton);
    }

    try {
      context.slots.inject("conversation.session.header.utilities", function () {
        return context.slots.register({
          name: "conversation.session.header.utilities",
          id: "dsh-official-skin:theme-toggle",
          order: 15,
          registrant: "dsh-official-skin",
          inject: function () { return {}; }
        }, ThemeToggle);
      });
    } catch (error) {
      // 座位缺失/已被替换时按钮不出现，背景效果本身不受影响
      if (window.console && console.error) console.error("[dsh-official-skin] theme toggle slot unavailable:", error);
    }

    /* 兜底：会话 header 在没有活跃会话时整块不渲染（renderOutletContent 对
       scope==="session" 且 sessionId===undefined 的插槽直接返回 fallback），
       此时上面那个座位不会出现，改由 root 级的 shell.overlay 补一个固定右上角的按钮 */
    try {
      context.slots.inject("shell.overlay", function () {
        return context.slots.register({
          name: "shell.overlay",
          id: "dsh-official-skin:theme-toggle-overlay",
          order: 60,
          registrant: "dsh-official-skin",
          inject: function () { return { variant: "floating" }; }
        }, ThemeToggle);
      });
    } catch (error) {
      if (window.console && console.error) console.error("[dsh-official-skin] overlay toggle slot unavailable:", error);
      /* 插槽彻底不可用时的最后兜底：只有走到这里才建 DOM 固定按钮。
         以前是 boot 时无条件创建，结果「无活跃会话」（新建会话欢迎页）时它和
         shell.overlay 的浮动按钮同时出现 —— 46px / 56px 错开 10px，就是右上角
         看起来「两层图标」的那一幕。 */
      try { installFloatingButton(context); } catch (floatingError) {
        if (window.console && console.error) console.error("[dsh-official-skin] floating toggle failed:", floatingError);
      }
    }
  }

  /* fail-open：背景是纯装饰，任何一步（WebGL 不可用、查询选择器异常、DOM 结构变化）
     都不允许把异常抛出去 —— 抛出会让本条目 fiber 失败，web boot 的 activate 断言
     直接掀掉整个界面。 */
  try {
    boot();
  } catch (bootError) {
    if (window.console && console.error) console.error("[dsh-official-skin] boot failed:", bootError);
  }
  try {
    registerThemeToggle(ctx);
  } catch (toggleError) {
    if (window.console && console.error) console.error("[dsh-official-skin] theme toggle failed:", toggleError);
  }
  try {
    installTokenOverrides(ctx);
  } catch (tokenError) {
    if (window.console && console.error) console.error("[dsh-official-skin] token override failed:", tokenError);
  }
}

    exports.apply = apply;
    exports.inject = ["slots"];
    return module.exports;
  }
});
