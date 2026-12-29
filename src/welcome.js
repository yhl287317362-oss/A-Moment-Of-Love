(()=>{
const room=document.getElementById('showroom'),gate=document.getElementById('landing'),back=document.getElementById('leaveShow'),enter=document.getElementById('reception')
let timer,frame
const picker=document.getElementById('photos'), pick=document.getElementById('pickPhotos')
window.weddingPhotos=[]
pick.onclick=()=>picker.click()
picker.onchange=async()=>{
 if(!picker.files.length)return
 const selected=Array.from(picker.files).slice(0,80)
 if(picker.files.length>80)alert('本次仅使用前 80 张照片。')
 pick.disabled=enter.disabled=true
 pick.textContent='检查照片…'
 const urls=[]
 for(const file of selected){
   const url=URL.createObjectURL(file), im=new Image()
   im.src=url
   try{await im.decode();urls.push(url)}catch{URL.revokeObjectURL(url)}
 }
 if(urls.length){
   window.weddingPhotos.forEach(url=>URL.revokeObjectURL(url))
   window.weddingPhotos=urls
 }
 if(urls.length<selected.length)alert('已跳过无法读取的图片。')
 picker.value=''
 pick.disabled=enter.disabled=false
 pick.textContent=window.weddingPhotos.length?'已选 '+window.weddingPhotos.length+' 张':'选择照片'
}
function wake(){clearTimeout(timer);room.classList.remove('quiet');timer=setTimeout(()=>room.classList.add('quiet'),3000)}
for(const e of ['pointermove','pointerdown','wheel'])room.addEventListener(e,wake)
enter.onclick=()=>{
 gate.hidden=true;room.hidden=false
 frame=document.createElement('iframe');frame.tabIndex=-1;frame.title='婚礼迎宾'
 frame.srcdoc=document.getElementById('albumData').textContent.replaceAll('<~/','</')
 room.append(frame);wake()
}
back.onclick=()=>{clearTimeout(timer);room.hidden=true;frame.remove();frame=null;gate.hidden=false;enter.focus()}
window.addEventListener('keydown',e=>{if(room.hidden)return;wake();if(e.key==='Escape')back.click();else if(e.key==='Tab'){e.preventDefault();back.focus()}})
})()
