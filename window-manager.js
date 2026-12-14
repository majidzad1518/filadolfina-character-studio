/* Filadolfina Character Studio — centralized workspace window manager */
(function (w, d) {
  'use strict';
  if (w.FDCSWindowManager) return;

  const STYLE_ID = 'fdcs-window-manager-v2';
  const STATE_KEY = 'fdcs-window-manager-v2';
  const PANEL_META = [
    ['.fdcs-tools-card', 'ابزارها'],
    ['.fdcs-rig-card', 'ریگینگ'],
    ['.fdcs-layers-card', 'لایه‌ها'],
    ['.fdcs-properties-card', 'تنظیمات'],
    ['.fdcs-code-panel', 'کدنویسی'],
    ['.fdcs-timeline', 'تایم‌لاین']
  ];
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const css = `
#fdcs-overlay{--wm-left:250px;--wm-right:270px;--wm-timeline:32vh;height:100dvh!important;min-height:0!important;overflow:hidden!important;display:flex!important;flex-direction:column!important}
#fdcs-overlay .fdcs-main{display:grid!important;grid-template-columns:minmax(180px,var(--wm-left)) 8px minmax(280px,1fr) 8px minmax(180px,var(--wm-right))!important;grid-template-rows:minmax(0,1fr)!important;grid-template-areas:'left split-left stage split-right right'!important;gap:0!important;min-height:0!important;height:auto!important;max-height:none!important;flex:1 1 0!important;overflow:hidden!important}
#fdcs-overlay .fdcs-left{grid-area:left!important;display:grid!important;grid-template-rows:minmax(0,var(--wm-props,42%)) 8px minmax(0,1fr)!important;grid-template-columns:minmax(0,1fr)!important;min-width:0!important;min-height:0!important;width:auto!important;height:100%!important;max-width:none!important;overflow:hidden!important;resize:none!important}
#fdcs-overlay .fdcs-right{grid-area:right!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,var(--wm-tools,34%)) 8px minmax(0,var(--wm-rig,50%)) 8px minmax(0,1fr)!important;min-width:0!important;min-height:0!important;width:auto!important;height:100%!important;max-width:none!important;overflow:hidden!important;resize:none!important}
#fdcs-overlay .fdcs-stage{grid-area:stage!important;min-width:0!important;min-height:0!important;width:100%!important;height:100%!important;overflow:auto!important;resize:none!important}
#fdcs-overlay .fdcs-left>.fdcs-panel,#fdcs-overlay .fdcs-right>.fdcs-panel{min-width:0!important;min-height:0!important;width:100%!important;height:100%!important;max-height:none!important;overflow:auto!important;grid-column:1!important}
#fdcs-overlay .fdcs-left>.fdcs-panel:nth-of-type(1){grid-row:1!important}
#fdcs-overlay .fdcs-left>.fdcs-panel:nth-of-type(2){grid-row:3!important}
#fdcs-overlay .fdcs-right>.fdcs-tools-card{grid-row:1!important}
#fdcs-overlay .fdcs-right>.fdcs-rig-card{grid-row:3!important}
#fdcs-overlay .fdcs-right>.fdcs-layers-card{grid-row:5!important}
#fdcs-overlay .fdcs-splitter{z-index:20!important;touch-action:none!important;user-select:none!important;position:relative!important}
#fdcs-overlay .fdcs-splitter.horizontal{width:8px!important;min-width:8px!important;grid-row:1!important;cursor:col-resize!important}
#fdcs-overlay .fdcs-splitter.inner{width:100%!important;height:8px!important;min-height:8px!important;grid-column:1!important;cursor:row-resize!important}
#fdcs-overlay .fdcs-left>.fdcs-splitter.inner{grid-row:2!important}
#fdcs-overlay .fdcs-right>.fdcs-splitter.inner.wm-right-first{grid-row:2!important}
#fdcs-overlay .fdcs-right>.fdcs-splitter.inner.wm-right-second{grid-row:4!important}
#fdcs-overlay .fdcs-timeline{position:relative!important;flex:0 0 auto!important;height:var(--wm-timeline)!important;min-height:220px!important;max-height:46vh!important;overflow:hidden!important;resize:none!important}
#fdcs-overlay .fdcs-panel.is-floating,#fdcs-overlay .fdcs-timeline.is-floating{position:fixed!important;z-index:100800!important;width:min(560px,calc(100vw - 24px))!important;height:min(70vh,680px)!important;max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - 16px)!important;box-shadow:0 20px 70px #000b!important}
#fdcs-overlay .fdcs-wm-head{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:-10px;z-index:4;margin:-10px -10px 8px;padding:7px 10px;background:#17263a;border-bottom:1px solid #30445f;cursor:grab;touch-action:none}
#fdcs-overlay .fdcs-wm-head:active{cursor:grabbing}
#fdcs-overlay .fdcs-wm-actions{display:flex;gap:4px;flex:none}
#fdcs-overlay .fdcs-wm-actions button{padding:2px 7px;font-size:11px}
#fdcs-overlay .fdcs-wm-resize{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 45%,#7192b7 46%,#7192b7 55%,transparent 56%)}
#fdcs-overlay .fdcs-wm-collapsed{height:40px!important;min-height:40px!important;max-height:40px!important;overflow:hidden!important}
@media(max-width:900px){
 #fdcs-overlay{height:auto!important;min-height:100dvh!important;overflow-y:auto!important}
 #fdcs-overlay .fdcs-main{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;grid-template-rows:minmax(360px,55vh) auto!important;grid-template-areas:'stage stage' 'left right'!important;gap:8px!important;overflow:visible!important;flex:none!important}
 #fdcs-overlay .fdcs-stage{min-height:360px!important;height:55vh!important}
 #fdcs-overlay .fdcs-left,#fdcs-overlay .fdcs-right{height:440px!important;min-height:320px!important}
 #fdcs-overlay .fdcs-splitter{display:none!important}
 #fdcs-overlay .fdcs-timeline{height:320px!important;max-height:none!important}
}
@media(max-width:620px){
 #fdcs-overlay .fdcs-main{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(320px,50vh) auto auto!important;grid-template-areas:'stage' 'left' 'right'!important}
 #fdcs-overlay .fdcs-stage{height:50vh!important;min-height:320px!important}
 #fdcs-overlay .fdcs-left,#fdcs-overlay .fdcs-right{height:420px!important}
}
`;

  function installStyle(root) {
    if (d.getElementById(STYLE_ID)) return;
    const style = d.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    (root || d.head).appendChild(style);
  }

  function bindAssistant(root) {
    const assistant = root.querySelector('#fdcs-ai-window,.fdcs-ai-window,.fdcs-assistant-window,[data-fdcs-window="assistant"]');
    const top = root.querySelector('.fdcs-top');
    if (!assistant || !top) return false;

    let button = top.querySelector('[data-wm-assistant]');
    if (!button) {
      button = d.createElement('button');
      button.type = 'button';
      button.dataset.wmAssistant = '1';
      button.textContent = '✦ دستیار';
      top.appendChild(button);
    }
    if (button.dataset.wmBound !== '1') {
      button.dataset.wmBound = '1';
      button.addEventListener('click', () => {
        const opening = assistant.hidden || !assistant.classList.contains('is-floating');
        assistant.hidden = false;
        assistant.classList.toggle('is-floating');
        if (assistant.classList.contains('is-floating')) {
          assistant.style.position = 'fixed';
          assistant.style.zIndex = '100900';
          assistant.style.left = '24px';
          assistant.style.bottom = '24px';
          assistant.style.right = 'auto';
          assistant.style.top = 'auto';
          assistant.style.width = 'min(420px,calc(100vw - 24px))';
          assistant.style.height = 'min(70vh,640px)';
          assistant.style.maxWidth = 'calc(100vw - 16px)';
          assistant.style.maxHeight = 'calc(100dvh - 16px)';
          assistant.style.resize = 'both';
          assistant.style.overflow = 'auto';
        } else {
          ['position','zIndex','left','bottom','right','top','width','height','maxWidth','maxHeight','resize','overflow'].forEach(k => assistant.style[k] = '');
        }
      });
    }
    return true;
  }

  function init(root) {
    if (!root || root.dataset.fdcsWindowManager === '2') return false;
    const main = root.querySelector('.fdcs-main');
    const left = root.querySelector('.fdcs-left');
    const right = root.querySelector('.fdcs-right');
    const stage = root.querySelector('.fdcs-stage');
    const timeline = root.querySelector('.fdcs-timeline');
    if (!main || !left || !right || !stage || !timeline) return false;

    const leftPanels = [left.querySelector('.fdcs-properties-card'), left.querySelector('.fdcs-code-panel')].filter(Boolean);
    const tools = right.querySelector('.fdcs-tools-card');
    const rig = right.querySelector('.fdcs-rig-card');
    const layers = right.querySelector('.fdcs-layers-card');
    if (!tools || !rig || !layers || leftPanels.length < 2) return false;

    // Mark initialized only after every required workspace node is available.
    root.dataset.fdcsWindowManager = '2';
    installStyle(root);

    // Remove legacy splitters before constructing the one authoritative set.
    root.querySelectorAll('.fdcs-splitter').forEach(el => el.remove());

    let state = {};
    try { state = JSON.parse(w.localStorage.getItem(STATE_KEY) || '{}') || {}; } catch (_) {}
    const save = () => { try { w.localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (_) {} };
    const apply = () => {
      root.style.setProperty('--wm-left', clamp(Number(state.left) || 250, 180, 360) + 'px');
      root.style.setProperty('--wm-right', clamp(Number(state.right) || 270, 180, 360) + 'px');
      root.style.setProperty('--wm-timeline', clamp(Number(state.timeline) || 32, 22, 46) + 'vh');
      root.style.setProperty('--wm-props', clamp(Number(state.props) || 42, 25, 75) + '%');
      root.style.setProperty('--wm-tools', clamp(Number(state.tools) || 34, 20, 65) + '%');
      root.style.setProperty('--wm-rig', clamp(Number(state.rig) || 50, 20, 70) + '%');
    };

    function addSeparator(parent, className, label, before, onDelta, gridArea) {
      const el = d.createElement('div');
      el.className = 'fdcs-splitter ' + className;
      el.tabIndex = 0;
      el.setAttribute('role', 'separator');
      el.setAttribute('aria-label', label);
      if (gridArea) el.style.gridArea = gridArea;
      parent.insertBefore(el, before);
      let pointer = null;
      const down = e => {
        if (e.button !== 0) return;
        e.preventDefault();
        pointer = e.pointerId;
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      };
      const move = e => {
        if (pointer !== e.pointerId) return;
        onDelta(e.clientX - (el._x || e.clientX), e.clientY - (el._y || e.clientY));
        el._x = e.clientX; el._y = e.clientY;
      };
      const up = e => {
        if (pointer !== e.pointerId) return;
        pointer = null; el._x = null; el._y = null; save();
      };
      el.addEventListener('pointerdown', e => { el._x = e.clientX; el._y = e.clientY; down(e); });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('keydown', e => {
        const step = e.shiftKey ? 24 : 8;
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        onDelta(e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0,
          e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0);
        apply(); save();
      });
      return el;
    }

    addSeparator(main, 'horizontal', 'تغییر عرض ستون چپ', stage,
      dx => { state.left = clamp((Number(state.left) || 250) + dx, 180, 360); apply(); }, 'split-left');
    addSeparator(main, 'horizontal', 'تغییر عرض ستون راست', right,
      dx => { state.right = clamp((Number(state.right) || 270) - dx, 180, 360); apply(); }, 'split-right');

    addSeparator(left, 'inner', 'تغییر ارتفاع تنظیمات', leftPanels[1],
      (dx, dy) => { state.props = clamp((Number(state.props) || 42) + dy / Math.max(260, left.clientHeight) * 100, 25, 75); apply(); });
    const rightSep1 = addSeparator(right, 'inner wm-right-first', 'تغییر ارتفاع ابزارها', rig,
      (dx, dy) => { state.tools = clamp((Number(state.tools) || 34) + dy / Math.max(260, right.clientHeight) * 100, 20, 65); apply(); });
    const rightSep2 = addSeparator(right, 'inner wm-right-second', 'تغییر ارتفاع ریگینگ', layers,
      (dx, dy) => { state.rig = clamp((Number(state.rig) || 50) + dy / Math.max(260, right.clientHeight) * 100, 20, 70); apply(); });
    rightSep1.classList.add('wm-right-first');
    rightSep2.classList.add('wm-right-second');

    const grip = d.createElement('div');
    grip.className = 'fdcs-wm-resize';
    grip.title = 'تغییر اندازه تایم‌لاین';
    timeline.appendChild(grip);
    let resizeStart = null;
    grip.addEventListener('pointerdown', e => {
      e.preventDefault();
      resizeStart = { y: e.clientY, h: timeline.getBoundingClientRect().height };
      try { grip.setPointerCapture(e.pointerId); } catch (_) {}
    });
    grip.addEventListener('pointermove', e => {
      if (!resizeStart) return;
      state.timeline = clamp((resizeStart.h + resizeStart.y - e.clientY) / Math.max(1, w.innerHeight) * 100, 22, 46);
      apply();
    });
    const finishResize = () => { if (resizeStart) { resizeStart = null; save(); } };
    grip.addEventListener('pointerup', finishResize);
    grip.addEventListener('pointercancel', finishResize);

    PANEL_META.forEach(([selector, title]) => {
      const panel = root.querySelector(selector);
      if (!panel || panel.dataset.wmReady === '1') return;
      panel.dataset.wmReady = '1';
      const head = d.createElement('div');
      head.className = 'fdcs-wm-head';
      head.innerHTML = '<strong>' + title + '</strong><span class="fdcs-wm-actions"><button type="button" data-wm="float" title="شناور/ثابت">↗</button><button type="button" data-wm="hide" title="جمع‌کردن پنل">−</button></span>';
      panel.insertBefore(head, panel.firstChild);
      const actions = head.querySelector('.fdcs-wm-actions');
      actions.addEventListener('pointerdown', e => e.stopPropagation());
      actions.querySelector('[data-wm="float"]').addEventListener('click', () => {
        panel.classList.toggle('is-floating');
        if (panel.classList.contains('is-floating')) {
          const rect = panel.getBoundingClientRect();
          panel.style.left = clamp(rect.left, 8, Math.max(8, w.innerWidth - 300)) + 'px';
          panel.style.top = clamp(rect.top, 8, Math.max(8, w.innerHeight - 160)) + 'px';
          panel.style.right = 'auto';
          panel.style.width = 'min(560px,calc(100vw - 24px))';
          panel.style.height = 'min(70vh,680px)';
        } else {
          ['left','top','right','width','height'].forEach(k => panel.style[k] = '');
        }
      });
      actions.querySelector('[data-wm="hide"]').addEventListener('click', () => panel.classList.toggle('fdcs-wm-collapsed'));
      head.addEventListener('pointerdown', e => {
        if (!panel.classList.contains('is-floating') || e.target.closest('button')) return;
        e.preventDefault();
        const rect = panel.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
        const left0 = rect.left, top0 = rect.top;
        try { head.setPointerCapture(e.pointerId); } catch (_) {}
        const move = ev => {
          panel.style.left = clamp(left0 + ev.clientX - sx, 0, Math.max(0, w.innerWidth - panel.offsetWidth)) + 'px';
          panel.style.top = clamp(top0 + ev.clientY - sy, 0, Math.max(0, w.innerHeight - 60)) + 'px';
          panel.style.right = 'auto';
        };
        const up = () => {
          head.removeEventListener('pointermove', move);
          head.removeEventListener('pointerup', up);
          head.removeEventListener('pointercancel', up);
        };
        head.addEventListener('pointermove', move);
        head.addEventListener('pointerup', up, { once: true });
        head.addEventListener('pointercancel', up, { once: true });
      });
    });

    const presets = {
      design: { left:250, right:270, timeline:32, props:42, tools:34, rig:50 },
      rigging: { left:240, right:320, timeline:29, props:35, tools:25, rig:58 },
      animation: { left:220, right:250, timeline:42, props:35, tools:38, rig:48 },
      scripting: { left:300, right:230, timeline:29, props:32, tools:40, rig:48 }
    };
    const presetSelect = root.querySelector('#fdcs-workspace-preset');
    const manageButton = root.querySelector('#fdcs-workspace-manage');
    const applyPreset = name => {
      if (!presets[name]) return;
      state = { ...presets[name] };
      apply(); save();
      if (presetSelect) presetSelect.value = name;
    };
    if (presetSelect) {
      presetSelect.addEventListener('change', () => applyPreset(presetSelect.value));
      presetSelect.value = 'custom';
    }
    if (manageButton && !manageButton.dataset.wmBound) {
      manageButton.dataset.wmBound = '1';
      manageButton.addEventListener('click', () => {
        let pop = root.querySelector('.fdcs-wm-layout-pop');
        if (pop) { pop.remove(); return; }
        pop = d.createElement('div');
        pop.className = 'fdcs-wm-layout-pop';
        pop.style.cssText = 'position:fixed;z-index:101000;top:58px;right:18px;display:grid;gap:8px;min-width:220px;padding:12px;background:#17263a;border:1px solid #405878;border-radius:10px;box-shadow:0 12px 40px #000b';
        pop.innerHTML = '<strong>مدیریت چیدمان پنجره‌ها</strong><label>چیدمان آماده <select data-wm-preset><option value="design">طراحی</option><option value="rigging">ریگینگ</option><option value="animation">انیمیشن</option><option value="scripting">کدنویسی</option></select></label><div style="display:flex;gap:6px"><button type="button" data-wm-save>ذخیره</button><button type="button" data-wm-reset>بازنشانی</button><button type="button" data-wm-close>بستن</button></div>';
        root.appendChild(pop);
        const select = pop.querySelector('[data-wm-preset]');
        select.addEventListener('change', () => applyPreset(select.value));
        pop.querySelector('[data-wm-save]').addEventListener('click', () => { save(); pop.remove(); });
        pop.querySelector('[data-wm-reset]').addEventListener('click', () => { applyPreset('design'); pop.remove(); });
        pop.querySelector('[data-wm-close]').addEventListener('click', () => pop.remove());
      });
    }
    apply();

    bindAssistant(root);
    return true;
  }

  const observer = new MutationObserver(() => {
    const root = d.getElementById('fdcs-overlay');
    if (!root) return;
    if (root.dataset.fdcsWindowManager !== '2') init(root);
    else bindAssistant(root);
  });
  function start() {
    observer.observe(d.documentElement, { childList: true, subtree: true });
    const root = d.getElementById('fdcs-overlay');
    if (root) init(root);
  }
  w.FDCSWindowManager = { init, start, version: '2.0.0' };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})(window, document);
