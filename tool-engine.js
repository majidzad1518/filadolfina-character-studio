/* Filadolfina Character Studio · Interactive Tool Engine v1.1.0 */
(function (w) {
  'use strict';
  const tools = new Map(), listeners = new Set(), settings = new Map();
  let activeId = 'select', sequence = 0, transaction = null;
  const clone = v => JSON.parse(JSON.stringify(v == null ? null : v));
  const validId = id => typeof id === 'string' && /^[a-z][a-z0-9._-]{1,63}$/.test(id);
  function normalize(id, spec) {
    if (!validId(id)) throw new TypeError('شناسه ابزار معتبر نیست');
    if (!spec || typeof spec !== 'object') throw new TypeError('تعریف ابزار باید یک شیء باشد');
    return Object.freeze({ id, label:String(spec.label||id), category:String(spec.category||'ابزارهای سفارشی'), icon:String(spec.icon||'◈'), description:String(spec.description||''), shortcut:spec.shortcut?String(spec.shortcut).toLowerCase():null, settings:spec.settings&&typeof spec.settings==='object'?clone(spec.settings):{}, capabilities:Array.isArray(spec.capabilities)?spec.capabilities.map(String):[], source:spec.source||'plugin', handlers:spec.handlers&&typeof spec.handlers==='object'?spec.handlers:null });
  }
  function emit(type, detail={}) { const event=Object.freeze({type,sequence:++sequence,activeId,...detail}); listeners.forEach(fn=>{try{fn(event)}catch(err){console.error('[FD Tool Engine]',err)}}); w.dispatchEvent(new CustomEvent('fd:tool-engine',{detail:event})); }
  function register(id,spec,options={}) { const item=normalize(id,spec); if(tools.has(id)&&!options.replace)return false; if(item.shortcut){const conflict=[...tools.values()].find(x=>x.id!==id&&x.shortcut===item.shortcut);if(conflict)throw new Error('میانبر از قبل به ابزار «'+conflict.label+'» اختصاص یافته است');} tools.set(id,item); if(!settings.has(id))settings.set(id,clone(item.settings)); emit('register',{toolId:id}); return true; }
  function unregister(id) { if(id===activeId)deactivate(); const ok=tools.delete(id);settings.delete(id);if(ok)emit('unregister',{toolId:id});return ok; }
  function get(id) { return tools.get(id)||null; }
  function list(category) { return [...tools.values()].filter(x=>!category||x.category===category).map(x=>({...x,handlers:undefined,settings:clone(settings.get(x.id)||x.settings)})); }
  function activate(id,context={}) { if(!tools.has(id))return false;if(activeId!==id)dispatch(activeId,'deactivate',context,null);activeId=id;emit('activate',{toolId:id,context});dispatch(id,'activate',context,null);return true; }
  function deactivate(context={}) { if(activeId)dispatch(activeId,'deactivate',context,null);const previous=activeId;activeId=null;emit('deactivate',{toolId:previous,context});return true; }
  function dispatch(id,phase,context={},event=null) { const item=tools.get(id),fn=item&&item.handlers&&item.handlers[phase];if(typeof fn!=='function')return false;try{return fn(Object.freeze({...context,tool:item,settings:clone(settings.get(id)||item.settings),engine:api}),event)!==false;}catch(err){emit('error',{toolId:id,phase,message:String(err&&err.message||err)});console.error('[FD Tool Engine]',err);return false;} }
  function setSettings(id,patch) { if(!tools.has(id)||!patch||typeof patch!=='object')return false;const next={...(settings.get(id)||{}),...clone(patch)};settings.set(id,next);emit('settings',{toolId:id,settings:clone(next)});return clone(next); }
  function getSettings(id) { return tools.has(id)?clone(settings.get(id)||{}):null; }
  function begin(label='عملیات ابزار',meta={}) { if(transaction)return false;transaction={id:++sequence,label,meta:clone(meta),startedAt:Date.now()};emit('transaction-start',{transaction:clone(transaction)});return transaction.id; }
  function commit(result={}) { if(!transaction)return false;const done=transaction;transaction=null;emit('transaction-commit',{transaction:clone(done),result:clone(result)});return true; }
  function rollback(reason='لغو شد') { if(!transaction)return false;const done=transaction;transaction=null;emit('transaction-rollback',{transaction:clone(done),reason});return true; }
  function subscribe(fn) { if(typeof fn!=='function')return()=>{};listeners.add(fn);return()=>listeners.delete(fn); }
  const api=Object.freeze({version:'1.1.0',register,unregister,get,list,activate,deactivate,dispatch,setSettings,getSettings,begin,commit,rollback,subscribe,get active(){return activeId;},get transaction(){return transaction?clone(transaction):null;}});
  w.FDCharacterToolEngine=api;
  [['select','انتخاب','انتخاب و ویرایش','v'],['lasso','انتخاب آزاد','انتخاب و ویرایش','q'],['node','ویرایش نقاط','مسیر، قلم و نقاط','a'],['vertex','ویرایش رأس مش','ریگینگ و مش','shift+v'],['hand','جابجایی بوم','نمایش و پیمایش','h'],['rect','مستطیل','ترسیم اشیا','r'],['ellipse','بیضی','ترسیم اشیا','o'],['line','خط','ترسیم اشیا','l'],['polygon','چندضلعی','ترسیم اشیا','g'],['star','ستاره','ترسیم اشیا','y'],['pen','قلم آزاد','مسیر، قلم و نقاط','p'],['vector-pen','قلم برداری','مسیر، قلم و نقاط','shift+p'],['erase','پاک‌کن','مسیر، قلم و نقاط','e'],['text','متن','نوشتاری و رنگ','t'],['eyedropper','قطره‌چکان','نوشتاری و رنگ','i'],['bucket','سطل رنگ','نوشتاری و رنگ','b'],['gradient','گرادیان','نوشتاری و رنگ','m']].forEach(([id,label,category,shortcut])=>register(id,{label,category,shortcut,source:'core',description:'ابزار داخلی استودیوی کاراکتر',capabilities:['pointer','preview','undo','project']}));
})(window);
