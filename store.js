// Guarda tudo no dispositivo e, quando aberta no Claude, sincroniza com a área privada da conta.
{
const P='treino:',docs=new Map(),subs=new Set();
let dirty=new Set(),db=null,uid=null,busy=false,timer=0,state='local',mem=false;
const ls={get(k){try{return localStorage.getItem(P+k)}catch{return null}},set(k,v){try{localStorage.setItem(P+k,v);return true}catch{mem=true;return false}},del(k){try{localStorage.removeItem(P+k)}catch{}}};
try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(P+'d:'))try{docs.set(k.slice(P.length+2),JSON.parse(localStorage.getItem(k)))}catch{}}}catch{mem=true}
try{dirty=new Set(JSON.parse(ls.get('dirty')||'[]'))}catch{}
const mark=()=>ls.set('dirty',JSON.stringify([...dirty]));
const emit=()=>subs.forEach(f=>f());
const put=(id,o,quiet)=>{const v={...o,u:Date.now()};docs.set(id,v);ls.set('d:'+id,JSON.stringify(v));dirty.add(id);mark();kick();if(!quiet)emit();return v};
const get=id=>{const d=docs.get(id);return d&&!d.del?structuredClone(d):null};
const all=k=>{const o=[];for(const[id,d]of docs)if(d.k===k&&!d.del)o.push({id,...d});return o};
const del=id=>{if(docs.has(id))put(id,{del:1})};
const kick=(ms=1200)=>{clearTimeout(timer);if(db)timer=setTimeout(flush,ms)};
async function flush(){
  if(busy||!db||!dirty.size)return;busy=true;state='sync';
  for(const id of[...dirty]){const v=docs.get(id);
    try{await db.doc('data/users/'+uid+'/'+id).set(v);if(docs.get(id).u===v.u)dirty.delete(id)}
    catch(e){state='erro';busy=false;mark();kick(20000);return}}
  mark();state='conta';busy=false;if(dirty.size)kick();
}
async function cloud(){
  if(!window.claude?.use)return;
  try{
    const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!d||!u)return;
    uid=await u.id();if(!uid)return;
    d.collection('data/users/'+uid).onSnapshot(s=>{
      let ch=false;
      for(const x of s.docs){const r=x.data(),l=docs.get(x.id);if(!l||(r.u||0)>(l.u||0)){docs.set(x.id,structuredClone(r));ls.set('d:'+x.id,JSON.stringify(r));dirty.delete(x.id);ch=true}}
      if(!s.metadata.fromCache&&!db){db=d;state='conta';
        const seen=new Set(s.docs.map(x=>x.id));for(const id of docs.keys())if(!seen.has(id))dirty.add(id);
        mark();kick(100);ch=true}
      if(ch)emit();
    },()=>{db=null;state='erro';emit()});
  }catch{state='erro'}
}
addEventListener('online',()=>kick(500));document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
window.Store={put,get,all,del,cloud,ls,sub:f=>subs.add(f),status:()=>mem?'mem':db&&dirty.size&&state!=='erro'?'sync':state,
  dump:()=>Object.fromEntries([...docs].filter(([,d])=>!d.del)),
  restore(o){let n=0;for(const[id,d]of Object.entries(o)){if(!/^[\w-]{1,80}$/.test(id)||!d||typeof d!=='object')continue;put(id,d,true);n++}emit();return n}};
}
