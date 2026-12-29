'use strict';
window.Gala=(()=>{
 const by=id=>document.getElementById(id), stage=by('stage')
 const add=(parent,tag,cls,str)=>{let a=document.createElement(tag);a.className=cls;if(str!==undefined)a.textContent=str;parent.append(a);return a}
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 const format=n=>String(n).padStart(3,'0')
 const tier=(p,i)=>[1,2,3,4,5].includes(p.tier)?p.tier:({'特等奖':5,'一等奖':4,'二等奖':3,'三等奖':2,'参与奖':1,'幸运奖':1}[p.name]||Math.max(1,5-i))
 let machine,move,del,mode=1,ready=false,accept
 const wash=add(stage,'div','ambient'),floor=add(stage,'div','plinth')
 const gems=globalThis.__RAFFLE_SHARE_ASSETS["assets/gems.png"],joy=globalThis.__RAFFLE_SHARE_ASSETS["assets/happy.png"]
 function deco(root,slot,cls){
 let clip=add(root,'div','orn '+cls),im=add(clip,'img','')
 im.src=gems;im.alt='';im.style.left=slot%2?'-100%':'0';im.style.top=slot>1?'-100%':'0';return clip}
 const board=add(stage,'section','ledger'),head=add(board,'div','ledgerTitle')
 board.setAttribute('aria-label','幸运榜')
 head.innerHTML=`<svg viewBox="0 0 418 116" aria-hidden="true">
 <defs>
 <linearGradient id="rim" x2="0" y2="1"><stop stop-color="#fff3c3"/><stop offset=".25" stop-color="#bf813c"/><stop offset=".6" stop-color="#ffe1a3"/><stop offset="1" stop-color="#bb7d3a"/></linearGradient>
 <linearGradient id="silk" x2="0" y2="1"><stop stop-color="white" stop-opacity=".22"/><stop offset=".45" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#200511" stop-opacity=".26"/></linearGradient>
 <path id="cartouche" d="M4 85V56Q4 36 29 36H96C149 36 153 7 209 7S269 36 322 36H389Q414 36 414 56V85Q414 100 390 100H28Q4 100 4 85Z"/>
 <g id="leaves" fill="url(#rim)"><path d="M27 70Q76 75 120 62Q88 77 27 70M62 70Q53 55 37 58Q47 71 62 70M82 69Q72 55 57 55Q69 68 82 69M101 66Q92 53 78 54Q86 65 101 66M47 72Q61 73 69 71Q59 83 42 84ZM70 83Q75 75 92 70Q85 80 70 83M94 79Q99 70 111 68Q104 76 94 79"/><circle cx="31" cy="69" r="4"/></g>
 </defs>
 <use href="#cartouche" fill="var(--wine)" stroke="url(#rim)" stroke-width="6"/><use href="#cartouche" fill="url(#silk)"/>
 <use href="#cartouche" fill="none" stroke="#ffebbb" opacity=".74" stroke-width="1.2" transform="translate(10 7) scale(.952 .875)"/>
 <use href="#leaves"/><use href="#leaves" transform="translate(418 0) scale(-1 1)"/>
 <path fill="url(#rim)" d="M209 36Q187 22 200 18Q205 17 209 22Q214 16 219 19Q229 25 209 36Z"/>
 </svg><strong>幸运榜</strong>`
 const list=add(board,'div','ledgerRows')
 const count=add(board,'div','totalWins')
 
const cancelBox=add(document.body,'dialog','undoBox')
 cancelBox.innerHTML='<h2>撤销中奖记录</h2><p></p><div>撤销后立即恢复名额。选择缺席后，此号码本场不会再被抽中。</div><footer><button>取消</button><button>仅撤销</button><button>缺席并撤销</button></footer>'
 function cancel(rec){if(document.body.classList.contains('is-drawing'))return
 cancelBox.querySelector('p').textContent=rec.prizeName+'　'+format(rec.number)
 cancelBox.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{try{if(i)del(rec.id,i===2);cancelBox.close()}catch(e){alert(e.message)}});cancelBox.showModal()}
 function records(s,ghost,activeId=ghost?.prizeId){
 const previousTop=list.scrollTop
 list.replaceChildren();count.textContent='共 '+s.history.length+' 个幸运号'
 board.hidden=!s.history.length
 let groups=new Map(),target
 const ranks=new Map(s.config.prizes.map((p,i)=>[p.id,tier(p,i)]))
 const ordered=[...s.history].reverse().sort((a,b)=>(ranks.get(b.prizeId)||0)-(ranks.get(a.prizeId)||0))
 for(let rec of ordered){
 let group=groups.get(rec.prizeId)
 if(!group){let section=add(list,'div','ledgerGroup');add(section,'div','ledgerLabel',rec.prizeName);group=add(section,'div','tickets');groups.set(rec.prizeId,group)}
 let b=add(group,'button','ticket',format(rec.number));b.setAttribute('aria-label',rec.prizeName+' '+format(rec.number)+'，点击可撤销');b.title='撤销 '+rec.prizeName+' '+format(rec.number);b.onclick=()=>cancel(rec);add(b,'span','','×')
 if(ghost===rec){target=b;b.style.visibility='hidden'}
 }
  const section=groups.get(activeId)?.parentElement
 // Use the same anchor during the flight and subsequent redraw.
 if(section){
   const scale=stage.getBoundingClientRect().width/1920
   if(scale>0)list.scrollTop+= (section.getBoundingClientRect().top-list.getBoundingClientRect().top)/scale
 }else list.scrollTop=previousTop
 return target}
 const victory=add(stage,'section','victory');victory.hidden=true
 const award=add(victory,'div','award'),light=add(award,'div','sunlight')
 const banner=add(award,'div','banner'),name=add(banner,'strong','')
 const winner=add(award,'div','winningNumber');winner.setAttribute('aria-live','assertive')
 const motto=add(award,'div','motto','恭 喜 中 奖')
 for(let i=0;i<36;i++){let a=add(award,'i','twinkle','✦'),t=2*Math.PI*i/36;a.style.cssText='left:'+(50+(42+i%4*3)*Math.cos(t))+'%;top:'+(50+(41+i%5*3)*Math.sin(t))+'%;font-size:'+(14+i%5*6)+'px;animation-delay:-'+(i*.37)+'s'}
 const tip=add(victory,'div','collectTip','点击空白处收起')
const mascots=new Image()
 mascots.src=globalThis.__RAFFLE_SHARE_ASSETS["assets/puppet.png"]
 function animateArm(body,key,img){
 const dog=key==='dog'
 mascots.decode().then(()=>{
  // Body and foreleg are separate sprites. The body is drawn once and its pixels never change.
  const trunk=add(body,'canvas','trunk'),paw=add(body,'canvas','foreleg')
  trunk.width=760;trunk.height=760
  const c=trunk.getContext('2d'),left=dog?217:1094
  c.drawImage(mascots,left,64,675,760,81,0,675,760)
  const sx=dog?21:890,sw=dog?199:188
  paw.width=sw;paw.height=336
  paw.getContext('2d').drawImage(mascots,sx,306,sw,336,0,0,sw,336)
  const px=dog?104:103,py=dog?250:255
  const x=(dog?411:1253)-left+81,y=(dog?522:545)-64
  Object.assign(paw.style,{width:100*sw/760+'%',height:100*336/760+'%',left:(x-px)*100/760+'%',top:(y-py)*100/760+'%',transformOrigin:px/sw*100+'% '+py/336*100+'%'})
  body.classList.add('assembled')
 }).catch(e=>console.warn('萌宠素材未能解码',e))
}

const halls=globalThis.__RAFFLE_SHARE_ASSETS["assets/venues.png"]
 for(let tier=4;tier>=2;tier--){
  const hall=add(stage,'div','hall venue'+tier),photo=add(hall,'img','')
  photo.src=halls;photo.alt=''
  const air=add(hall,'div','air')
  for(let k=0;k<10*tier;k++){
   let fleck=add(air,'i','',tier===4&&k%4===2?'✦':'')
   fleck.style.cssText='left:'+(k*397%1920)+'px;top:'+(k*191%1100)+'px; animation-delay:-'+k*.79+'s; animation-duration:'+(5+k%7)+'s'
  }
 }
 const royal=add(stage,'div','royal')
 const stars=add(royal,'div','goldDust')
 for(let i=0;i<92;i++){
  const spark=add(stars,'i','',i%6?'':'✦'),r=i%6?3+(i*71%11):26
  spark.style.cssText='left:'+((i*317+45)%1911)+'px;top:'+((i*i*139+317*i+31)%1050)+'px;width:'+r+'px;height:'+r+'px;animation-delay:-'+(i%29)*.17+'s'
 }
 for(let side of ['l','r']){
  let frame=add(royal,'div','fringe '+side)
  for(let j=0;j<9;j++){
   let string=add(frame,'i','');string.style.cssText='left:'+(40+51*j)+'px;height:'+(402*Math.pow(1-j/10,1.9)+46+37*(j%2))+'px;animation-delay:-'+j*.32+'s'
  }
 }
 for(let [t,n] of [[4,2],[3,1],[2,3]]){let pair=add(award,'div','crestPair p'+t);deco(pair,n,'trim');deco(pair,n,'trim')}
 let medal=deco(award,0,'royalCrest')
 
 function mount(key,node,img){
 if(key!=='machine'){
 let body=add(node,'div','petBody '+key);body.append(img)
 animateArm(body,key,img)
 let happy=add(node,'div','petHappy '+key),im=add(happy,'img','');im.src=joy;im.alt=''
 for(let j=0;j<3;j++)add(node,'span','love love'+j,j===1?'✦':'♥')
 return}
 machine=node
 for(let side of ['left','right']){
 let layer=add(node,'div','raiment '+side)
 deco(layer,2,'wing');deco(layer,3,'drop');deco(layer,1,'roses')
 let control=add(node,'button','switchPrize '+side,side==='left'?'‹':'›')
 control.setAttribute('aria-label',side==='left'?'上一奖项':'下一奖项')
 control.onclick=()=>move?.(side==='left'?-1:1)
 }
 deco(node,0,'crown')
 add(node,'div','prizeStatus')
 decorate()
 }
 function decorate(){if(!machine)return;stage.dataset.hall=mode;machine.dataset.tier=mode;stage.classList.toggle('jackpot',mode===5)
 machine.querySelector('.prizeStatus').textContent=message
 machine.querySelectorAll('.switchPrize').forEach(b=>b.hidden=single)}
 let message='',single=false
 function refresh(s,id,remove,step){
 let i=s.config.prizes.findIndex(p=>p.id===id),p=s.config.prizes[i]
 del=remove;move=step;mode=tier(p,i);single=s.config.prizes.length===1
 message=!RaffleCore.available(s).length?'本场号码已抽完':!RaffleCore.remaining(s,id)?'本奖项已抽完':''
 decorate();records(s,null,id)}
 function reset(){ready=false;victory.hidden=true;document.body.classList.remove('delight','spotlight','returning')}
 async function reveal(s,rec){
 document.body.classList.add('delight');await pause(660)
 name.textContent=rec.prizeName;name.style.fontSize=Math.min(72,780/Array.from(rec.prizeName).length)+'px'
 winner.replaceChildren();for(let n of format(rec.number))add(winner,'span','digit',n)
 victory.hidden=false;document.body.classList.add('spotlight')
 await new Promise(resolve=>{accept=resolve;ready=true})
 ready=false
 let target=records(s,rec)
 let a=winner.getBoundingClientRect(),b=target.getBoundingClientRect(),scale=stage.getBoundingClientRect().width/1920
 const dx=(b.x+b.width*.5-a.x-a.width/2)/scale,dy=(b.y+b.height/2-a.y-a.height/2)/scale
 document.body.classList.add('returning')
 let fly=winner.animate([{transform:'translate(0,0) scale(1)'},{offset:.18,transform:'translate(25px,32px) scale(1.05)'},{offset:.66,transform:'translate('+dx*.61+'px,'+(dy*.8-86)+'px) scale(.44) rotate(-6deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.103)'}],{duration:990,easing:'cubic-bezier(.32,.02,.26,1)',fill:'forwards'})
 await fly.finished.catch(()=>{})
 target.style.visibility='';fly.cancel();victory.hidden=true
 target.animate([{transform:'scale(.8)'},{transform:'scale(1.22)',background:'#ffe099'},{transform:'scale(1)'}],{duration:570,easing:'ease-out'})
 await pause(310)
 }
 function collect(e){if(!ready)return;e.preventDefault();e.stopImmediatePropagation();ready=false;accept()}
 document.addEventListener('click',e=>{if(ready&&!e.target.closest('.winningNumber,.banner,.motto'))collect(e)},true)
 document.addEventListener('keydown',e=>{if(ready&&['Enter',' '].includes(e.key)&&!e.repeat)collect(e)},true)
 return {mount,refresh,reveal,reset,tier}
})()
