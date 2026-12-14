/* Filadolfina Character Studio — centralized workspace window manager */
(function (w, d) {
  'use strict';
  if (w.FDCSWindowManager) return;
  const STYLE_ID = 'fdcs-window-manager-v1';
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
#fdcs-overlay .fdcs-left{grid-area:left!important;display:grid!important;grid-template-rows:minmax(0,42%) 8px minmax(0,1fr)!important;min-width:0!important;min-height:0!important;width:auto!important;height:100%!important;max-width:none!important;overflow:hidden!important;resize:none!important}
#fdcs-overlay .fdcs-right{grid-area:right!important;display:grid!important;grid-template-rows:minmax(0,34%) 8px minmax(0,50%) 8px minmax(0,1fr)!important;min-width:0!important;min-height:0!important;width:auto!important;height:100%!important;max-width:none!important;overflow:hidden!important;resize:none!important}
#fdcs-overlay .fdcs-stage{grid-area:stage!important;min-width:0!important;min-height:0!important;width:100%!important;height:100%!important;overflow:auto!important;resize:none!important}
#fdcs-overlay .fdcs-left>.fdcs-panel,#fdcs-overlay .fdcs-right>.fdcs-panel{min-width:0!important;min-height:0!important;width:100%!important;height:100%!important;max-height:none!important;overflow:auto!important}
#fdcs-overlay .fdcs-splitter{z-index:20!important;touch-action:none!important;user-select:none!important}
#fdcs-overlay .fdcs-splitter.horizontal{width:8px!important;grid-row:1!important;cursor:col-resize!important}
#fdcs-overlay .fdcs-splitter.inner{width:auto!important;height:8px!important;min-height:8px!important;cursor:row-resize!important}
#fdcs-overlay .fdcs-left>.fdcs-splitter.inner{grid-row:2!important}
#fdcs-overlay .fdcs-timeline{position:relative!important;flex:0 0 auto!important;height:var(--wm-timeline)!important;min-height:220px!important;max-height:46vh!important;overflow:hidden!important;resize:vertical!important}
#fdcs-overlay .fdcs-panel.is-floating,#fdcs-overlay .fdcs-timeline.is-floating{position:fixed!important;z-index:100800!important;width:min(560px,calc(100vw - 24px))!important;height:min(70vh,680px)!important;max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - 16px)!important;box-shadow:0 20px 70px #000b!important}
#fdcs-overlay .fdcs-wm-head{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:-10px;z-index:4;margin:-10px -10px 8px;padding:7px 10px;background:#17263a;border-bottom:1px solid #30445f;cursor:grab;touch-action:none}
#fdcs-overlay .fdcs-wm-head:active{cursor:grabbing}
#fdcs-overlay .fdcs-wm-actions{display:flex;gap:4px;flex:none}
#fdcs-overlay .fdcs-wm-actions button{padding:2px 7px;font-size:11px}
#fdcs-overlay .fdcs-wm-resize{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 45%,#7192b7 46%,#7192b7 55%,transparent 56%)}
#fdcs-overlay .fdcs-wm-collapsed{height:40px!important;min-height:40px!important;max-height:40px!important;overflow:hidden!important}
@media(max-width:900px){#fdcs-overlay{height:auto!important;min-height:100dvh!important;overflow-y:auto!important}#fdcs-overlay .fdcs-main{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;grid-template-rows:minmax(360px,55vh) auto!important;grid-template-areas:'stage stage' 'left right'!important;gap:8px!important;overflow:visible!important;flex:none!important}#fdcs-overlay .fdcs-stage{min-height:360px!important;height:55vh!important}#fdcs-overlay .fdcs-left,#fdcs-overlay .fdcs-right{height:440px!important;min-height:320px!important}#fdcs-overlay .fdcs-splitter{display:none!important}#fdcs-overlay .fdcs-timeline{height:320px!important;max-height:none!important}}
@media(max-width:620px){#fdcs-overlay .fdcs-main{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(320px,50vh) auto auto!important;grid-template-areas:'stage' 'left' 'right'!important}#fdcs-overlay .fdcs-stage{height:50vh!important;min-height:320px!important}#fdcs-overlay .fdcs-left,#fdcs-overlay .fdcs-right{height:420px!important}}
`;
  function installStyle() {
    if (d.getElementById(STYLE_ID)) return;
    const s = d.createElement('style'); s.id = STYLE_ID; s.textContent = css; d.head.appendChild(s);
  }
  function init(root) {
    if (!root || root.dataset.fdcsWindowManager === '1') return;
    const main = root.querySelector('.fdcs-main');
    if (!main) return;
    root.dataset.fdcsWindowManager = '1'; installStyle();
    root.querySelectorAll('.fdcs-splitter').forEach(el => el.remove());
    const left = root.querySelector('.fdcs-left'), right = root.querySelector('.fdcs-right');
    const stage = root.querySelector('.fdcs-stage'), timeline = root.querySelector('.fdcs-timeline');
    if (!left || !right || !stage || !timeline) return;
    const leftCode = left.querySelector('.fdcs-code-panel');
    const rig = right.querySelector('.fdcs-rig-card'), layers = right.querySelector('.fdcs-layers-card');
    let state = {}; try { state=JSON.parse(localStorage.getItem('fdcs-window-manager-v1')||'{}'); } catch (_) {}
    function save(){try{localStorage.setItem('fdcs-window-manager-v1',JSON.stringify(state));}catch(_){}}
    function apply(){
      root.style.setProperty('--wm-left',clamp(+state.left||250,180,360)+'px');
      root.style.setProperty('--wm-right',clamp(+state.right||270,180,360)+'px');
      root.style.setProperty('--wm-timeline',clamp(+state.timeline||32,22,46)+'vh');
      if(leftCode)left.style.gridTemplateRows=`minmax(0,${clamp(+state.props||42,25,75)}%) 8px minmax(0,1fr)`;
      if(rig&&layers)right.style.gridTemplateRows=`minmax(0,${clamp(+state.tools||34,20,65)}%) 8px minmax(0,${clamp(+state.rig||50,20,70)}%) 8px minmax(0,1fr)`;
    }
    function separator(parent, area, label, before, onDelta) {
      const el=d.createElement('div');el.className='fdcs-splitter '+area;el.tabIndex=0;el.setAttribute('role','separator');el.setAttribute('aria-label',label);
      if(parent===main)el.style.gridArea=label.includes('راست')?'split-right':'split-left';
      parent.insertBefore(el,before);
      let start=null;
      const down=e=>{if(e.button!==0)return;e.preventDefault();start={x:e.clientX,y:e.clientY};el.setPointerCapture?.(e.pointerId);};
      const move=e=>{if(!start)return;onDelta(e.clientX-start.x,e.clientY-start.y);start={x:e.clientX,y:e.clientY};};
      const up=()=>{start=null;save();};
      el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
      el.addEventListener('keydown',e=>{const n=e.shiftKey?24:8;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();onDelta(e.key==='ArrowRight'?n:e.key==='ArrowLeft'?-n:0,e.key==='ArrowDown'?n:e.key==='ArrowUp'?-n:0);save();}});
    }
    separator(main,'horizontal','تغییر عرض ستون چپ',stage,dx=>{state.left=clamp((+state.left||250)+dx,180,360);apply();});
    separator(main,'horizontal','تغییر عرض ستون راست',right,dx=>{state.right=clamp((+state.right||270)-dx,180,360);apply();});
    if(leftCode)separator(left,'inner','تغییر ارتفاع تنظیمات',leftCode,(dx,dy)=>{state.props=clamp((+state.props||42)+dy/Math.max(260,left.clientHeight)*100,25,75);apply();});
    if(rig)separator(right,'inner','تغییر ارتفاع ابزارها',rig,(dx,dy)=>{state.tools=clamp((+state.tools||34)+dy/Math.max(260,right.clientHeight)*100,20,65);apply();});
    if(layers)separator(right,'inner','تغییر ارتفاع ریگینگ',layers,(dx,dy)=>{state.rig=clamp((+state.rig||50)+dy/Math.max(260,right.clientHeight)*100,20,70);apply();});
    const grip=d.createElement('div');grip.className='fdcs-wm-resize';grip.title='تغییر اندازه تایم‌لاین';timeline.appendChild(grip);
    let y0=0,h0=0;grip.addEventListener('pointerdown',e=>{e.preventDefault();y0=e.clientY;h0=timeline.getBoundingClientRect().height;grip.setPointerCapture?.(e.pointerId);});
    grip.addEventListener('pointermove',e=>{if(!grip.hasPointerCapture?.(e.pointerId))return;state.timeline=clamp((h0+y0-e.clientY)/innerHeight*100,22,46);apply();});
    grip.addEventListener('pointerup',save);grip.addEventListener('pointercancel',save);
    PANEL_META.forEach(([selector,title])=>{
      const panel=root.querySelector(selector);if(!panel||panel.dataset.wmReady==='1')return;
      panel.dataset.wmReady='1';const head=d.createElement('div');head.className='fdcs-wm-head';
      head.innerHTML=`<strong>${title}</strong><span class="fdcs-wm-actions"><button type="button" data-wm="float" title="شناور/ثابت">↗</button><button type="button" data-wm="hide" title="جمع‌کردن پنل">−</button></span>`;
      panel.insertBefore(head,panel.firstChild);const actions=head.querySelector('.fdcs-wm-actions');actions.addEventListener('pointerdown',e=>e.stopPropagation());
      actions.querySelector('[data-wm="float"]').onclick=()=>{
        panel.classList.toggle('is-floating');
        if(panel.classList.contains('is-floating')){panel.style.left='';panel.style.top='';panel.style.right='8vw';panel.style.width='min(560px,calc(100vw - 24px))';panel.style.height='min(70vh,680px)';}
        else{panel.style.left='';panel.style.top='';panel.style.right='';panel.style.width='';panel.style.height='';}
      };
      actions.querySelector('[data-wm="hide"]').onclick=()=>panel.classList.toggle('fdcs-wm-collapsed');
      head.addEventListener('pointerdown',e=>{
        if(!panel.classList.contains('is-floating')||e.target.closest('button'))return;
        e.preventDefault();const r=panel.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,l=r.left,t=r.top;head.setPointerCapture?.(e.pointerId);
        const mv=ev=>{panel.style.left=clamp(l+ev.clientX-sx,0,innerWidth-panel.offsetWidth)+'px';panel.style.top=clamp(t+ev.clientY-sy,0,innerHeight-60)+'px';panel.style.right='auto';};
        const up=()=>{head.removeEventListener('pointermove',mv);head.removeEventListener('pointerup',up);};
        head.addEventListener('pointermove',mv);head.addEventListener('pointerup',up,{once:true});
      });
    });
    apply();
    const assistant=root.querySelector('#fdcs-ai-window,.fdcs-ai-window,.fdcs-assistant-window,[data-fdcs-window="assistant"]');
    const top=root.querySelector('.fdcs-top');
    if(assistant&&top&&!top.querySelector('[data-wm-assistant]')){
      const b=d.createElement('button');b.type='button';b.dataset.wmAssistant='1';b.textContent='✦ دستیار';
      b.onclick=()=>{assistant.classList.toggle('is-floating');assistant.hidden=false;};top.appendChild(b);
    }
  }
  const observer=new MutationObserver(()=>{const root=d.getElementById('fdcs-overlay');if(root)init(root);});
  function start(){observer.observe(d.documentElement,{childList:true,subtree:true});const root=d.getElementById('fdcs-overlay');if(root)init(root);}
  w.FDCSWindowManager={init,start,version:'1.0.0'};
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
