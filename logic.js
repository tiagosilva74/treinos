// Cálculos puros: datas, progressão, recordes e consistência. Sem DOM.
{
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const wd=s=>(D(s).getDay()+6)%7; // 0 = segunda
const monday=s=>add(s,-wd(s));
const work=x=>x.sets.filter(s=>s.ok&&s.t!=='A'&&s.r>0);
const e1=(w,r)=>w>0&&r>0?(r===1?w:w*(1+r/30)):0; // Epley
const best=sets=>({w:Math.max(0,...sets.map(s=>s.w||0)),e:Math.max(0,...sets.map(s=>e1(s.w,s.r))),r:Math.max(0,...sets.map(s=>s.r)),v:sets.reduce((a,s)=>a+(s.w||0)*s.r,0)});
// Histórico de um exercício, do mais antigo para o mais recente
const hist=(sess,e)=>sess.map(s=>{const sets=s.ex.filter(x=>x.e===e).flatMap(work);return sets.length?{id:s.id,date:s.date,sets,...best(sets)}:null}).filter(Boolean);
// Carga de trabalho: a mais repetida; em empate, a mais pesada
const workW=sets=>{const c={};for(const s of sets)c[s.w||0]=(c[s.w||0]||0)+1;return +Object.keys(c).sort((a,b)=>c[b]-c[a]||b-a)[0]};
// Dupla progressão
function suggest(h,n,lo,hi,inc){
  if(!h.length)return null;
  const L=h[h.length-1],w=workW(L.sets),at=L.sets.filter(s=>(s.w||0)>=w),min=Math.min(...at.map(s=>s.r));
  // bastam duas séries de trabalho, para aceitar cargas em rampa
  if(L.sets.length>=Math.min(n,2)&&min>=hi)return inc?{k:'up',o:w,w:w+inc,r:lo}:{k:'rep',o:w,w,r:min+1};
  if(min<lo){
    const P=h[h.length-2];
    if(P&&w>0){const pw=workW(P.sets),pm=Math.min(...P.sets.filter(s=>(s.w||0)>=pw).map(s=>s.r));
      if(pm<lo&&pw<=w){const i=inc||1;return{k:'down',o:w,w:Math.max(0,Math.min(w-i,Math.round(w*.9/i)*i)),r:lo}}}
    return{k:'hold',o:w,w,r:lo};
  }
  return{k:'hold',o:w,w,r:Math.min(hi,min+1)};
}
// Estagnado: as 3 últimas sessões não superam o melhor anterior
const stalled=h=>{if(h.length<4)return false;const m=h.some(x=>x.e>0)?'e':'r';return Math.max(...h.slice(-3).map(x=>x[m]))<=Math.max(...h.slice(0,-3).map(x=>x[m]))+1e-9};
const records=(before,now)=>{if(!before.length)return[];const b=k=>Math.max(...before.map(x=>x[k])),o=[];
  if(now.w>b('w'))o.push(['w',now.w]);if(now.e>b('e')+1e-9)o.push(['e',now.e]);if(!now.w&&!b('w')&&now.r>b('r'))o.push(['r',now.r]);return o};
const weekCount=(sess,mon)=>{const e=add(mon,6);return new Set(sess.filter(s=>s.date>=mon&&s.date<=e).map(s=>s.date)).size};
const weekStreak=(sess,goal,today)=>{let m=monday(today),n=weekCount(sess,m)>=goal?1:0;for(m=add(m,-7);weekCount(sess,m)>=goal;m=add(m,-7))n++;return n};
// Hábitos. done(dia) diz se está marcado
const due=(h,d)=>h.f!=='w'||h.wd.includes(wd(d));
function rate(h,done,from,to){
  if(from>to)return null;let a=0,b=0;
  for(let d=from;d<=to;d=add(d,1)){if(h.f==='x'){b++;if(done(d))a++}else if(due(h,d)){b++;if(done(d))a++}}
  if(!b)return null;
  if(h.f==='x')b=Math.max(1,Math.round(h.x*b/7));
  return Math.min(1,a/b);
}
function streak(h,done,today){
  let n=0;
  if(h.f==='x'){const c=m=>{let k=0;for(let i=0;i<7;i++)if(done(add(m,i)))k++;return k};
    let m=monday(today);if(c(m)>=h.x)n++;for(m=add(m,-7);c(m)>=h.x;m=add(m,-7))n++;return n}
  let d=today;if(!done(d))d=add(d,-1);
  for(let i=0;i<4000;i++,d=add(d,-1)){if(done(d))n++;else if(due(h,d))break}
  return n;
}
const nextOn=(days,today,doneToday)=>{for(let off=0;off<=7;off++){const date=add(today,off),day=days.find(d=>d.wd===wd(date)&&!(off===0&&doneToday(d)));if(day)return{day,date,off}}return null};
const api={nextOn,iso,D,add,wd,monday,work,e1,best,hist,workW,suggest,stalled,records,weekCount,weekStreak,due,rate,streak};
if(typeof module!=='undefined')module.exports=api;else window.L=api;
}
