'use strict';
// 使用本地canvas-confetti，在机身后方喷出礼花，避免盖住中奖号码。
(function(){
 let canvas,fire,timers=[],finish=null,machine=null;
 function clear(){timers.forEach(clearTimeout);timers=[];fire?.reset();machine?.classList.remove('is-celebrating');if(canvas)canvas.hidden=true;if(finish){const resolve=finish;finish=null;resolve();}}
 function delay(fn,ms){timers.push(setTimeout(fn,ms));}
 function mount(){if(canvas)return;canvas=document.createElement('canvas');canvas.id='celebrationCanvas';canvas.width=1920;canvas.height=1080;canvas.hidden=true;canvas.setAttribute('aria-hidden','true');document.getElementById('stage').prepend(canvas);fire=window.confetti.create(canvas,{resize:false,useWorker:false});}
 function origins(){const stage=document.getElementById('stage').getBoundingClientRect(),box=machine.getBoundingClientRect();return{left:{x:(box.left-stage.left+box.width*.14)/stage.width,y:(box.top-stage.top+box.height*.55)/stage.height},right:{x:(box.left-stage.left+box.width*.86)/stage.width,y:(box.top-stage.top+box.height*.55)/stage.height},size:Math.max(.6,Math.min(1.5,box.width/stage.width*1920/800))};}
 async function play(){
  clear();mount();machine=document.querySelector('.item[data-key="machine"]');if(!machine||!document.body.classList.contains('drawMode'))return;
  return new Promise(resolve=>{finish=resolve;
   // 先留出200毫秒读号时间，再开始强调与礼花；不在前两列停轮时触发。
   delay(()=>{
    if(!document.body.classList.contains('drawMode')){clear();return;}
    const {left,right,size}=origins();canvas.hidden=false;machine.classList.add('is-celebrating');
    document.dispatchEvent(new CustomEvent('celebrationstart',{detail:{left,right}}));
    const options={spread:57,startVelocity:31*size,decay:.91,gravity:.8,ticks:155,scalar:1.7*size,colors:['#d3a24e','#e9c98a','#f4d9a2','#dfa0b0','#fff8e7'],shapes:['square','circle'],disableForReducedMotion:true};
    const burst=(count)=>{fire({...options,particleCount:count,angle:122,origin:left,drift:-.2});fire({...options,particleCount:count,angle:58,origin:right,drift:.2});};
    burst(48);delay(()=>burst(22),190);
    for(const [origin,angle]of [[left,118],[right,62]])fire({...options,particleCount:10,origin,angle,spread:65,shapes:['star'],scalar:2*size,colors:['#c6973f','#efce83'],startVelocity:26*size,ticks:150});
    delay(()=>{document.dispatchEvent(new Event('celebrationend'));clear();},3100);
   },200);
  });
 }
 window.WeddingCelebration={play,clear};
})();
