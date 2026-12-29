'use strict';
// 改编自 flixrp/HTML-slot-machine-example，原源码与MIT许可见 vendor 目录。
// 保留长条、首尾三格复用、逐列延长时长和原版CSS减速动画。
(function(){
 const BASE_SPINNING_DURATION=2.9,COLUMN_SPINNING_DURATION=.65;
 function triplet(digit,chars='0123456789'){const n=Array.from(chars).indexOf(String(digit)),values=Array.from(chars),index=Math.max(0,n);return [values[(index+values.length-1)%values.length],values[index],values[(index+1)%values.length]];}
 class WeddingReelEngine{
  constructor(elements){this.cols=elements;this.value='001';this.busy=false;this.animations=[];this.setValue(this.value);}
  items(col,values){col.replaceChildren(...values.map(value=>{const cell=document.createElement('div');cell.className='reel-icon';const glyph=document.createElement('span');glyph.className='reel-glyph';glyph.textContent=value;cell.append(glyph);cell.dataset.digit=value;return cell;}));col.style.setProperty('--rows',values.length);}
  setValue(value){if(this.busy)return;this.value=value;this.cols.forEach((col,i)=>{this.items(col,triplet(value[i]));col.style.removeProperty('animation');col.dataset.stopped='true';});}
  spin(value,{onStop=()=>{},domains=['0123456789','0123456789','0123456789']}={}){
   if(this.busy)return Promise.reject(Error('正在抽奖，请等待本次结果'));if(!/^\d{3}$/.test(value))return Promise.reject(Error('当前机身需要三位数字'));
   this.busy=true;const old=this.value;
   return Promise.all(this.cols.map((col,i)=>new Promise(resolve=>{
    const chars=domains[i],amountOfItems=40+i*3,values=Array.from({length:amountOfItems},()=>chars[Math.floor(Math.random()*chars.length)]);
    // 初始从条带底部显示旧结果，顶部三格预置完整中奖号码的对应数位。
    values.splice(0,3,...triplet(value[i],chars));values.push(...triplet(old[i],chars));this.items(col,values);col.dataset.stopped='false';
    col.style.animation='none';void col.offsetHeight;
    const duration=BASE_SPINNING_DURATION+i*COLUMN_SPINNING_DURATION;
    const done=()=>{col.removeEventListener('animationend',finish);col.style.animation='none';this.items(col,triplet(value[i],chars));col.style.removeProperty('animation');col.dataset.stopped='true';onStop(i,value[i]);resolve();};
    const finish=event=>{if(event.target===col&&event.animationName==='wedding-reel-scroll')done();};
    col.addEventListener('animationend',finish);col.style.animation=`wedding-reel-scroll ${duration}s cubic-bezier(.65,.97,.72,1) 1 both`;this.animations.push(col);
   }))).then(()=>{this.value=value;this.busy=false;this.animations=[];});
  }
  pause(){this.cols.forEach(col=>col.style.animationPlayState='paused');}
  resume(){this.cols.forEach(col=>col.style.animationPlayState='running');}
 }
 window.WeddingReelEngine=WeddingReelEngine;
})();
