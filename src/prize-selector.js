'use strict';
// 奖项坐标使用原素材的1233×1276坐标系，命中区域随机身一起缩放。
(function(){
 const NS='http://www.w3.org/2000/svg',WIDTH=1233,HEIGHT=1276,STEP=420;
 const panel='M 440 164 Q 615 52 791 164 L 716 262 Q 615 209 518 262 Z';
 const pointer='M 615 220 C 603 218 596 249 586 272 L 556 334 L 675 334 L 646 271 C 635 242 629 220 615 220 Z';
 let svg,faces,hit,prizes=[],selectedId='',offset=0,drag=null,animation=0,callbacks=new Set();
 function make(tag,attrs={}){const n=document.createElementNS(NS,tag);for(const [key,value]of Object.entries(attrs))n.setAttribute(key,value);return n;}
 function index(){return Math.max(0,prizes.findIndex(p=>p.id===selectedId));}
 function enabled(){return document.body.classList.contains('preview')&&!document.body.classList.contains('is-drawing')&&!document.getElementById('historyDialog').open;}
 function splitLabel(name){const chars=Array.from(name);return chars.length>8?[chars.slice(0,Math.ceil(chars.length/2)).join(''),chars.slice(Math.ceil(chars.length/2)).join('')]:[name];}
 function paint(){
  if(!faces)return;faces.replaceChildren();const current=index();
  for(let relative=-1;relative<=1;relative++){
   const prize=prizes[current+relative];if(!prize)continue;const face=make('g',{transform:`translate(${relative*STEP+offset} 0)`,'data-prize-id':prize.id});
   const lines=splitLabel(prize.name);for(let line=0;line<lines.length;line++){
    const max=lines.length===1?310:line===0?245:315;
    const size=Math.min(lines.length===1?74:43,max/Math.max(1,Array.from(lines[line]).length));
    const t=make('text',{x:615,y:lines.length===1?200:line===0?155:204,'text-anchor':'middle','font-size':size,'font-weight':900,'font-family':'Microsoft YaHei, PingFang SC, sans-serif',fill:'url(#prize-gold)','paint-order':'stroke fill',stroke:'#a96b36','stroke-width':1.3,filter:'url(#prize-shadow)'});t.textContent=lines[line];face.append(t);
   }faces.append(face);
  }
  if(hit){hit.setAttribute('aria-valuemin','1');hit.setAttribute('aria-valuemax',String(Math.max(1,prizes.length)));hit.setAttribute('aria-valuenow',String(current+1));hit.setAttribute('aria-valuetext',prizes[current]?.name||'暂无奖项');hit.style.cursor=prizes.length>1?'grab':'default';}
 }
 function stop(){if(animation)cancelAnimationFrame(animation);animation=0;}
 function reset(){stop();drag=null;offset=0;paint();}
 function settle(target){
  stop();const old=index(),next=Math.max(0,Math.min(prizes.length-1,target)),start=offset,end=-(next-old)*STEP,started=performance.now();
  function frame(now){const t=Math.min(1,(now-started)/260),ease=1-Math.pow(1-t,3);offset=start+(end-start)*ease;paint();if(t<1){animation=requestAnimationFrame(frame);return;}animation=0;offset=0;selectedId=prizes[next]?.id||'';paint();if(next!==old){callbacks.forEach(fn=>fn(selectedId));svg.dispatchEvent(new CustomEvent('prizechange',{bubbles:true,detail:{id:selectedId}}));}}
  animation=requestAnimationFrame(frame);
 }
 function release(event,cancelled=false){
  if(!drag||event.pointerId!==drag.id)return;const currentDrag=drag;drag=null;hit.style.cursor='grab';
  const dx=currentDrag.dx,physical=Math.abs(event.clientX-currentDrag.x),current=index();
  if(cancelled){settle(current);return;}
  if(Math.abs(dx)>=45&&physical>=8){settle(current+(dx<0?1:-1));return;}
  // 轻微移动不视为滑动；窗口两端也支持点击切换，中央点击只聚焦。
  if(physical<5&&Math.abs(event.clientY-currentDrag.y)<5){const x=(event.clientX-svg.getBoundingClientRect().left)*WIDTH/svg.getBoundingClientRect().width;if(x<505)settle(current-1);else if(x>725)settle(current+1);else settle(current);}else settle(current);
 }
 function mount(node){
  if(svg)return;svg=make('svg',{viewBox:`0 0 ${WIDTH} ${HEIGHT}`,class:'prize-selector','aria-label':'奖项选择窗口'});
  const defs=make('defs'),clip=make('clipPath',{id:'prize-window'});clip.append(make('path',{d:panel}));defs.append(clip);const pointerClip=make('clipPath',{id:'prize-pointer'});pointerClip.append(make('path',{d:pointer}));defs.append(pointerClip);
  const gradient=make('linearGradient',{id:'prize-gold',x1:'0',y1:'0',x2:'0',y2:'1'});for(const [at,color]of [['0%','#fffbe5'],['48%','#ffe4ab'],['100%','#eeb66c']])gradient.append(make('stop',{offset:at,'stop-color':color}));defs.append(gradient);
  const shadow=make('filter',{id:'prize-shadow',x:'-20%',y:'-40%',width:'150%',height:'200%'});shadow.append(make('feDropShadow',{dx:1,dy:4,stdDeviation:1,'flood-color':'#9d573b','flood-opacity':'.9'}));defs.append(shadow);svg.append(defs);
  // 仅窗口使用生成修复图，机身其他区域继续使用原图；最后覆盖原指针前景。
  svg.append(make('image',{href:globalThis.__RAFFLE_SHARE_ASSETS["assets/machine-blank-prize-v1.png"],width:WIDTH,height:HEIGHT,'clip-path':'url(#prize-window)',preserveAspectRatio:'none'}));
  faces=make('g',{'clip-path':'url(#prize-window)'});svg.append(faces);svg.append(make('image',{href:globalThis.__RAFFLE_SHARE_ASSETS["assets/machine.png"],width:WIDTH,height:HEIGHT,'clip-path':'url(#prize-pointer)',preserveAspectRatio:'none'}));
  hit=make('path',{d:panel,fill:'transparent',class:'prize-hit',tabindex:0,role:'slider','aria-label':'当前奖项，左右拖动或按方向键切换','aria-orientation':'horizontal'});const title=make('title');title.textContent='左右拖动切换奖项，也可点击窗口两端或使用左右方向键';hit.append(title);svg.append(hit);node.append(svg);
  hit.addEventListener('pointerdown',event=>{
   if(!enabled()||event.button!==0||animation||drag)return;event.preventDefault();event.stopPropagation();hit.focus({preventScroll:true});drag={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0};hit.setPointerCapture(event.pointerId);
  });
  hit.addEventListener('pointermove',event=>{
   if(!drag||event.pointerId!==drag.id)return;event.stopPropagation();let dx=(event.clientX-drag.x)*WIDTH/svg.getBoundingClientRect().width;drag.dx=dx;const current=index();if((current===0&&dx>0)||(current===prizes.length-1&&dx<0))dx*=.2;offset=Math.max(-STEP*.88,Math.min(STEP*.88,dx));paint();
  });
  hit.addEventListener('pointerup',event=>release(event));hit.addEventListener('pointercancel',event=>release(event,true));hit.addEventListener('lostpointercapture',event=>{if(drag?.id===event.pointerId){drag=null;settle(index());}});
  hit.addEventListener('keydown',event=>{if(!enabled())return;if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();event.stopPropagation();if(animation)return;settle(event.key==='Home'?0:event.key==='End'?prizes.length-1:index()+(event.key==='ArrowRight'?1:-1));}});
  hit.addEventListener('wheel',event=>{if(enabled())event.preventDefault();},{passive:false});paint();
 }
 window.PrizeSelector={mount,set(prizeList,id){reset();prizes=prizeList.map(p=>({id:p.id,name:p.name}));selectedId=prizes.some(p=>p.id===id)?id:prizes[0]?.id||'';paint();},select(id){const next=prizes.findIndex(p=>p.id===id);if(next<0)return;reset();selectedId=id;paint();},reset,onChange(fn){callbacks.add(fn);return()=>callbacks.delete(fn);},get selectedId(){return selectedId;}};
})();
