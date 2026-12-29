'use strict';
(function(){
 const get=id=>document.getElementById(id),core=RaffleCore,storageKey='moment-of-love-v1-event-v1';let state=core.fresh(),draft=[],activePrize='',view='menu',drawing=false;
 try{activePrize=localStorage.getItem('moment-of-love-v1-selected-prize-v1')||'';}catch{}
 try{const raw=localStorage.getItem(storageKey);if(raw)state=core.validate(JSON.parse(raw));}catch(error){get('settingsStatus').textContent='旧活动未能读取：'+error.message+'。请先导入有效备份，保存会覆盖旧数据。';}
 function text(tag,value,cls){const node=document.createElement(tag);node.textContent=value;if(cls)node.className=cls;return node;}
 function download(name,value,type='application/json'){const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function persist(next){core.validate(next);localStorage.setItem(storageKey,JSON.stringify(next));state=next;}
 function fill(){const c=state.config;get('absentList').value=(c.absent||[]).map(n=>String(n).padStart(3,'0')).join(', ');get('poolMode').value=c.mode;get('poolStart').value=c.start;get('poolEnd').value=c.end;get('poolList').value=c.list;get('excluded').value=c.excluded;get('digits').value=c.digits;get('allowRepeat').checked=c.allowRepeat;draft=structuredClone(c.prizes);renderPrizes();mode();summary();}
 function mode(){const range=get('poolMode').value==='range';get('rangeFields').hidden=!range;get('listField').hidden=range;get('poolStart').disabled=get('poolEnd').disabled=!range;}
 function read(){return {version:1,config:{mode:get('poolMode').value,start:Number(get('poolStart').value),end:Number(get('poolEnd').value),list:get('poolList').value,excluded:get('excluded').value,absent:core.numbers(get('absentList').value),digits:Number(get('digits').value),allowRepeat:get('allowRepeat').checked,prizes:draft.map(p=>({...p,name:p.name.trim()}))},history:state.history};}
 function summary(){try{const next=read(),count=core.pool(next.config).length,available=core.available(next).length;get('poolSummary').textContent=`全场号码 ${count} 个 · 当前可抽 ${available} 个 · 已有中奖记录 ${state.history.length} 条`;}catch(error){get('poolSummary').textContent=error.message;}}
 function saveSettings(){try{if(!get('settingsForm').reportValidity())return false;const next=read();core.validate(next);const removed=state.config.prizes.filter(p=>!next.config.prizes.some(q=>q.id===p.id)&&state.history.some(r=>r.prizeId===p.id));if(removed.length&&!confirm('删除的奖项已有中奖记录，记录仍会保留。是否继续？'))return false;persist(next);get('settingsStatus').textContent='设置已保存。';summary();return true;}catch(error){get('settingsStatus').textContent='未保存：'+error.message;return false;}}
 function renderPrizes(){get('prizes').replaceChildren();draft.forEach((p,index)=>{
  const row=text('div','','prizeRow'),nameLabel=text('label','奖项名称'),name=document.createElement('input');name.type='text';name.maxLength=30;name.required=true;name.value=p.name;name.oninput=()=>{p.name=name.value;};nameLabel.append(name);
  const quotaLabel=text('label','中奖名额'),quota=document.createElement('input');quota.type='number';quota.min=1;quota.max=100000;quota.required=true;quota.value=p.quota;quota.oninput=()=>{p.quota=Number(quota.value);};quotaLabel.append(quota);
  const actions=text('div','','prizeButtons');for(const [label,delta] of [['↑',-1],['↓',1]]){const b=text('button',label);b.type='button';b.title=delta<0?'向前调整顺序':'向后调整顺序';b.disabled=index+delta<0||index+delta>=draft.length;b.onclick=()=>{[draft[index],draft[index+delta]]=[draft[index+delta],draft[index]];renderPrizes();};actions.append(b);}
  const del=text('button','删除');del.type='button';del.disabled=draft.length===1;del.onclick=()=>{draft.splice(index,1);renderPrizes();};actions.append(del);const skin=text('label','机身样式'),options=document.createElement('select');p.tier=Gala.tier(p,index);
 ['珍珠','晶坠','蔷薇','羽翼','皇冠'].forEach((n,k)=>{const o=text('option',(k+1)+' · '+n);o.value=k+1;options.append(o)});options.value=p.tier;options.onchange=()=>p.tier=+options.value;skin.append(options);row.append(nameLabel,quotaLabel,skin,actions);get('prizes').append(row);
 });}
 function show(next){if(drawing)return;WeddingCelebration.clear();PrizeSelector.reset();view=next;get('landing').hidden=next!=='menu';get('home').hidden=next!=='home';document.querySelector('.editor').hidden=!['edit','draw'].includes(next);get('drawTools').hidden=next!=='draw';document.body.classList.toggle('drawMode',next==='draw');togglePreview(next==='draw');get('back').hidden=next!=='draw';if(next==='draw'){renderSelector();syncReels();get('back').hidden=true;}requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));}
 function renderSelector(){const select=get('currentPrize');select.replaceChildren();for(const p of state.config.prizes){const opt=text('option',p.name);opt.value=p.id;select.append(opt);}if(!state.config.prizes.some(p=>p.id===activePrize))activePrize=state.config.prizes[0].id;select.value=activePrize;get('quota').textContent=`剩余 ${core.remaining(state,activePrize)} 个名额 · 可抽号码 ${core.available(state).length} 个`;PrizeSelector.set(state.config.prizes,activePrize);Gala.refresh(state,activePrize,remove,stepPrize);updateDrawEnabled();try{localStorage.setItem('moment-of-love-v1-selected-prize-v1',activePrize);}catch{}}
 PrizeSelector.onChange(id=>{activePrize=id;renderSelector();});
 function stepPrize(dir){if(drawing||view!=='draw')return;const ps=state.config.prizes;activePrize=ps[(ps.findIndex(p=>p.id===activePrize)+ps.length+dir)%ps.length].id;get('drawFeedback').textContent='';renderSelector()}
 function remove(id,absent){
 if(drawing||view!=='draw')return
 let rec=state.history.find(r=>r.id===id);if(!rec)return
 let list=new Set(state.config.absent||[]);if(absent)list.add(rec.number)
 persist({...state,config:{...state.config,absent:[...list]},history:state.history.filter(r=>r.id!==id)})
 fill();renderSelector();syncReels();get('drawFeedback').textContent=absent?'已登记缺席，名额已恢复':'已撤回中奖记录，名额已恢复'
 }
 function updateDrawEnabled(){const values=core.pool(state.config),compatible=values.every(n=>n<=999);MachineReels.setEnabled(!drawing&&view==='draw'&&MachineReels.ready&&compatible&&core.remaining(state,activePrize)>0&&core.available(state).length>0);if(!compatible)get('drawFeedback').textContent='当前三位机身仅支持0—999的号码，请修改范围。';}
 function syncReels(){if(!MachineReels.ready)return;const pool=core.pool(state.config),last=state.history.at(-1),initial=last&&pool.includes(last.number)?last.number:pool[0];if(initial<=999)MachineReels.setValue(String(initial).padStart(3,'0'));updateDrawEnabled();}
 window.addEventListener('reelsready',syncReels);
 function lockDrawing(value){drawing=value;document.body.classList.toggle('is-drawing',value);for(const id of ['returnHome','currentPrize'])get(id).disabled=value;updateDrawEnabled();}
 async function startDraw(){
  if(drawing||view!=='draw'||!MachineReels.ready)return;let number;
  try{
   if(!core.remaining(state,activePrize))throw Error('当前奖项名额已用完，请切换其他奖项');if(core.pool(state.config).some(n=>n>999))throw Error('当前三位机身仅支持0—999的号码');
   number=core.pick(state);const domains=core.reelDigits(core.available(state),number),next=core.record(state,activePrize,number);
   // 动画前先保存真实抽取结果；即使中途刷新，也不会丢失记录或重复抽中。
   persist(next);lockDrawing(true);get('drawFeedback').textContent='正在抽奖…';
   await MachineReels.spin(String(number).padStart(3,'0'),column=>{get('drawFeedback').textContent=column===0?'百位已停 · 等待十位':column===1?'十位已停 · 等待个位':'揭晓中奖号码';},domains);
   get('drawFeedback').textContent='中奖号码：'+String(number).padStart(3,'0');
   const party=WeddingCelebration.play();await Gala.reveal(state,next.history.at(-1));WeddingCelebration.clear();await party;
  }catch(error){get('drawFeedback').textContent=error.message;}
  finally{Gala.reset();lockDrawing(false);renderSelector();}
 }
 MachineReels.onDraw(startDraw);
 // 现场抽取期间不允许切走或改奖项；后台标签页暂停动画，返回后继续依次揭晓。
 document.addEventListener('keydown',event=>{if(drawing&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)MachineReels.pause();else MachineReels.resume();});
 function renderHistory(){const filter=get('historyFilter').value,records=state.history.filter(r=>!filter||r.prizeId===filter).slice().reverse(),area=get('historyRows');area.replaceChildren();if(!records.length){area.append(text('p','暂无中奖记录。完成首次抽奖后，结果会自动记入这里。','empty'));return;}const table=document.createElement('table'),head=document.createElement('tr');for(const label of ['中奖号码','奖项','抽取时间'])head.append(text('th',label));table.append(head);for(const r of records){const row=document.createElement('tr');row.append(text('td',String(r.number).padStart(state.config.digits,'0'),'recordNumber'),text('td',r.prizeName),text('td',new Date(r.time).toLocaleString('zh-CN')));table.append(row);}area.append(table);}
 function history(){const select=get('historyFilter'),previous=select.value;select.replaceChildren();const all=text('option','全部奖项');all.value='';select.append(all);const prizes=new Map(state.history.map(r=>[r.prizeId,r.prizeName]));state.config.prizes.forEach(p=>prizes.set(p.id,p.name));for(const [id,name]of prizes){const option=text('option',name);option.value=id;select.append(option);}select.value=[...select.options].some(o=>o.value===previous)?previous:'';renderHistory();get('historyDialog').showModal();}
 get('settingsForm').onsubmit=event=>{event.preventDefault();saveSettings();};get('settingsForm').addEventListener('input',summary);get('poolMode').onchange=()=>{mode();summary();};
 get('addPrize').onclick=()=>{if(draft.length>=100)return;draft.push({id:core.uid(),name:'新奖项',quota:1});renderPrizes();};get('enterDraw').onclick=()=>{if(saveSettings())show('draw');};get('editLayout').onclick=()=>show('edit');get('returnHome').onclick=()=>show('menu');
 get('menuDraw').onclick=()=>show('draw');get('menuSettings').onclick=()=>{show('home');summary();};get('settingsBack').onclick=()=>{if(saveSettings())show('menu');};
 get('returnWelcome').onclick=()=>{WeddingCelebration.clear();PrizeSelector.reset();};

 get('newRound').onclick=()=>{if(!confirm('开始新一场将清空全部中奖记录和本场缺席名单并恢复奖项名额。已保存的奖项、号码和布局保留。建议先导出备份。确定继续吗？'))return;try{persist({...state,config:{...state.config,absent:[]},history:[]});activePrize=state.config.prizes[0].id;fill();renderSelector();syncReels();get('drawFeedback').textContent='';get('settingsStatus').textContent='已开始新一场，中奖记录已清空，全部名额已恢复。';}catch(error){get('settingsStatus').textContent='未能开始新一场：'+error.message;}};
 // 编辑器与现场页共用同一文档，确保双击本地HTML时也能使用同一份浏览器存储。
 const homeButton=text('button','返回设置');homeButton.onclick=()=>show('home');document.querySelector('.editor header>div').prepend(homeButton);
 get('back').onclick=()=>show('edit');get('preview').onclick=()=>togglePreview(true);get('currentPrize').onchange=()=>{activePrize=get('currentPrize').value;renderSelector();};
 get('drawFullscreen').onclick=async()=>{try{await document.documentElement.requestFullscreen();}catch{alert('当前浏览器不支持全屏。');}};
 document.addEventListener('fullscreenchange',()=>{if(view==='draw')togglePreview(true);});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&view==='draw'){if(!document.querySelector('dialog[open]'))show('menu');else togglePreview(true);}});
 get('historyHome').onclick=history;get('closeHistory').onclick=()=>get('historyDialog').close();get('historyFilter').onchange=renderHistory;
 get('backup').onclick=()=>{if(saveSettings())download('婚礼抽奖活动备份.json',JSON.stringify(state,null,2));};
 get('restore').onchange=async event=>{try{const file=event.target.files[0];if(!file)return;const next=core.validate(JSON.parse(await file.text()));if(!confirm('导入将替换当前活动设置与中奖记录，建议先导出备份。继续吗？'))return;persist(next);fill();get('settingsStatus').textContent='活动备份已导入。';}catch(error){get('settingsStatus').textContent='导入失败：'+error.message;}finally{event.target.value='';}};
 get('exportHistory').onclick=()=>{const rows=[['中奖号码','奖项','抽取时间'],...state.history.map(r=>[String(r.number).padStart(state.config.digits,'0'),r.prizeName,r.time])];const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';download('婚礼中奖记录.csv','\ufeff'+rows.map(row=>row.map(quote).join(',')).join('\r\n'),'text/csv;charset=utf-8');};
 fill();renderSelector();show('menu');
})();
