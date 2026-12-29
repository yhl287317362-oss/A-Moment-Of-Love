'use strict';
(function(){
 const NS='http://www.w3.org/2000/svg',HTML='http://www.w3.org/1999/xhtml';
 let svg,engine,hit,request=()=>{},canDraw=false;
 const paths=[
  'M 344 445 L 495 445 Q 470 618 495 795 L 330 795 Q 274 622 344 445 Z',
  'M 526 445 L 704 445 Q 728 619 704 795 L 526 795 Q 504 620 526 445 Z',
  'M 739 445 L 889 445 Q 956 621 899 795 L 739 795 Q 763 620 739 445 Z'
 ];
 function make(tag,attrs={}){const n=document.createElementNS(NS,tag);for(const [key,v]of Object.entries(attrs))n.setAttribute(key,v);return n;}
 function mount(node){if(svg)return;svg=make('svg',{class:'machine-reels',viewBox:'0 0 1233 1276','aria-label':'中奖号码滚轮'});const defs=make('defs');paths.forEach((d,i)=>{const clip=make('clipPath',{id:'reel-face-'+i});clip.append(make('path',{d}));defs.append(clip);});const glow=make('radialGradient',{id:'reel-celebration-gold'});for(const [offset,color,opacity]of [['0%','#fff2bc','.7'],['55%','#ffe5a2','.5'],['100%','#dfaa40','0']])glow.append(make('stop',{offset,'stop-color':color,'stop-opacity':opacity}));defs.append(glow);svg.append(defs);const cols=[];
  paths.forEach((path,i)=>{
   const group=make('g',{'clip-path':`url(#reel-face-${i})`});group.append(make('image',{href:globalThis.__RAFFLE_SHARE_ASSETS["assets/machine-blank-reels-v1.png"],width:1233,height:1276,preserveAspectRatio:'none'}));group.append(make('ellipse',{cx:[394,617,842][i],cy:620,rx:125,ry:210,fill:'url(#reel-celebration-gold)',class:'reel-celebration-glow'}));
   // 弧面两侧的视觉中心向外偏移，分别校准，不能简单等距排列。
   const foreign=make('foreignObject',{x:[299,522,747][i],y:445,width:190,height:350}),window=document.createElementNS(HTML,'div');window.className='reel-window reel-window-'+i;const col=document.createElementNS(HTML,'div');col.className='reel-col';col.dataset.column=i;window.append(col);foreign.append(window);group.append(foreign);svg.append(group);cols.push(col);
  });
  hit=make('ellipse',{cx:616,cy:910,rx:232,ry:121,fill:'transparent',class:'draw-hit',role:'button',tabindex:0,'aria-label':'开始抽奖','aria-disabled':'true'});hit.append(make('title'));hit.firstChild.textContent='点击开始抽奖：百位、十位、个位依次停下';svg.append(hit);node.append(svg);engine=new WeddingReelEngine(cols);
  hit.addEventListener('click',event=>{if(!document.body.classList.contains('drawMode'))return;event.stopPropagation();if(canDraw&&!engine.busy)request();});hit.addEventListener('pointerdown',event=>{if(document.body.classList.contains('drawMode')){event.stopPropagation();}});
  hit.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)&&document.body.classList.contains('drawMode')){event.preventDefault();event.stopPropagation();if(canDraw&&!engine.busy)request();}});
  window.dispatchEvent(new Event('reelsready'));
 }
 window.MachineReels={mount,onDraw(fn){request=fn;},setEnabled(value){canDraw=value;if(hit)hit.setAttribute('aria-disabled',String(!value));},setValue(value){if(engine)engine.setValue(value);},async spin(value,onStop,domains){if(!engine)throw Error('滚轮素材仍在加载');return engine.spin(value,{onStop,domains});},pause(){engine?.pause();},resume(){engine?.resume();},get ready(){return !!engine;}};
})();
