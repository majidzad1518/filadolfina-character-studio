(function(w){'use strict';
const api=w.FDCharacterStudio=w.FDCharacterStudio||{};
const list=()=>typeof api.list==='function'?api.list():[];
const get=id=>typeof api.get==='function'?api.get(id):null;
const images=new Map();
function drawImageTriangle(ctx,img,src,dst){const [p0,p1,p2]=src,[q0,q1,q2]=dst;const den=p0.x*(p1.y-p2.y)+p1.x*(p2.y-p0.y)+p2.x*(p0.y-p1.y);if(Math.abs(den)<1e-8)return;const a=(q0.x*(p1.y-p2.y)+q1.x*(p2.y-p0.y)+q2.x*(p0.y-p1.y))/den,c=(q0.x*(p2.x-p1.x)+q1.x*(p0.x-p2.x)+q2.x*(p1.x-p0.x))/den,e=(q0.x*(p1.x*p2.y-p2.x*p1.y)+q1.x*(p2.x*p0.y-p0.x*p2.y)+q2.x*(p0.x*p1.y-p1.x*p0.y))/den,b=(q0.y*(p1.y-p2.y)+q1.y*(p2.y-p0.y)+q2.y*(p0.y-p1.y))/den,d=(q0.y*(p2.x-p1.x)+q1.y*(p0.x-p2.x)+q2.y*(p1.x-p0.x))/den,f=(q0.y*(p1.x*p2.y-p2.x*p1.y)+q1.y*(p2.x*p0.y-p0.x*p2.y)+q2.y*(p0.x*p1.y-p1.x*p0.y))/den;ctx.save();ctx.beginPath();ctx.moveTo(q0.x,q0.y);ctx.lineTo(q1.x,q1.y);ctx.lineTo(q2.x,q2.y);ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,e,f);ctx.drawImage(img,0,0);ctx.restore();}
function layerState(c,l){let visible=l.visible!==false,locked=!!l.locked,opacity=Math.max(0,Math.min(1,Number(l.opacity??1))),id=l.parentId,seen=new Set();while(id&&!seen.has(id)){seen.add(id);const p=(c.layers||[]).find(x=>x.id===id);if(!p)break;visible=visible&&p.visible!==false;locked=locked||!!p.locked;opacity*=Math.max(0,Math.min(1,Number(p.opacity??1)));id=p.parentId;}return{visible,locked,opacity};}
function gradientPaint(ctx,spec,b){if(!spec||!Array.isArray(spec.stops)||spec.stops.length<2)return null;const x=Number(b.x)||0,y=Number(b.y)||0,w=Math.max(1,Number(b.w)||1),h=Math.max(1,Number(b.h)||1);let g;if(spec.type==='radial'){g=ctx.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,Math.max(w,h)/2);}else{const a=(Number(spec.angle)||0)*Math.PI/180,dx=Math.cos(a)*w/2,dy=Math.sin(a)*h/2;g=ctx.createLinearGradient(x+w/2-dx,y+h/2-dy,x+w/2+dx,y+h/2+dy);}spec.stops.slice().sort((a,b)=>a.offset-b.offset).forEach(st=>g.addColorStop(Math.max(0,Math.min(1,Number(st.offset)||0)),st.color||'#000'));return g;}
function paint(ctx,solid,gradient,b){return gradientPaint(ctx,gradient,b)||solid||'transparent';}
function draw(ctx,c){
 (c.layers||[]).forEach(l=>{
  const state=layerState(c,l);if(l.kind==='folder'||!state.visible)return;
  const x=Number(l.x)||0,y=Number(l.y)||0,ww=Number(l.w)||0,hh=Number(l.h)||0,cx=x+ww/2,cy=y+hh/2;
  ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,state.opacity));
  if(l.timelineEffect){const e=l.timelineEffect,k=Math.max(0,Math.min(1,Number(e.intensity)||0));const filters={blur:`blur(${k*12}px)`,brightness:`brightness(${1+k})`,contrast:`contrast(${1+k})`,grayscale:`grayscale(${k*100}%)`,sepia:`sepia(${k*100}%)`,saturate:`saturate(${1+k*3})`,invert:`invert(${k*100}%)`};ctx.filter=filters[e.effectType||'blur']||'none';}
  if(!l.mesh){ctx.translate(cx,cy);ctx.rotate((Number(l.rotation)||0)*Math.PI/180);ctx.scale(l.flipX?-1:1,1);ctx.translate(-cx,-cy);}
  const bone=(c.bones||[]).find(z=>z.id===l.boneId);
  if(!l.mesh&&bone&&w.FDCharacterEngine){const bp=w.FDCharacterEngine.world(c,bone),a=(bp.angle||0)*Math.PI/180;ctx.translate(bp.x,bp.y);ctx.rotate(a);ctx.translate(-bp.x,-bp.y);}
  if(l.mesh?.vertices?.length&&w.FDCharacterEngine){
   const verts=w.FDCharacterEngine.deformLayerVertices(c,l),triangles=l.mesh.triangles||[];
   if(l.kind==='image'&&l.data){let im=images.get(l.id);if(!im){im=new Image();im.onload=()=>{if(typeof ctx.__fdCharacterRender==='function')ctx.__fdCharacterRender();};im.onerror=()=>images.delete(l.id);im.src=l.data;images.set(l.id,im);}if(im.complete&&im.naturalWidth){triangles.forEach(t=>{const src=t.map(i=>{const v=l.mesh.vertices[i];if(!v)return null;const u=v.u??((v.x-(Number(l.x)||0))/Math.max(1,Number(l.w)||1)),vv=v.v??((v.y-(Number(l.y)||0))/Math.max(1,Number(l.h)||1));return{x:u*im.width,y:vv*im.height};}),dst=t.map(i=>verts[i]);if(src.every(Boolean)&&dst.every(Boolean))drawImageTriangle(ctx,im,src,dst);});}}
   else{ctx.fillStyle=paint(ctx,l.color,l.fillGradient,{x:l.x,y:l.y,w:l.w,h:l.h});triangles.forEach(t=>{const a=verts[t[0]],b=verts[t[1]],d=verts[t[2]];if(!a||!b||!d)return;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fill();});}
  }else if(l.kind==='image'&&l.data){
   let im=images.get(l.id);if(!im){im=new Image();im.onload=()=>{if(typeof ctx.__fdCharacterRender==='function')ctx.__fdCharacterRender();};im.src=l.data;images.set(l.id,im);}if(im.complete&&im.naturalWidth)ctx.drawImage(im,x,y,ww,hh);
  }else if(l.kind==='vector'&&l.pathData?.segments?.length){
   const d=l.pathData,pts=d.segments;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
   for(let i=0;i<pts.length-1+(d.closed?1:0);i++){const a=pts[i%pts.length],b=pts[(i+1)%pts.length],c1=a.out||a,c2=b.in||b;ctx.bezierCurveTo(c1.x,c1.y,c2.x,c2.y,b.x,b.y);}
   if(d.closed)ctx.closePath();if(d.fill&&d.fill!=='transparent'||d.fillGradient){ctx.fillStyle=paint(ctx,d.fill,d.fillGradient,{x:l.x,y:l.y,w:l.w,h:l.h});ctx.fill();}
   if(Number(d.strokeWidth)>0){ctx.strokeStyle=paint(ctx,d.stroke,d.strokeGradient,{x:l.x,y:l.y,w:l.w,h:l.h})||d.stroke||'#222';ctx.lineWidth=Number(d.strokeWidth)||1;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}
  }else if(l.kind==='draw'&&Array.isArray(l.path)){
   ctx.globalCompositeOperation=l.erase?'destination-out':'source-over';ctx.strokeStyle=l.color||'#222';ctx.lineWidth=l.lineWidth||8;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();l.path.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
  }else if(l.kind==='text'){
   ctx.fillStyle=paint(ctx,l.color,l.fillGradient,{x:l.x,y:l.y,w:l.w||180,h:l.h||50});ctx.strokeStyle=l.stroke||'transparent';ctx.lineWidth=Math.max(0,Number(l.strokeWidth)||0);ctx.font=`${l.fontStyle||'normal'} ${l.fontWeight||'normal'} ${l.fontSize||28}px \"${String(l.fontFamily||'Tahoma').replace(/[\"\\]/g,'')}\"`;ctx.direction=l.direction||'rtl';ctx.textAlign=l.textAlign||((l.direction||'rtl')==='rtl'?'right':'left');ctx.textBaseline='top';const originX=x+(ctx.textAlign==='right'?(Number(l.w)||180):ctx.textAlign==='center'?(Number(l.w)||180)/2:0);const size=Number(l.fontSize)||28,spacing=Number(l.letterSpacing)||0,lines=String(l.text||'').split('\n'),lh=size*(Number(l.lineHeight)||1.25);let textPath=(c.layers||[]).find(q=>q.id===l.textPathId&&q.kind==='vector'&&q.pathData?.segments?.length);if(textPath){const pts=textPath.pathData.segments,samples=[];for(let i=0;i<pts.length-1+(textPath.pathData.closed?1:0);i++){const a=pts[i%pts.length],b=pts[(i+1)%pts.length],c1=a.out||a,c2=b.in||b;for(let j=0;j<24;j++){const t=j/24,u=1-t;samples.push({x:u*u*u*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*b.x,y:u*u*u*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*b.y})}}samples.push({x:pts.at(-1).x,y:pts.at(-1).y});let lengths=[0];for(let i=1;i<samples.length;i++)lengths[i]=lengths[i-1]+Math.hypot(samples[i].x-samples[i-1].x,samples[i].y-samples[i-1].y);let cursor=0;Array.from(lines.join(' ')).forEach(ch=>{const width=ctx.measureText(ch).width+spacing,mid=cursor+width/2;let ix=lengths.findIndex(v=>v>=mid);if(ix<1)ix=1;if(ix>=samples.length)return;const a=samples[ix-1],b=samples[ix],span=lengths[ix]-lengths[ix-1]||1,t=(mid-lengths[ix-1])/span;ctx.save();ctx.translate(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));if(ctx.lineWidth)ctx.strokeText(ch,-width/2,-size/2);ctx.fillText(ch,-width/2,-size/2);ctx.restore();cursor+=width})}else lines.forEach((line,i)=>{const yy=y+i*lh;if(!spacing){if(ctx.lineWidth)ctx.strokeText(line,originX,yy);ctx.fillText(line,originX,yy)}else{const chars=Array.from(line),width=chars.reduce((a,ch)=>a+ctx.measureText(ch).width,0)+Math.max(0,chars.length-1)*spacing;let at=ctx.textAlign==='center'?originX-width/2:ctx.textAlign==='right'?originX-width:originX;chars.forEach(ch=>{if(ctx.lineWidth)ctx.strokeText(ch,at,yy);ctx.fillText(ch,at,yy);at+=ctx.measureText(ch).width+spacing})}if(l.underline){const width=ctx.measureText(line).width;let ux=ctx.textAlign==='center'?originX-width/2:ctx.textAlign==='right'?originX-width:originX;ctx.beginPath();ctx.moveTo(ux,yy+size+2);ctx.lineTo(ux+width,yy+size+2);ctx.strokeStyle=l.color||'#222';ctx.lineWidth=Math.max(1,size/18);ctx.stroke()}});
  }else{
   ctx.fillStyle=paint(ctx,l.fill||l.color||'#aaa',(l.fillGradient||l.gradient),{x,y,w:ww,h:hh});ctx.strokeStyle=paint(ctx,l.stroke||'transparent',l.strokeGradient,{x,y,w:ww,h:hh});ctx.lineWidth=Math.max(0,Number(l.strokeWidth)||0);
   if(l.shape==='rect'){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,ww,hh,Math.max(0,Number(l.radius)||0));else ctx.rect(x,y,ww,hh);ctx.fill();if(ctx.lineWidth)ctx.stroke();}
   else if(l.shape==='line'){ctx.strokeStyle=l.color||'#222';ctx.lineWidth=Math.max(1,Number(l.lineWidth||l.strokeWidth)||4);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ww,y+hh);ctx.stroke();}
   else if(l.shape==='polygon'||l.shape==='star'){
    const count=Math.max(3,Math.min(32,Number(l.sides||l.points)||5)),rx=Math.abs(ww/2),ry=Math.abs(hh/2);ctx.beginPath();
    for(let i=0;i<(l.shape==='star'?count*2:count);i++){const n=l.shape==='star'?count*2:count,a=-Math.PI/2+i*Math.PI*2/n,r=l.shape==='star'&&i%2?Number(l.innerRatio)||.45:1,px=cx+Math.cos(a)*rx*r,py=cy+Math.sin(a)*ry*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fill();if(ctx.lineWidth)ctx.stroke();
   }else{ctx.beginPath();ctx.ellipse(cx,cy,Math.abs(ww/2),Math.abs(hh/2),0,0,Math.PI*2);ctx.fill();if(ctx.lineWidth)ctx.stroke();}
  }
  ctx.restore();
 });
}
const runtime={
 version:'5.2.0-dev.11',
 resolve:id=>get(id),list,draw,gradientPaint,
 createPicker(options={}){const select=document.createElement('select');select.setAttribute('aria-label',options.label||'انتخاب کاراکتر');const empty=document.createElement('option');empty.value='';empty.textContent=options.placeholder||'انتخاب کاراکتر';select.append(empty);list().filter(x=>!options.type||x.type===options.type).forEach(x=>{const o=document.createElement('option');o.value=x.id;o.textContent=x.name;select.append(o)});return select;},
 attach(target,characterId){const character=get(characterId);if(!character||!target)return false;target.characterId=character.id;target.character=character;return true;},
 createPlayer(canvas,characterId,animation){
  const source=get(characterId),ctx=canvas?.getContext?.('2d');if(!source||!ctx)return null;
  const c=JSON.parse(JSON.stringify(source)),base=JSON.parse(JSON.stringify(source));
  const timeline=base.timeline||{fps:24,duration:240,tracks:[]},fps=Math.max(1,Number(timeline.fps)||24);
  const tracks=Array.isArray(timeline.tracks)?timeline.tracks:[];
  const animationTrack=tracks.find(t=>t.type==='animation'&&!t.muted&&t.visible!==false&&t.sourceAnimation);
  const animName=animationTrack?.sourceAnimation||animation;
  const anim=(c.animations||[]).find(a=>a.name===animName)||c.animations?.find(a=>a.name===animation)||c.animations?.[0];
  let frame=0,raf=0,last=0,playing=false,destroyed=false;
  const mediaItems=tracks.filter(t=>t.type==='file'&&!t.muted&&t.visible!==false).flatMap(t=>(t.items||[]).filter(i=>i.type==='file').map(item=>({track:t,item})));
  const media=new Map(),mediaBlocked=new Set();
  mediaItems.forEach(({item})=>{
   const asset=(timeline.assets||[]).find(a=>a.id===item.assetId),src=asset?.data||asset?.url||item.source||item.url;
   if(!src)return;
   const mime=String(item.mime||asset?.mime||''),kind=mime.startsWith('video/')?'video':mime.startsWith('image/')?'image':mime.startsWith('audio/')?'audio':null;
   if(!kind)return;
   const el=kind==='image'?new Image():document.createElement(kind);if(kind!=='image'){el.preload='auto';el.playsInline=true;}else el.addEventListener('load',()=>Promise.resolve().then(()=>{if(!destroyed)render()}));el.src=src;
   if(kind==='audio'){el.controls=false;el.style.display='none';}
   el.addEventListener('error',()=>canvas.dispatchEvent(new CustomEvent('fd:character-media-error',{detail:{clipId:item.id,message:'رسانه بارگذاری نشد'}})));
   media.set(item.id,{el,kind,item});
  });
  const baselineVisibility=Object.fromEntries((base.layers||[]).map(l=>[l.id,l.visible!==false]));
  const mediaTime=(item,f)=>Math.max(0,Number(item.sourceIn)||0)+Math.max(0,f-Number(item.start||0))/fps*Math.max(.1,Math.min(4,Number(item.playbackRate)||1));
  const syncMedia=(f,shouldPlay)=>{
   media.forEach(({el,item,kind})=>{
    const start=Math.max(0,Number(item.start)||0),end=start+Math.max(1,Number(item.duration)||1),active=f>=start&&f<end;
    if(!active){if(kind!=='image'&&!el.paused)el.pause();return;}
    if(kind==='image')return;
    const target=mediaTime(item,f),duration=Number.isFinite(el.duration)?el.duration:Infinity,limit=Number.isFinite(Number(item.sourceOut))?Number(item.sourceOut):duration;
    const time=Math.max(0,Math.min(target,Math.max(0,Math.min(duration,limit)-.015)));
    if(Math.abs((el.currentTime||0)-time)>(shouldPlay?.22:.015)){try{el.currentTime=time}catch(e){}}
    el.playbackRate=Math.max(.1,Math.min(4,Number(item.playbackRate)||1));
    el.volume=Math.max(0,Math.min(1,Number(item.volume??1)));el.muted=!!item.muted;
    if(shouldPlay&&el.paused&&!mediaBlocked.has(item.id)){const p=el.play();if(p?.catch)p.catch(error=>{mediaBlocked.add(item.id);canvas.dispatchEvent(new CustomEvent('fd:character-media-error',{detail:{clipId:item.id,message:String(error?.message||error)}}));});}
    else if(!shouldPlay&&!el.paused)el.pause();
   });
  };
  const render=()=>{
   ctx.__fdCharacterRender=render;ctx.clearRect(0,0,canvas.width,canvas.height);draw(ctx,c);
   media.forEach(({el,kind,item})=>{
    if(!((kind==='image'&&el.complete&&el.naturalWidth)||(kind==='video'&&el.readyState>=2))||frame<Number(item.start||0)||frame>=Number(item.start||0)+Math.max(1,Number(item.duration)||1))return;
    const x=Number(item.x)||0,y=Number(item.y)||0,wid=Number(item.w)||canvas.width,hei=Number(item.h)||canvas.height,iw=kind==='image'?el.naturalWidth:el.videoWidth,ih=kind==='image'?el.naturalHeight:el.videoHeight;
    ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,Number(item.opacity??1)));
    if(item.fit==='contain'||item.fit==='cover'){
     const sx=wid/iw,sy=hei/ih,scale=item.fit==='cover'?Math.max(sx,sy):Math.min(sx,sy),dw=iw*scale,dh=ih*scale;
     ctx.beginPath();ctx.rect(x,y,wid,hei);ctx.clip();ctx.drawImage(el,x+(wid-dw)/2,y+(hei-dh)/2,dw,dh);
    }else ctx.drawImage(el,x,y,wid,hei);
    ctx.restore();
   });
  };
  const apply=f=>{
   if(destroyed)return;
   c.bones=JSON.parse(JSON.stringify(base.bones||[]));c.layers=JSON.parse(JSON.stringify(base.layers||[]));
   c.layers.forEach(l=>{if(l.kind!=='folder'){l.visible=baselineVisibility[l.id]!==false;delete l.timelineEffect;}});
   const pose=w.FDCharacterEngine?.evaluate(c,anim?.name,f);
   if(pose){c.bones.forEach(b=>{if(pose.bones[b.id])Object.assign(b,pose.bones[b.id]);});c.layers.forEach(l=>{if(pose.layers[l.id])Object.assign(l,pose.layers[l.id]);});}
   const actions=[];
   tracks.forEach(tr=>{if(tr.muted||tr.visible===false)return;(tr.items||[]).forEach(it=>{
    if(it.type==='action'&&['show','hide'].includes(it.command)&&Number(it.start)<=f)actions.push(it);
    if(it.type==='effect'&&f>=Number(it.start||0)&&f<=Number(it.start||0)+Math.max(1,Number(it.duration)||1)){const target=c.layers.find(l=>l.id===it.targetId);if(target)target.timelineEffect={effectType:it.effectType||'blur',intensity:Math.max(0,Math.min(1,Number(it.intensity??1)))};}
   });});
   actions.sort((a,b)=>(Number(a.start)||0)-(Number(b.start)||0));
   actions.forEach(it=>{const target=c.layers.find(l=>l.id===it.targetId);if(target)target.visible=it.command==='show';});
   syncMedia(f,playing);
  };
  const dispatchTimelineEvents=(from,to)=>{tracks.forEach(tr=>{if(tr.muted||tr.visible===false)return;(tr.items||[]).forEach(it=>{if(!['event','script'].includes(it.command)||it.type!=='action')return;const at=Number(it.start)||0;if(at>from&&at<=to){const target=c.layers.find(l=>l.id===it.targetId)||null;if(it.command==='event'){canvas.dispatchEvent(new CustomEvent('fd:character-timeline-event',{detail:{name:it.name,frame:at,targetId:it.targetId||null,characterId:c.id}}));}else{try{const emit=(name,detail={})=>canvas.dispatchEvent(new CustomEvent(String(name),{detail}));const run=new Function('studio','project','frame','layer','emit','"use strict";\\n'+String(it.script||''));run(api,c,at,target,emit);}catch(error){canvas.dispatchEvent(new CustomEvent('fd:character-timeline-error',{detail:{message:String(error?.message||error),clipId:it.id}}));}}}});});};
  const tick=t=>{
   if(!playing||destroyed)return;if(!last)last=t;const dt=(t-last)/1000;last=t;const previous=frame;
   frame+=dt*fps;
   const max=Math.max(anim?.frames?.length?Math.max(...anim.frames.map(x=>Number(x.frame)||0)):0,Math.max(1,Number(timeline.duration)||240));
   if(frame>max){if(anim?.loop!==false&&timeline.loop!==false){frame=frame%Math.max(1,max);dispatchTimelineEvents(previous,max);dispatchTimelineEvents(-1,frame);}else{frame=max;playing=false;dispatchTimelineEvents(previous,frame);}}
   else dispatchTimelineEvents(previous,frame);
   apply(frame);render();if(playing)raf=requestAnimationFrame(tick);
  };
  apply(0);render();
  return{
   render,
   play(){if(!playing&&!destroyed){mediaBlocked.clear();playing=true;last=0;syncMedia(frame,true);raf=requestAnimationFrame(tick);}},
   pause(){playing=false;if(raf)cancelAnimationFrame(raf);raf=0;syncMedia(frame,false);},
   seek(f){frame=Math.max(0,Math.min(Number(timeline.duration)||240,Number(f)||0));apply(frame);render();},
   getFrame(){return frame;},
   getMediaState(){return [...media].map(([id,m])=>({id,kind:m.kind,currentTime:m.el.currentTime||0,paused:m.el.paused,readyState:m.el.readyState}));},
   destroy(){playing=false;destroyed=true;if(raf)cancelAnimationFrame(raf);raf=0;mediaBlocked.clear();media.forEach(({el})=>{el.pause?.();el.removeAttribute?.('src');el.load?.();});media.clear();}
  };
 }
};
w.FDCharacterRuntime=runtime;
})(window);
