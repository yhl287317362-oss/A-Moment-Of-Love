'use strict';
// 统一号码池、配置校验与记录规则；后续滚轮只负责展示已抽出的完整号码。
(function(root){
 const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
 const fresh=()=>({version:1,config:{mode:'range',start:1,end:300,list:'',excluded:'',digits:3,allowRepeat:false,absent:[],prizes:['特等奖','一等奖','二等奖','三等奖','参与奖'].map((name,i)=>({id:uid(),name,quota:[1,1,3,5,10][i],tier:5-i}))},history:[]});
 function numbers(text){if(typeof text!=='string')throw Error('号码列表格式不正确');if(!text.trim())return [];return [...new Set(text.trim().split(/[\s,，;；、]+/).map(token=>{if(!/^\d{1,6}$/.test(token))throw Error('号码必须是0—999999之间的整数：'+token);return Number(token);} ))];}
 function pool(config){let values;if(config.mode==='range'){if(!Number.isInteger(config.start)||!Number.isInteger(config.end)||config.start<0||config.end>999999||config.end<config.start||config.end-config.start>=100000)throw Error('请填写有效的起止号码，号码池最多100000个');values=Array.from({length:config.end-config.start+1},(_,i)=>config.start+i);}else if(config.mode==='list'){values=numbers(config.list);}else throw Error('号码方式不正确');const removed=new Set(numbers(config.excluded));values=values.filter(n=>!removed.has(n));if(!values.length)throw Error('号码池不能为空，请检查指定号码或排除项');return values;}
 function validate(state){
  if(state?.version!==1||!state.config||!Array.isArray(state.history))throw Error('活动文件格式不正确');const c=state.config;
  if(!Number.isInteger(c.digits)||c.digits<1||c.digits>6||typeof c.allowRepeat!=='boolean')throw Error('显示位数或重复中奖设置不正确');pool(c);
  if(!Array.isArray(c.prizes)||!c.prizes.length||c.prizes.length>100)throw Error('请设置1—100个奖项');if(c.absent!==undefined&&(!Array.isArray(c.absent)||c.absent.some(n=>!Number.isInteger(n)||n<0||n>999999)))throw Error('缺席名单格式错误');const ids=new Set();
  for(const p of c.prizes){if(typeof p.id!=='string'||!p.id||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>30||!Number.isInteger(p.quota)||p.quota<1||p.quota>100000)throw Error('奖项名称、名额或标识不正确');ids.add(p.id);}
  const recordIds=new Set();for(const r of state.history){if(typeof r.id!=='string'||recordIds.has(r.id)||typeof r.prizeId!=='string'||typeof r.prizeName!=='string'||!Number.isInteger(r.number)||r.number<0||r.number>999999||typeof r.time!=='string'||!Number.isFinite(Date.parse(r.time)))throw Error('中奖记录格式不正确');recordIds.add(r.id);}
  for(const p of c.prizes)if(state.history.filter(r=>r.prizeId===p.id).length>p.quota)throw Error(p.name+'名额不能少于已中奖人数');return state;
 }
 function available(state){const absent=new Set(state.config.absent||[]),values=pool(state.config).filter(n=>!absent.has(n));if(state.config.allowRepeat)return values;const won=new Set(state.history.map(r=>r.number));return values.filter(n=>!won.has(n));}
 function remaining(state,id){const p=state.config.prizes.find(p=>p.id===id);return p?Math.max(0,p.quota-state.history.filter(r=>r.prizeId===id).length):0;}
 // 只允许记录有效号码和仍有名额的奖项，防止后续界面绕过中奖规则。
 function record(state,id,number){validate(state);const prize=state.config.prizes.find(p=>p.id===id);if(!prize||!remaining(state,id))throw Error('该奖项名额已用完');if(!available(state).includes(number))throw Error('号码不在可抽取范围内，或已经中过奖');return {...state,history:[...state.history,{id:uid(),prizeId:id,prizeName:prize.name,number,time:new Date().toISOString()}]};}
 // 从完整有效号码池等概率选一个号码，再交给三列动画展示；拒绝采样避免取模偏差。
 function pick(state){const candidates=available(state);if(!candidates.length)throw Error('所有可抽号码均已抽完');const n=candidates.length,limit=Math.floor(4294967296/n)*n,buffer=new Uint32Array(1);let value;do{globalThis.crypto.getRandomValues(buffer);value=buffer[0];}while(value>=limit);return candidates[value%n];}
 // 取包含中奖号码的安全数位集合，保证动画各列任意组合仍属于本次有效池。
 // 稀疏名单可能只能使用很少的数位，但不能为了热闹拼出未参加的号码。
 function reelDigits(candidates,number){const valid=new Set(candidates.map(n=>String(n).padStart(3,'0'))),target=String(number).padStart(3,'0');if(!valid.has(target)||target.length!==3)throw Error('滚轮目标不在三位有效号码池内');let best,score=0;
  // 比较六种扩展顺序，尽量保留数字变化，同时保证任意组合有效。
  for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){const domains=Array.from(target,n=>[n]),safe=()=>domains[0].every(a=>domains[1].every(b=>domains[2].every(c=>valid.has(a+b+c))));
   for(const i of order)for(let d=0;d<=9;d++){const digit=String(d);if(domains[i].includes(digit))continue;domains[i].push(digit);if(!safe())domains[i].pop();}const volume=domains.reduce((n,values)=>n*values.length,1);if(volume>score){best=domains;score=volume;}
  }return best.map(values=>values.sort());
 }
 const api={uid,fresh,numbers,pool,validate,available,remaining,record,pick,reelDigits};root.RaffleCore=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
