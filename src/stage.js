'use strict';
// 所有布局使用固定画布坐标，窗口变化只影响预览比例。
const KEY='moment-of-love-v1-layout-v1';
const specs={machine:{name:'抽奖机',src:globalThis.__RAFFLE_SHARE_ASSETS["assets/machine.png"]},dog:{name:'小狗',src:'assets/dog.png'},cat:{name:'小猫',src:'assets/cat.png'}};
const defaults={version:1,canvas:{width:1920,height:1080,background:'#f5eae4'},items:{machine:{x:560,y:95,w:800},dog:{x:150,y:610,w:360},cat:{x:1420,y:610,w:350}}};
let layout=structuredClone(defaults),selected='machine',preview=false,scale=1,drag=null;
const $=id=>document.getElementById(id),ratios={},nodes={};
function validate(value){
  if(value?.version!==1||value.canvas?.width!==1920||value.canvas?.height!==1080||!/^#[0-9a-f]{6}$/i.test(value.canvas.background))throw Error('布局格式不正确');
  const result=structuredClone(defaults);result.canvas.background=value.canvas.background;
  for(const key of Object.keys(specs))for(const field of ['x','y','w']){
    const n=value.items?.[key]?.[field];
    if(!Number.isFinite(n)||Math.abs(n)>6000||(field==='w'&&(n<40||n>3000)))throw Error('素材位置或尺寸不正确');
    result.items[key][field]=n;
  }return result;
}
try{const saved=localStorage.getItem(KEY);if(saved)layout=validate(JSON.parse(saved));}catch{ $('status').textContent='未能读取旧布局，已使用默认布局。'; }
function save(message){try{localStorage.setItem(KEY,JSON.stringify(layout));if(message)$('status').textContent=message;}catch{$('status').textContent='浏览器未允许本地保存，请使用“导出布局”。';}}
function draw(){
  $('stage').style.background=layout.canvas.background;$('background').value=layout.canvas.background;
  for(const [key,node] of Object.entries(nodes)){
    const item=layout.items[key];Object.assign(node.style,{left:item.x+'px',top:item.y+'px',width:item.w+'px',height:item.w/ratios[key]+'px'});
    node.classList.toggle('selected',key===selected);
    node.querySelector('.handle').hidden=key!==selected;node.querySelector('.tag').hidden=key!==selected;
  }
  document.querySelectorAll('#layers button').forEach(b=>b.classList.toggle('active',b.dataset.key===selected));
  const item=layout.items[selected];$('selectedName').textContent=specs[selected].name;
  for(const field of ['x','y','w'])$(field).value=Math.round(item[field]);
  $('h').value=Math.round(item.w/(ratios[selected]||1));$('size').value=item.w;
}
function fit(){const area=document.querySelector('.workspace');if(!area.clientWidth)return;const width=area.clientWidth-(preview?0:44),height=preview?area.clientHeight:Math.max(180,area.clientHeight-100);scale=Math.min(width/1920,height/1080);$('viewport').style.width=1920*scale+'px';$('viewport').style.height=1080*scale+'px';$('stage').style.transform=`scale(${scale})`;}
async function init(){
  await Promise.all(Object.entries(specs).map(async([key,spec])=>{
    const img=new Image();img.alt=spec.name;img.src=spec.src;await img.decode();ratios[key]=img.naturalWidth/img.naturalHeight;
    const node=document.createElement('div');node.className='item';node.dataset.key=key;node.style.zIndex=key==='machine'?1:2;
    const tag=document.createElement('span');tag.className='tag';tag.textContent=spec.name;
    const handle=document.createElement('span');handle.className='handle';handle.title='拖动等比例缩放';node.append(img,tag,handle);$('stage').append(node);nodes[key]=node;Gala.mount(key,node,img);if(key==='machine'){PrizeSelector.mount(node);MachineReels.mount(node);}
    node.addEventListener('pointerdown',event=>{
      if(preview||event.button!==0)return;event.preventDefault();selected=key;draw();
      drag={id:event.pointerId,key,startX:event.clientX,startY:event.clientY,item:{...layout.items[key]},resize:event.target===handle};node.setPointerCapture(event.pointerId);
    });
    node.addEventListener('pointermove',event=>{
      if(!drag||drag.id!==event.pointerId||drag.key!==key)return;
      const dx=(event.clientX-drag.startX)/scale,dy=(event.clientY-drag.startY)/scale,item=layout.items[key];
      if(drag.resize){const ratio=ratios[key];item.w=Math.max(40,Math.min(3000,drag.item.w+(dx+dy/ratio)/(1+1/(ratio*ratio))));}
      else{item.x=Math.max(-item.w+40,Math.min(1880,drag.item.x+dx));item.y=Math.max(-item.w/ratios[key]+40,Math.min(1040,drag.item.y+dy));}draw();
    });
    const end=()=>{if(drag?.key===key){drag=null;save();}};node.addEventListener('pointerup',end);node.addEventListener('pointercancel',end);node.addEventListener('lostpointercapture',end);
  }));draw();fit();
}
for(const [key,spec] of Object.entries(specs)){const button=document.createElement('button');button.textContent=spec.name;button.dataset.key=key;button.onclick=()=>{selected=key;draw();};$('layers').append(button);}
for(const field of ['x','y','w','h'])$(field).addEventListener('change',()=>{
  const value=Number($(field).value);if(!Number.isFinite(value))return;
  if(field==='h')layout.items[selected].w=Math.max(40,Math.min(3000,value*ratios[selected]));
  else layout.items[selected][field]=field==='w'?Math.max(40,Math.min(3000,value)):Math.max(-6000,Math.min(6000,value));draw();save();
});
$('size').oninput=()=>{layout.items[selected].w=Number($('size').value);draw();save();};
$('background').oninput=()=>{layout.canvas.background=$('background').value;draw();save();};
$('save').onclick=()=>save('已保存当前布局；重新打开此页面可继续调整。');
$('reset').onclick=()=>{if(confirm('恢复初始位置和大小？建议先导出当前布局。')){layout=structuredClone(defaults);draw();save('已恢复初始布局。');}};
function togglePreview(value){preview=value;document.body.classList.toggle('preview',value);$('back').hidden=!value;requestAnimationFrame(fit);}
$('preview').onclick=()=>togglePreview(true);$('back').onclick=()=>togglePreview(false);
$('fullscreen').onclick=async()=>{try{togglePreview(true);await document.documentElement.requestFullscreen();}catch{$('status').textContent='浏览器不支持全屏，可使用预览布局。';}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)togglePreview(false);fit();});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){togglePreview(false);return;}if(document.querySelector('.editor').hidden||preview||['INPUT','TEXTAREA','SELECT','BUTTON'].includes(document.activeElement.tagName))return;
  const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!moves[event.key])return;event.preventDefault();const [dx,dy]=moves[event.key],step=event.shiftKey?10:1;layout.items[selected].x+=dx*step;layout.items[selected].y+=dy*step;draw();save();
});
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(layout,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='婚礼抽奖布局.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('import').onchange=async event=>{try{const file=event.target.files[0];if(!file)return;layout=validate(JSON.parse(await file.text()));draw();save('布局已导入并保存。');}catch(error){alert('无法导入：'+error.message);}finally{event.target.value='';}};
new ResizeObserver(fit).observe(document.querySelector('.workspace'));
init().catch(error=>{$('status').textContent='素材加载失败，请确认 assets 文件夹与页面放在一起。';console.error(error);});
