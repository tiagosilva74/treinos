{
const $=(s,r=document)=>r.querySelector(s),main=$('#main'),dlg=$('#dlg'),toastEl=$('#toast');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nf=new Intl.NumberFormat('pt-PT',{maximumFractionDigits:2}),n1=new Intl.NumberFormat('pt-PT',{maximumFractionDigits:1}),f=x=>nf.format(x);
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return Number.isFinite(x)&&x>=0?Math.min(x,9999):null};
const today=()=>L.iso(new Date());
const fd=(d,o={day:'numeric',month:'short'})=>new Intl.DateTimeFormat('pt-PT',o).format(L.D(d)).replace('.','');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const WD=['S','T','Q','Q','S','S','D'],WDL=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const IC={hoje:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',treinar:'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',progresso:'M4 20V4M4 20h16M8 15l4-5 3 3 5-7',habitos:'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M8 15l2 2 5-4',exercicios:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M8 14v6',x:'M6 6l12 12M18 6 6 18',ok:'M5 12l5 5 9-10',dots:'M12 5.500v.01M12 12v.01M12 18.500v.01',lixo:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',l:'M15 5l-7 7 7 7',r:'M9 5l7 7-7 7',up:'M12 19V5M6 11l6-6 6 6',dn:'M12 5v14M6 13l6 6 6-6',plus:'M12 5v14M5 12h14',lista:'M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01',foco:'M6 4h12v16H6zM10 9h4M10 13h4'};
const ic=n=>`<svg class="i i-${n}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const icb=(a,i,lab,x='')=>`<button class="ic" data-a="${a}" ${x} aria-label="${lab}">${ic(i)}</button>`;

// No Claude as imagens vêm em img1..4.js (window.IMG); na versão instalada são ficheiros em img/
const src=(id,j)=>window.IMG?IMG[id+'-'+j]||'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E':`img/${id}-${j}.webp`;
// ---------- Dados ----------
const MUS=[...new Set(EX.map(e=>e.m))],EQ=[...new Set(EX.map(e=>e.eq))];
const cfg=()=>({goal:3,rir:false,plan:null,...Store.get('config')});
const setCfg=o=>Store.put('config',{...cfg(),...o,k:'cfg'});
const base=new Map(EX.map(e=>[e.id,e]));
const exs=()=>[...EX,...Store.all('ex').map(e=>({...e,own:1}))].sort((a,b)=>a.n.localeCompare(b.n,'pt'));
const ex=id=>{const c=base.get(id);if(c){const o=Store.get('o-'+id);return o&&(o.inc||o.rt)?{...c,...(o.inc?{inc:o.inc}:{}),...(o.rt?{rt:o.rt}:{})}:c}const d=Store.get(id);return d?.k==='ex'?{...d,id,own:1}:{id,n:'Exercício apagado',m:'Outro',eq:'',lo:8,hi:12,inc:2.5,s:[],x:[],own:1}};
let sc=null;Store.sub(()=>sc=null);
const sess=()=>sc||(sc=Store.all('sess').sort((a,b)=>a.date.localeCompare(b.date)||(a.st||0)-(b.st||0)));
const plans=()=>Store.all('plan').sort((a,b)=>a.n.localeCompare(b.n));
const plan=()=>{const c=cfg(),p=c.plan&&Store.get(c.plan);return p?{...p,id:c.plan}:null};
// dias com dia da semana: o próximo por fazer a partir de hoje; sem isso, segue a ordem do plano
const nextOn=p=>L.nextOn(p.days,today(),d=>sess().some(s=>s.day===d.id&&s.date===today()));
const whenTxt=p=>{const n=nextOn(p);return n?n.off===0?'Treino de hoje':n.off===1?'Amanhã':WDL[L.wd(n.date)]:'Próximo treino'};
const nextDay=p=>{const w=nextOn(p);if(w)return w.day;const last=d=>{let m=-1;sess().forEach((s,i)=>{if(s.day===d.id)m=i});return m};return p.days.reduce((a,d)=>last(d)<last(a)?d:a)}; // o que não fazes há mais tempo
const habits=()=>Store.all('habit').sort((a,b)=>(a.ord||0)-(b.ord||0));
const logs=()=>{const m={};for(const l of Store.all('log'))for(const[h,ds]of Object.entries(l.d))(m[h]||(m[h]=new Set)),ds.forEach(d=>m[h].add(l.id.slice(2)+'-'+String(d).padStart(2,'0')));return m};
const doneFn=(h,lg)=>{if(h.auto){const s=new Set(sess().map(x=>x.date));return d=>s.has(d)}const s=lg[h.id]||new Set;return d=>s.has(d)};
const startOf=(h,lg)=>{const a=h.auto?sess().map(s=>s.date):[...(lg[h.id]||[])];return a.reduce((m,d)=>d<m?d:m,h.start)};
const toggleHabit=(id,d)=>{const h=Store.get(id);if(h.auto){toast('Marca-se sozinho quando registas um treino');return}
  const k='l-'+d.slice(0,7),l=Store.get(k)||{k:'log',d:{}},n=+d.slice(8),a=l.d[id]||[];l.d[id]=a.includes(n)?a.filter(x=>x!==n):[...a,n];Store.put(k,l)};
const setTxt=(s,e)=>e.t?s.r+' s':(s.w?f(s.w)+' kg × ':'')+s.r+(s.w?'':' reps');

// ---------- Modelos de plano ----------
const T=(n,...e)=>({n,e});
const TPL=[
 {n:'Push, Pull, Legs',d:'3 dias. Empurrar, puxar e pernas',goal:3,days:[
  T('Push',['barbell-bench-press-medium-grip',3],['hammer-grip-incline-db-bench-press',3],['dumbbell-shoulder-press',3],['side-lateral-raise',3],['triceps-pushdown-rope-attachment',3]),
  T('Pull',['wide-grip-lat-pulldown',3],['seated-cable-rows',3],['one-arm-dumbbell-row',3],['face-pull',3],['ez-bar-curl',3]),
  T('Legs',['barbell-squat',3],['romanian-deadlift',3],['leg-press',3],['lying-leg-curls',3],['standing-calf-raises',4])]},
 {n:'Superior e inferior',d:'4 dias. Duas vezes por semana cada zona',goal:4,days:[
  T('Superior A',['barbell-bench-press-medium-grip',3],['bent-over-barbell-row',3],['dumbbell-shoulder-press',3],['wide-grip-lat-pulldown',3],['ez-bar-curl',2],['triceps-pushdown',2]),
  T('Inferior A',['barbell-squat',3],['romanian-deadlift',3],['leg-extensions',3],['seated-leg-curl',3],['standing-calf-raises',4]),
  T('Superior B',['hammer-grip-incline-db-bench-press',3],['seated-cable-rows',3],['side-lateral-raise',3],['v-bar-pulldown',3],['hammer-curls',2],['cable-rope-overhead-triceps-extension',2]),
  T('Inferior B',['leg-press',3],['barbell-hip-thrust',3],['split-squat-with-dumbbells',3],['lying-leg-curls',3],['seated-calf-raise',4])]},
 {n:'Corpo inteiro',d:'3 dias. Todos os músculos em cada treino',goal:3,days:[
  T('Corpo inteiro A',['barbell-squat',3],['barbell-bench-press-medium-grip',3],['seated-cable-rows',3],['side-lateral-raise',2],['cable-crunch',3]),
  T('Corpo inteiro B',['romanian-deadlift',3],['dumbbell-shoulder-press',3],['wide-grip-lat-pulldown',3],['leg-extensions',2],['ez-bar-curl',2]),
  T('Corpo inteiro C',['leg-press',3],['hammer-grip-incline-db-bench-press',3],['one-arm-dumbbell-row',3],['lying-leg-curls',2],['triceps-pushdown-rope-attachment',2])]}];
const planEx=(e,sets=3)=>{const x=ex(e);return{e,sets,lo:x.lo,hi:x.hi}};
const HAB=[{n:'Treinar',auto:true,f:'x',x:3},{n:'Beber 2 L de água',f:'d'},{n:'Dormir 7 horas',f:'d'},{n:'Caminhar',f:'d'},{n:'Ler 10 minutos',f:'d'},{n:'Alongar',f:'x',x:3}];

// ---------- Avisos e folhas ----------
let tt,undo;
const toast=(m,u,lab='Anular')=>{clearTimeout(tt);undo=u;try{toastEl.hidePopover()}catch{}toastEl.innerHTML=`<span>${esc(m)}</span>${u?'<button data-a="undo">'+lab+'</button>':''}`;toastEl.showPopover();tt=setTimeout(()=>{try{toastEl.hidePopover()}catch{}},u?(lab==='Anular'?7000:20000):3500)};
let stack=[];
const paint=()=>{const s=stack.at(-1);if(!s)return;const[t,b]=s();dlg.innerHTML=`<div class="sh"><h2>${esc(t)}</h2>${icb('close','x','Fechar')}</div><div class="bd">${b}</div>`;charts(dlg)};
const sheet=fn=>{stack.push(fn);if(!dlg.open)dlg.showModal();paint();dlg.scrollTop=0};
const close=()=>{stack.pop();if(stack.length)paint();else dlg.close()};
const closeAll=()=>{stack=[];if(dlg.open)dlg.close()};
dlg.addEventListener('cancel',e=>{if(stack.length>1){e.preventDefault();close()}});dlg.addEventListener('close',()=>{if(!dlg.open)stack=[]});
dlg.addEventListener('click',e=>{if(e.target===dlg)closeAll()});
const ask=(t,m,lab,fn)=>{A.yes=()=>{close();fn()};sheet(()=>[t,`<p>${esc(m)}</p><div class="btns" style="margin-top:18px"><button class="pri" data-a="yes">${esc(lab)}</button><button data-a="close">Voltar</button></div>`])};
const remove=(id,m)=>{const o=Store.get(id);Store.del(id);toast(m,()=>{Store.put(id,o);render()})};

// ---------- Anel da semana: um segmento por treino da meta ----------
const arc=(a,b,r=54)=>{const p=t=>(64+r*Math.sin(t)).toFixed(2)+' '+(64-r*Math.cos(t)).toFixed(2);return`M${p(a)}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${p(b)}`};
const ring=(n,g)=>{const s=2*Math.PI/g,q=g>1?.12:.0005;return`<svg viewBox="0 0 128 128" role="img" aria-label="${n} de ${g} treinos feitos esta semana">${Array.from({length:g},(_,i)=>`<path d="${arc(i*s+q,(i+1)*s-q)}" fill="none" stroke="var(--${i<n?'hot':'up'})" stroke-width="8" stroke-linecap="round"/>`).join('')}<text x="64" y="76" text-anchor="middle">${n}/${g}</text></svg>`};
const nSets=d=>d.ex.reduce((a,x)=>a+x.sets,0);
const sn=e=>e.n.split(',')[0];
const muscles=d=>{const a=[...new Set(d.ex.map(x=>ex(x.e).m))].slice(0,3).join(', ').toLowerCase();return a?cap(a):'Sem exercícios'};
const thumb=(e,c='th')=>e.own?`<span class="${c} noim">${ic('treinar')}</span>`:`<img class="${c}" alt="" src="${src(e.id,1)}">`;
const thumbs=d=>`<div class="ths" aria-hidden="true">${d.ex.slice(0,5).map(x=>thumb(ex(x.e),'tq')).join('')}</div>`;
const lines=d=>`<div class="lns">${d.ex.map(x=>{const e=ex(x.e),l=L.hist(sess(),x.e).at(-1);return`<button data-a="how" data-e="${x.e}">${thumb(e)}<b>${esc(sn(e))}</b><span>${l?.w?f(l.w)+' kg':x.sets+' séries'}</span></button>`}).join('')}</div>`;
const tplCards=()=>'<button class="pri go" data-a="newplan">Criar plano</button><button class="txt" style="width:100%" data-a="tpls">Ver modelos</button>';

// ---------- Vistas ----------
const V={};
V.hoje=()=>{
  const t=today(),mon=L.monday(t),S=sess(),c=cfg(),n=L.weekCount(S,mon),p=plan(),act=Store.get('active'),R=hrows(),left=c.goal-n;
  const dv=Array.from({length:7},(_,i)=>S.filter(s=>s.date===L.add(mon,i)).reduce((a,s)=>a+s.ex.flatMap(L.work).length,0)),mx=Math.max(1,...dv),tot=dv.reduce((a,b)=>a+b,0);
  let go;
  if(act){const q=act.ex.flatMap(x=>x.sets),k=q.filter(s=>s.ok).length;go=`<div class="card nx fw"><div class="hl"><div><small>A decorrer</small><h2>${esc(act.n)}</h2></div><small>${k} de ${pl(q.length,'série','séries')}</small></div><button class="pri go" data-a="resume">Continuar treino</button></div>`}
  else if(p?.days.length){const d=nextDay(p);go=`<div class="card nx fw"><small>${whenTxt(p)}</small><h2>${esc(d.n)}</h2><p class="mute">${esc(muscles(d))}</p>${thumbs(d)}<button class="pri go" data-a="start" data-d="${d.id}">Começar</button></div>`}
  else go=`<div class="card fw"><h2 style="margin-bottom:12px">Ainda não tens um plano</h2>${tplCards()}<button class="txt" style="width:100%" data-a="settings">Importar cópia</button></div>`;
  const hs=R.filter(r=>L.due(r.h,t)),dn=hs.filter(r=>r.dn(t)).length;
  return `<div class="w wide"><div class="top"><h1>${cap(fd(t,{weekday:'long'}).split('-')[0])} <span>${fd(t,{day:'numeric',month:'long'})}</span></h1>${icb('settings','gear','Definições')}</div>
  <div class="bento ho"><div class="card ce"><small>Treinos da semana</small>${ring(n,c.goal)}<small>${left>0?(left===1?'Falta 1':'Faltam '+left):'Meta cumprida'}</small></div>
  <div class="card ce lf"><small>Séries da semana</small><div class="num">${tot}</div>${wbars(dv.map(x=>x/mx),t,mon)}</div>
  ${go}
  <div class="card fw hh"><div class="hd"><small>Hábitos de hoje</small>${hs.length?`<small>${dn} de ${hs.length}</small>`:''}</div>${R.length?`<div class="ht">${hs.map(({h,dn})=>{const o=dn(t);return`<button class="${o?'on':''}" data-a="tick" data-h="${h.id}" data-d="${t}" aria-pressed="${o}"><i>${hic(h)}</i><span>${esc(h.n)}</span></button>`}).join('')}<button class="ad" data-a="habit"><i>${ic('plus')}</i><span>Novo</span></button></div>`:habEmpty()}</div></div>`};

const freq=h=>h.f==='d'?'Todos os dias':h.f==='x'?pl(h.x,'vez','vezes')+' por semana':h.wd.map(i=>WDL[i].slice(0,3)).join(', ');
const habEmpty=()=>`<p class="mute">Toca para adicionar.</p><div class="btns" style="margin-top:12px">${HAB.map((h,i)=>`<button data-a="hsug" data-i="${i}">${h.n}</button>`).join('')}</div>`;

V.treinar=()=>{
  const p=plan(),act=Store.get('active'),S=sess(),H=[...S].reverse(),lim=ui.lim||5,d=p?.days.length?p.days.find(d=>d.id===ui.dsel)||nextDay(p):null,l=d&&H.find(s=>s.day===d.id);
  return `<div class="w"><div class="top"><h1>Treinar</h1>${icb('settings','gear','Definições')}</div>
  ${act?`<button class="pri go" style="margin-bottom:14px" data-a="resume">Continuar: ${esc(act.n)}</button>`:''}
  ${p?`${p.days.length>1?`<div class="seg">${p.days.map(x=>`<button data-a="dsel" data-d="${x.id}" aria-pressed="${x.id===d.id}" aria-label="${esc(x.n)}">${x.wd!=null?WDL[x.wd].slice(0,3):esc(x.n)}</button>`).join('')}</div>`:''}
  ${d?`<div class="card nx"><h2>${esc(d.n)}</h2><p class="mute">${esc(muscles(d))}</p>${lines(d)}<button class="${act?'':'pri'} go" data-a="start" data-d="${d.id}">Começar</button></div>`:''}`:`<div class="card"><h2 style="margin-bottom:12px">Ainda não tens um plano</h2>${tplCards()}</div>`}
  <div class="q3"><button data-a="free">${ic('plus')}Livre</button><button data-a="past">${ic('habitos')}Passado</button><button data-a="myplans">${ic('lista')}Planos</button></div>
  <section><div class="hd"><h2>Histórico</h2></div><div id="hist" class="card ls">${H.slice(0,lim).map(s=>`<button class="row" data-a="sess" data-s="${s.id}"><b class="g">${esc(s.n)}</b><small>${fd(s.date)}</small></button>`).join('')||'<p class="mute" style="padding:12px 0">Ainda sem treinos.</p>'}</div>${H.length>lim?'<button class="sec" data-a="more">Mostrar mais</button>':''}</section></div>`};

// Editor de sessão
const slot=()=>Store.get('active')&&ui.slot!=='editing'?'active':Store.get('editing')?'editing':'active';
const cur=()=>Store.get(slot());
const histB=(e,s)=>L.hist(sess().filter(x=>x.id!==s.edit&&x.date<=s.date),e);
// repete a última sessão: aquecimento incluído, mais n séries de trabalho
const prefill=(e,n,s,lo)=>{const l=sess().filter(x=>x.id!==s.edit&&x.date<=s.date&&x.ex.some(y=>y.e===e)).at(-1),a=l?l.ex.filter(y=>y.e===e).flatMap(y=>y.sets):[],cp=(p,t)=>({w:p?p.w??null:null,r:p?p.r:lo,t}),k=a.filter(q=>q.t!=='A');
  return[...a.filter(q=>q.t==='A').map(q=>cp(q,'A')),...Array.from({length:n},(_,i)=>cp(k[i]||k.at(-1),'N'))]};
const mkEx=(p,s)=>({e:p.e,n:p.sets,lo:p.lo,hi:p.hi,note:'',sets:prefill(p.e,p.sets,s,p.lo)});
const begin=(o,sl='active')=>{const s={k:sl,n:'Treino livre',date:today(),st:Date.now(),plan:null,day:null,note:'',ex:[],...o};s.ex=s.ex.map(p=>p.sets?.length?p:mkEx(p,s));Store.put(sl,s);ui.slot=sl;location.hash='treino'};
const TY={N:'Normal',A:'Aquecimento',F:'Até à falha',D:'Drop set'};
// há séries por fazer com valores diferentes da sugestão
// só mexe nas séries à carga de trabalho; as de rampa ficam como estão
const heavy=(z,g)=>!z.ok&&z.t!=='A'&&(z.w==null||(z.w||0)>=Math.min(g.o,g.w));
const needs=(z,g)=>heavy(z,g)&&((z.w||0)!==g.w||(g.k==='hold'?z.r<g.r:z.r!==g.r));
// polias desmultiplicadas: regista-se o valor da máquina, a carga real é esse valor a dividir por rt
const realTxt=(e,v)=>v?'Real: '+f(v/e.rt)+' kg':'Real: –';
const vol=s=>s.ex.reduce((a,x)=>a+L.work(x).reduce((b,q)=>b+(q.w||0)*q.r,0)/(ex(x.e).rt||1),0);
const kgLab=e=>e.rt>1?'Kg na máquina':e.eq==='Peso corporal'?'Kg extra':e.eq==='Halteres'?'Kg por halter':'Kg';
const val=v=>v==null?'':String(v).replace('.',',');
V.treino=()=>{const s=cur();if(!s){location.replace('#treinar');return''}return slot()==='editing'||ui.list?listView(s):focusView(s)};
// Foco: um exercício e uma série de cada vez
const focusView=s=>{
  const all=s.ex.flatMap(x=>x.sets),dn=all.filter(q=>q.ok).length,full=dn===all.length&&dn>0;
  const head=`<div class="top">${icb('back','l','Voltar')}<input id="sn" aria-label="Nome do treino" value="${esc(s.n)}" data-i="sn">${s.ex.length?icb('xmenu','dots','Opções','data-x="-1"'):''}</div>`;
  if(!s.ex.length)return `<div class="w">${head}<div class="card" style="margin-top:12px"><h2>Treino vazio</h2><p class="mute" style="margin:6px 0 16px">Escolhe o primeiro exercício para começares a registar.</p><button class="pri go" data-a="addex">Adicionar exercício</button></div><button class="txt bad" data-a="discard">Descartar treino</button></div>`;
  let i=ui.fi;if(i==null||!s.ex[i]){i=s.ex.findIndex(x=>x.sets.some(q=>!q.ok));if(i<0)i=s.ex.length-1}
  const x=s.ex[i],e=ex(x.e),h=histB(x.e,s),l=h.at(-1),g=L.suggest(h,x.n||3,x.lo,x.hi,e.inc);
  let j=ui.sj;if(j==null||!x.sets[j]){j=x.sets.findIndex(q=>!q.ok);if(j<0)j=x.sets.length-1}
  const q=x.sets[j],at=`data-x="${i}" data-j="${j}"`,inc=e.inc||1,st=e.t?5:1,fin=x.sets.length>0&&x.sets.every(z=>z.ok),u=e.t?'Segundos':'Repetições';
  const nw=k=>x.sets.slice(0,k+1).filter(z=>z.t!=='A').length,nm=q&&(q.t==='A'?'aquecimento':'série '+nw(j));
  const pan=(z,lab,v,s0,m)=>`<div><label for="i${z}${i}-${j}">${lab}</label><input id="i${z}${i}-${j}" class="${val(v).length>3?'lg':''}" data-i="set" data-z="${z}" ${at} inputmode="${m}" autocomplete="off" value="${val(v)}" placeholder="${z==='w'&&e.eq!=='Peso corporal'?'–':'0'}">${e.rt>1?`<small class="rl" ${z==='w'?'id="rl"':''}>${z==='w'?realTxt(e,v):'&nbsp;'}</small>`:''}<div class="pm">${[-s0,s0].map(d=>`<button data-a="st" ${at} data-z="${z}" data-v="${d}" aria-label="${d<0?'Menos':'Mais'} ${f(s0)}, ${lab}">${d<0?'−':'+'}${f(s0)}</button>`).join('')}</div></div>`;
  return `<div class="w">${head}<div class="st">${s.ex.map((y,k)=>`<button class="${k===i?'cur':''}" data-a="fgo" data-x="${k}" aria-label="${esc(ex(y.e).n)}"><i><i style="width:${y.sets.length?y.sets.filter(z=>z.ok).length/y.sets.length*100:0}%"></i></i></button>`).join('')}</div>
  <div class="fx"><div class="g"><h1>${esc(e.n)}</h1><p class="mute">Alvo: ${x.lo} a ${x.hi} ${e.t?'segundos':'repetições'}</p></div>${e.own?'':`<button class="im" data-a="how" data-e="${e.id}" aria-label="Como executar"><img alt="" src="${src(e.id,1)}"></button>`}</div>
  ${q?`<div class="pan">${pan('w',kgLab(e),q.w,inc,'decimal')}${pan('r',u,q.r,st,'numeric')}${cfg().rir?`<div class="rr"><label for="ii${i}-${j}">Repetições em reserva</label><input id="ii${i}-${j}" data-i="set" data-z="i" ${at} inputmode="numeric" value="${val(q.i)}" placeholder="–"></div>`:''}</div>`:''}
  <div class="sets">${x.sets.map((z,k)=>`<button class="${z.ok?'dn':''}" data-a="fset" data-j="${k}" aria-pressed="${k===j}"><b id="fc${k}">${z.w?val(z.w)+' × ':''}${z.r??'–'}</b><small>${z.ok?'Feita':z.t==='N'?'Série '+nw(k):TY[z.t]}</small></button>`).join('')}<button data-a="addset" data-x="${i}" aria-label="Mais uma série">${ic('plus')}</button></div>
  ${g&&x.sets.some(z=>needs(z,g))?`<div class="sug ${g.k}"><p>${sugTxt(g,e,x)}</p><button data-a="apply" data-x="${i}">Aplicar</button></div>`:''}
  ${l?`<p class="prev">Última vez: ${l.w?f(l.w)+' kg':l.r+(e.t?' s':' repetições')}</p>`:''}
  ${x.note||x.nt?`<input id="nt${i}" data-i="xn" data-x="${i}" style="margin-top:12px" placeholder="Nota sobre este exercício" aria-label="Nota do exercício" value="${esc(x.note)}">`:''}
  </div>
  <div class="foot"><div class="w">${icb('fgo','l','Exercício anterior',`data-x="${i-1}" ${i?'':'disabled'}`)}${full?'<button class="pri hotb" data-a="finish">Terminar treino</button>':!q?`<button class="pri" data-a="addset" data-x="${i}">Adicionar série</button>`:q.ok?(fin&&s.ex.some((y,k)=>k!==i&&y.sets.some(z=>!z.ok))&&ui.sj==null?'<button class="pri" data-a="fnext">Próximo exercício</button>':`<button data-a="ok" class="pri" ${at}>Desmarcar ${nm}</button>`):`<button class="pri hotb" data-a="ok" ${at}>Concluir ${nm}</button>`}${icb('fgo','r','Exercício seguinte',`data-x="${i+1}" ${i<s.ex.length-1?'':'disabled'}`)}</div></div>`};
const listView=s=>{
  const ed=slot()==='editing',rir=cfg().rir;
  return `<div class="w"><div class="top">${icb('back','l','Voltar')}<input id="sn" aria-label="Nome do treino" value="${esc(s.n)}" data-i="sn">${ed?'<span style="flex:none;width:33px"></span>':icb('mode','foco','Ver uma série de cada vez')}</div>
  <div class="meta"><label for="sd">Data</label><input id="sd" type="date" max="${today()}" value="${s.date}" data-i="sd"></div>
  ${s.ex.map((x,i)=>{const e=ex(x.e),h=histB(x.e,s),l=h.at(-1),g=L.suggest(h,x.n||3,x.lo,x.hi,e.inc);let k=0;
   return `<div class="card xb" id="xb${i}"><div class="t">${e.own?'':`<button class="im" data-a="how" data-e="${e.id}" aria-label="Como executar ${esc(e.n)}"><img class="th" alt="" src="${src(e.id,1)}"></button>`}<div class="g"><h3>${esc(e.n)}</h3><small>Alvo: ${x.lo} a ${x.hi} ${e.t?'segundos':'repetições'}</small></div>${icb('xmenu','dots','Opções de '+esc(e.n),`data-x="${i}"`)}</div>
   ${g&&x.sets.some(q=>needs(q,g))?`<div class="sug ${g.k}"><p>${sugTxt(g,e,x)}</p><button data-a="apply" data-x="${i}">Aplicar</button></div>`:''}
   <div class="set h ${rir?'rir':''}"><span></span><span>${e.rt>1?'Kg':kgLab(e)}</span><span>${e.t?'Segundos':'Reps'}</span>${rir?'<span>RIR</span>':''}<span></span></div>
   ${x.sets.map((q,j)=>{if(q.t!=='A')k++;const at=`data-x="${i}" data-j="${j}"`;return`<div class="set ${rir?'rir':''}" id="s${i}-${j}"><button class="ty" data-a="ty" ${at} aria-label="Tipo da série ${j+1}: ${TY[q.t]}">${q.t==='N'?k:q.t}</button>${[['w',q.w,'decimal','Carga'],['r',q.r,'numeric','Repetições'],...(rir?[['i',q.i,'numeric','Repetições em reserva']]:[])].map(([z,v,m,lab])=>`<input id="i${z}${i}-${j}" data-i="set" data-z="${z}" ${at} inputmode="${m}" autocomplete="off" aria-label="${lab}, série ${j+1}" value="${val(v)}" placeholder="${z==='w'&&e.eq==='Peso corporal'?'0':'–'}">`).join('')}<button class="tick ${q.ok?'on':''}" data-a="ok" ${at} aria-pressed="${!!q.ok}" aria-label="Série ${j+1} feita">${ic('ok')}</button></div>`}).join('')}
   <div class="lk"><button class="sec" data-a="addset" data-x="${i}">${ic('plus')}Mais uma série</button>${ed&&x.sets.some(q=>!q.ok)?`<button class="txt" data-a="allok" data-x="${i}">Marcar todas</button>`:''}</div>
   ${x.note||x.nt?`<input id="nt${i}" data-i="xn" data-x="${i}" style="margin-top:6px" placeholder="Nota sobre este exercício" aria-label="Nota do exercício" value="${esc(x.note)}">`:''}</div>`}).join('')}
  <button data-a="addex" class="dash">${ic('plus')}Adicionar exercício</button><div class="card"><label>Nota do treino<input id="sno" data-i="sno" value="${esc(s.note)}" placeholder="Como correu?"></label></div><button class="txt bad del" data-a="discard">${ed?'Descartar alterações':'Descartar treino'}</button></div>
  <div class="foot"><div class="w"><button class="pri" data-a="finish">${ed?'Guardar treino':'Terminar treino'}</button></div></div>`};

const sugTxt=(g,e,x)=>`<b>${g.k==='up'?'Sobe para '+f(g.w)+' kg':g.k==='down'?'Baixa para '+f(g.w)+' kg':'Tenta '+(g.w?f(g.w)+' kg × '+g.r:g.r+(e.t?' segundos':' repetições'))}</b>`;
const mutate=(fn,quiet)=>{const s=cur();if(!s)return;const r=fn(s);Store.put(slot(),s,quiet);return r};

// Editor de plano
V.plano=()=>{const p=Store.get(ui.plan);if(!p){location.replace('#treinar');return''}
  return `<div class="w"><div class="top">${icb('back','l','Voltar')}<h1>Editar plano</h1></div><label>Nome do plano<input id="pn" data-i="pn" value="${esc(p.n)}"></label><div style="height:20px"></div>
  ${p.days.map((d,i)=>`<div class="pd"><div class="dh"><input id="dn${i}" data-i="dn" data-d="${i}" aria-label="Nome do dia ${i+1}" value="${esc(d.n)}">${icb('dmenu','dots','Opções do dia '+(i+1),`data-d="${i}"`)}</div>
   <select id="dw${i}" data-i="dw" data-d="${i}" aria-label="Dia da semana"><option value="">Sem dia fixo</option>${WDL.map((w,k)=>`<option value="${k}" ${d.wd===k?'selected':''}>${w}</option>`).join('')}</select>
   ${d.ex.map((x,j)=>{const e=ex(x.e);return`<div class="pe"><div class="pt">${thumb(e)}<b>${esc(e.n)}</b>${icb('pmenu','dots','Opções de '+esc(e.n),`data-d="${i}" data-j="${j}"`)}</div><div class="f">${[['sets','Séries'],['lo',e.t?'Seg. mín.':'Reps mín.'],['hi',e.t?'Seg. máx.':'Reps máx.']].map(([k,l])=>`<label>${l}<input id="p${k}${i}-${j}" inputmode="numeric" data-i="pe" data-k="${k}" data-d="${i}" data-j="${j}" value="${x[k]}"></label>`).join('')}</div></div>`}).join('')}
   <button class="sec" data-a="padd" data-d="${i}">${ic('plus')}Adicionar exercício</button></div>`).join('')}
  <button class="dash" data-a="dadd">${ic('plus')}Adicionar dia</button><button class="txt bad del" data-a="pdel">Apagar plano</button></div>
  <div class="foot"><div class="w"><button class="pri" data-a="back">Concluir</button></div></div>`};

V.progresso=()=>{
  const S=sess(),t=today(),mon=L.monday(t),c=cfg();
  if(!S.length)return `<div class="w"><div class="top"><h1>Progresso</h1></div><div class="card"><h2>Ainda sem dados</h2><p class="mute" style="margin:6px 0 18px">Regista o primeiro treino para veres aqui a consistência, os recordes e a evolução de cada exercício.</p><a class="btn" href="#treinar">Ir para treinar</a></div></div>`;
  const wk=Array.from({length:12},(_,i)=>{const m=L.add(mon,(i-11)*7);return{m,n:L.weekCount(S,m)}}),mx=Math.max(c.goal,...wk.map(x=>x.n)),ok=wk.filter(x=>x.n>=c.goal).length,sk=L.weekStreak(S,c.goal,t);
  const m0=ui.pm||t.slice(0,7),ds={};S.forEach(s=>ds[s.date]=s.id);
  const w0=ui.pw||mon,mus={};S.filter(s=>s.date>=w0&&s.date<=L.add(w0,6)).forEach(s=>s.ex.forEach(x=>{const n=L.work(x).length;if(n){const k=ex(x.e).m;mus[k]=(mus[k]||0)+n}}));
  const mm=Object.entries(mus).sort((a,b)=>b[1]-a[1]),mxm=Math.max(1,...mm.map(x=>x[1]));
  const ids=[...new Set(S.flatMap(s=>s.ex.map(x=>x.e)))],E=ids.map(e=>({e:ex(e),h:L.hist(S,e)})).filter(x=>x.h.length).sort((a,b)=>b.h.at(-1).date.localeCompare(a.h.at(-1).date)),st=E.filter(x=>L.stalled(x.h)&&x.h.at(-1).date>=L.add(t,-42));
  const month=S.filter(s=>s.date.slice(0,7)===t.slice(0,7)).length,spark=(h,k)=>{const v=h.slice(-12).map(x=>x[k]),lo=Math.min(...v),hi=Math.max(...v);return v.length<2?'':`<svg class="sp" viewBox="0 0 72 30" aria-hidden="true"><polyline points="${v.map((y,i)=>(3+i*66/(v.length-1)).toFixed(1)+','+(hi===lo?15:26-(y-lo)/(hi-lo)*22).toFixed(1)).join(' ')}"/></svg>`};
  return `<div class="w wide"><div class="top"><h1>Progresso</h1>${icb('settings','gear','Definições')}</div>
  <div class="bento"><div class="card ce"><small>Semanas na meta</small>${pring(ok/12,'Semanas na meta',ok+'/12')}<small>${sk?pl(sk,'seguida','seguidas'):'Últimos 3 meses'}</small></div>
  <div class="card ce lf"><small>Treinos este mês</small><div class="num">${month}</div><div class="wb w12">${wk.map((x,i)=>`<div class="${i===11?'now':''}" title="Semana de ${fd(x.m)}: ${x.n}"><i style="height:${Math.max(8,x.n/mx*100)}%"></i></div>`).join('')}</div><small>Por semana</small></div></div>
  <section><div class="hd"><h2>Evolução</h2></div><div class="card ls">${E.slice(0,ui.allx?999:5).map(({e,h})=>{const l=h.at(-1),a=h[0],k=h.some(x=>x.e>0)?'e':'r',dv=l[k]-a[k],sl=st.some(x=>x.e.id===e.id);return`<button class="row" data-a="exh" data-e="${e.id}"><b class="g el">${esc(sn(e))}</b>${spark(h,k)}<span class="num pc">${sl?'Parado':h.length>1&&a[k]?(dv>=0?'+':'−')+Math.round(Math.abs(dv/a[k]*100))+'%':''}</span></button>`}).join('')}</div>${E.length>5&&!ui.allx?'<button class="sec" data-a="allx">Mostrar todos</button>':''}</section>
  <section><div class="hd"><h2>Músculos</h2><div style="display:flex">${icb('pw','l','Semana anterior','data-n="-7"')}${icb('pw','r','Semana seguinte','data-n="7"'+(w0>=mon?' disabled style="opacity:.3"':''))}</div></div><div class="card"><small style="display:block;margin-bottom:8px">Semana de ${fd(w0)}</small>${mm.map(([k,n])=>`<div class="mb"><span>${esc(k)}</span><i style="width:${n/mxm*100}%"></i><b>${n}</b></div>`).join('')||'<p>Sem séries nesta semana.</p>'}</div></section>
  <section><div class="hd"><h2>${cap(fd(m0+'-01',{month:'long',year:'numeric'}))}</h2><div style="display:flex">${icb('pm','l','Mês anterior','data-n="-1"')}${icb('pm','r','Mês seguinte','data-n="1"'+(m0>=t.slice(0,7)?' disabled style="opacity:.3"':''))}</div></div><div class="card cal">${WD.map(w=>`<small>${w}</small>`).join('')}${'<span></span>'.repeat(L.wd(m0+'-01'))}${mdays(m0).map(d=>ds[d]?`<button data-a="sess" data-s="${ds[d]}" aria-label="Treino de ${fd(d)}">${+d.slice(8)}</button>`:`<span class="${d===t?'now':''}">${+d.slice(8)}</span>`).join('')}</div></section></div>`};

const mdays=m=>{const[y,k]=m.split('-').map(Number);return Array.from({length:new Date(y,k,0).getDate()},(_,i)=>m+'-'+String(i+1).padStart(2,'0'))};
const mshift=(m,n)=>{const[y,k]=m.split('-').map(Number);return L.iso(new Date(y,k-1+n,1)).slice(0,7)};

const HI=[[/acord|levant|manh/i,'M12 4v2M12 18v2M4 12h2M18 12h2M6.500 6.500l1.400 1.400M16.100 16.100l1.400 1.400M6.500 17.500l1.400-1.400M16.100 7.900l1.400-1.400M12 8.500a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7'],[/dorm|sono|deit/i,'M19 14.500A8 8 0 1 1 9.500 5a6.500 6.500 0 0 0 9.500 9.500z'],[/água|agua|beber|hidrat/i,'M12 4c3.500 4 5.500 6.800 5.500 9.800a5.500 5.500 0 0 1-11 0C6.500 10.800 8.500 8 12 4z'],[/trein|gin|muscula/i,'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12'],[/\bler\b|livro|leitura|estud|página/i,'M12 7c-2-1.500-5-2-8-1.500v12c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500v-12c-3-.5-6 0-8 1.500zM12 7v12'],[/caminh|andar|passo|corr/i,'M4 17l5-5 4 3 7-8M15 7h5v5'],[/along|medit|yoga|respir/i,'M12 5v.01M12 9v5M5 12l7-2 7 2M6 19l6-5 6 5'],[/com|prote|fruta|a[cç][uú]car|diet/i,'M7 4v7M5 4v4a2 2 0 0 0 4 0V4M7 11v9M16 4c-2 2-2 6 0 8v8']];
const hic=h=>`<svg class="i hi" viewBox="0 0 24 24" aria-hidden="true"><path d="${(HI.find(([r])=>r.test(h.n))||[0,'M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14M12 11v2'])[1]}"/></svg>`;
// feitos e previstos num dia; hábitos de "x vezes por semana" só contam nos dias em que foram feitos
const dayStat=(R,d)=>{const a=R.filter(r=>r.st<=d&&(r.h.f==='x'?r.dn(d):L.due(r.h,d)));return[a.filter(r=>r.dn(d)).length,a.length]};
const hrows=()=>{const lg=logs();return habits().map(h=>({h,dn:doneFn(h,lg),st:startOf(h,lg)}))};
const pring=(p,lab,txt)=>{const C=2*Math.PI*42;return`<svg class="pr" viewBox="0 0 100 100" role="img" aria-label="${lab}: ${p==null?'sem dados':Math.round(p*100)+'%'}"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--up)" stroke-width="6"/>${p?`<circle cx="50" cy="50" r="42" fill="none" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${p*C} ${C}" transform="rotate(-90 50 50)"/>`:''}<text x="50" y="57" text-anchor="middle">${txt||(p==null?'–':Math.round(p*100)+'%')}</text></svg>`};
const wbars=(v,t,mon)=>`<div class="wb">${v.map((x,i)=>`<div class="${L.add(mon,i)===t?'now':''}"><i style="height:${Math.max(8,x*100)}%"></i>${WD[i]}</div>`).join('')}</div>`;
V.habitos=()=>{
  const t=today(),m=ui.hm||t.slice(0,7),D=mdays(m),H=habits(),end=D.at(-1)<t?D.at(-1):t,mon=L.monday(t);
  if(!H.length)return `<div class="w"><div class="top"><h1>Hábitos</h1></div><div class="card"><h2 style="margin-bottom:6px">Que hábitos queres manter?</h2>${habEmpty()}<button class="pri go" data-a="habit" style="margin-top:18px">Criar outro hábito</button></div></div>`;
  const R=hrows().map(r=>{const from=r.st>D[0]?r.st:D[0],past=D.filter(d=>d>=from&&d<=end);return{...r,rate:L.rate(r.h,r.dn,from,end),k:L.streak(r.h,r.dn,t),n:past.filter(d=>r.dn(d)&&L.due(r.h,d)).length,of:r.h.f==='x'?Math.max(1,Math.round(r.h.x*past.length/7)):past.filter(d=>L.due(r.h,d)).length}});
  const v=R.filter(r=>r.rate!=null),av=v.length?v.reduce((a,r)=>a+r.rate,0)/v.length:null,past=D.filter(d=>d<=end),ds=past.map(d=>dayStat(R,d)),tot=ds.reduce((a,x)=>a+x[0],0),trk=ds.filter(x=>x[0]).length,perf=ds.filter(x=>x[1]&&x[0]===x[1]).length;
  const td=dayStat(R,t),wk=Array.from({length:7},(_,i)=>{const d=L.add(mon,i);if(d>t)return null;const[a,b]=dayStat(R,d);return b?a/b:null}),wv=wk.filter(x=>x!=null),wa=wv.length?wv.reduce((a,b)=>a+b,0)/wv.length:null;
  const P=ds.map(([a,b],i)=>b?[i/(D.length-1)*300,100-a/b*100]:null).filter(Boolean),pts=P.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  return `<div class="w wide"><div class="top"><h1>Hábitos</h1><div class="mo">${icb('hm','l','Mês anterior','data-n="-1"')}<span>${cap(fd(m+'-01',{month:'short',year:'numeric'}).replace(/ de /,' '))}</span>${icb('hm','r','Mês seguinte','data-n="1"'+(m>=t.slice(0,7)?' disabled style="opacity:.3"':''))}</div></div>
  <div class="bento">
  <div class="card ce"><small>Hoje</small>${pring(td[1]?td[0]/td[1]:null,'Hoje')}<small>${td[0]} de ${pl(td[1],'hábito','hábitos')}</small></div>
  <div class="card ce"><small>Este mês</small>${pring(av,'Consistência do mês')}<small>${pl(perf,'dia perfeito','dias perfeitos')}</small></div>
  <div class="card wkc"><div><small>Esta semana</small><div class="num">${wa==null?'–':Math.round(wa*100)+'%'}</div></div>${wbars(wk.map(x=>x||0),t,mon)}</div>
  <div class="card mx"><div class="hd"><h2>Dia a dia</h2><button class="sm" data-a="habit">${ic('plus')}Novo</button></div>
  <div class="grid" id="hgrid"><table><thead><tr><th>Hábito</th>${D.map(d=>`<th class="${d===t?'now':''}" ${d===t?'id="now"':''}>${WD[L.wd(d)]}<b>${+d.slice(8)}</b></th>`).join('')}</tr></thead><tbody>${R.map(({h,dn})=>`<tr><th><button data-a="habit" data-h="${h.id}">${hic(h)}<span>${esc(h.n)}</span></button></th>${D.map(d=>`<td class="${d===t?'now':''}"><button class="c ${dn(d)?'on':''} ${L.due(h,d)?'':'na'}" data-a="tick" data-h="${h.id}" data-d="${d}" ${d>t?'disabled':''} aria-pressed="${dn(d)}" aria-label="${esc(h.n)}, ${fd(d)}"><i>${dn(d)?ic('ok'):''}</i></button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
</div>
  <div class="card tr"><div class="hd"><h2>Tendência</h2></div>${P.length>1?`<div class="tg"><div class="yl"><span>100%</span><span>50%</span><span>0%</span></div><svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="Percentagem de hábitos feitos por dia"><path d="M0 0H300M0 25H300M0 50H300M0 75H300M0 100H300" stroke="var(--line)" vector-effect="non-scaling-stroke"/><polyline fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" points="${pts}"/></svg><div class="xl"><span>1</span><span>${Math.ceil(D.length/2)}</span><span>${D.length}</span></div></div>`:'<p class="mute">A linha aparece a partir do segundo dia com registos.</p>'}</div>
  <div class="card an"><div class="hd"><h2>Por hábito</h2></div>${[...R].sort((a,b)=>(b.rate??-1)-(a.rate??-1)).map(({h,rate,k,n,of})=>`<button class="anr" data-a="habit" data-h="${h.id}"><span><b>${esc(h.n)}</b><b class="num">${rate==null?'–':Math.round(rate*100)+'%'}</b></span><i><i style="width:${Math.round((rate||0)*100)}%"></i></i></button>`).join('')}</div></div></div>`};

// Biblioteca, também usada como seletor
const flt={q:'',m:'',eq:''};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const exRows=a=>{const q=norm(flt.q).split(/\s+/).filter(Boolean),r=exs().filter(e=>(!flt.m||e.m===flt.m)&&(!flt.eq||e.eq===flt.eq)&&q.every(w=>norm(e.n+' '+e.m+' '+(e.en||'')+' '+e.eq).includes(w)));
  return r.map(e=>`<button class="row" data-a="${a}" data-e="${e.id}">${e.own?`<span class="th noim">${ic('treinar')}</span>`:`<img class="th" loading="lazy" alt="" src="${src(e.id,1)}">`}<span class="g"><b>${esc(e.n)}</b><small>${esc(e.m)}${e.eq?', '+esc(e.eq.toLowerCase()):''}</small></span></button>`).join('')||'<p style="padding:12px 0">Nenhum exercício com estes filtros.</p>'};
const lib=a=>`<div class="lib" data-pick="${a}"><input id="q" type="search" data-i="q" placeholder="Procurar exercício" aria-label="Procurar exercício" value="${esc(flt.q)}"><div class="chips" style="margin-top:8px">${['',...MUS].map(m=>`<button data-a="fm" data-m="${m}" aria-pressed="${flt.m===m}">${m||'Todos'}</button>`).join('')}</div><select id="feq" data-i="feq" aria-label="Equipamento"><option value="">Todo o equipamento</option>${EQ.map(q=>`<option ${flt.eq===q?'selected':''}>${q}</option>`).join('')}</select><div id="exl" style="margin-top:12px">${exRows(a)}</div><button class="sec" data-a="newex">${ic('plus')}Criar exercício</button></div>`;
V.exercicios=()=>`<div class="w"><div class="top"><h1>Exercícios</h1><small>${exs().length}</small></div>${lib('how')}</div>`;
let pick=null;
const picker=(t,fn)=>{pick=fn;flt.q='';sheet(()=>[t,lib('pick')])};

const ytId=u=>{const m=String(u||'').match(/^https:\/\/\S+$/);return m?u:null};
let mv=0;
const how=id=>sheet(()=>{const e=ex(id),o=Store.get('o-'+id)||{},h=L.hist(sess(),id);
  return[e.n,`${e.own?'':`<button class="mv a" id="mv" data-a="mv" aria-label="Alternar entre início e fim do movimento"><img alt="${esc(e.n)}: posição 1" src="${src(e.id,0)}"><img alt="${esc(e.n)}: posição 2" src="${src(e.id,1)}"></button><small>Toca na imagem para parar ou alternar a posição.</small>`}
  <div class="btns" style="margin-top:12px"><a class="a" target="_blank" rel="noopener" href="${esc(ytId(o.v)||'https://www.youtube.com/results?search_query='+encodeURIComponent(e.own?e.n+' execução':'how to '+e.en))}">${ytId(o.v)?'Ver o meu vídeo':'Procurar vídeo no YouTube'}</a></div>
  ${e.s?.length?`<h3 style="margin:14px 0 6px">Como fazer</h3><ol>${e.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${e.x?.length?`<h3 style="margin:18px 0 6px">Erros comuns</h3><ul>${e.x.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <p style="margin:18px 0 12px"><b>${esc(e.m)}</b>${e.eq?', '+esc(e.eq.toLowerCase()):''}. Intervalo base: ${e.lo} a ${e.hi} ${e.t?'segundos':'repetições'}.</p>
  ${e.own||!e.inc?'':`<label style="margin-bottom:14px">Subir de cada vez (kg)<input id="oi" data-i="oi" data-e="${id}" inputmode="decimal" value="${val(e.inc)}"></label>`}
  ${e.eq==='Cabo'&&!e.own?`<label style="margin-bottom:14px">Polia<select id="ort" data-i="ort" data-e="${id}"><option value="1">1:1, a máquina marca a carga real</option><option value="2" ${e.rt===2?'selected':''}>2:1, a carga real é metade</option></select></label>`:''}
  <label>O teu link de vídeo<input id="ov" data-i="ov" data-e="${id}" type="url" placeholder="https://" value="${esc(o.v||'')}"></label>
  <div class="btns" style="margin-top:14px">${h.length?`<button data-a="exh" data-e="${id}">Ver evolução</button>`:''}${e.own?`<button data-a="newex" data-e="${id}">Editar</button>`:''}</div>`]});
setInterval(()=>{const m=$('#mv');if(m&&!mv&&!matchMedia('(prefers-reduced-motion:reduce)').matches)m.className='mv '+(m.classList.contains('a')?'b':'a')},1300);

// Evolução de um exercício
let met='e';
const exh=id=>{const H0=L.hist(sess(),id);met=H0.some(x=>x.e>0)?'e':'r';sheet(()=>{const e=ex(id),h=L.hist(sess(),id),ld=h.some(x=>x.w>0),M=[...(ld?[['e','1RM estimado'],['w','Carga máxima'],['v','Volume']]:[]),['r',e.t?'Segundos':'Repetições']],b=k=>h.reduce((m,x)=>x[k]>m[k]?x:m);
  if(!h.length)return[e.n,'<p>Sem registos.</p>'];
  return[e.n,`<div class="chips">${M.map(([k,l])=>`<button data-a="met" data-k="${k}" aria-pressed="${met===k}">${l}</button>`).join('')}</div><svg class="ch" data-ch="${id}" role="img" aria-label="Evolução por sessão"></svg><p id="chv" class="mute" style="min-height:24px"></p>${L.stalled(h)?'<div class="sug"><p><b>Parado há 3 sessões.</b> Baixa a carga cerca de 10% e volta a subir.</p></div>':''}
  <h3 style="margin:16px 0 6px">Recordes</h3>${(ld?[['w','Carga máxima',' kg'],['e','1RM estimado',' kg'],['v','Volume numa sessão',' kg']]:[['r',e.t?'Mais tempo':'Mais repetições',e.t?' s':'']]).map(([k,l,u])=>`<div class="row"><span class="g">${l}<small>${fd(b(k).date,{day:'numeric',month:'short',year:'numeric'})}</small></span><b class="num" style="font-size:22px">${n1.format(b(k)[k])}${u}</b></div>`).join('')}
  <h3 style="margin:20px 0 6px">Sessões</h3>${[...h].reverse().slice(0,30).map(x=>`<div class="row"><span class="g">${esc(x.sets.map(s=>setTxt(s,e)).join(', '))}</span><small>${fd(x.date)}</small></div>`).join('')}<small>1RM estimado pela fórmula de Epley. É menos fiável acima de 12 repetições.</small>`]})};
function charts(r){for(const s of r.querySelectorAll('[data-ch]')){const h=L.hist(sess(),s.dataset.ch).slice(-40),W=s.clientWidth||340,H=220,u=met==='r'?'':' kg',v=h.map(x=>x[met]);let lo=Math.min(...v),hi=Math.max(...v);if(lo===hi){lo=lo*.9;hi=hi*1.1||1}
  const X=i=>h.length<2?W/2:16+i*(W-32)/(h.length-1),Y=y=>180-(y-lo)/(hi-lo)*140,bi=v.indexOf(Math.max(...v)),an=x=>x<60?'start':x>W-60?'end':'middle',ax=x=>x<60?4:x>W-60?W-4:x;
  s.innerHTML=`<line x1="0" x2="${W}" y1="194" y2="194" stroke="var(--line)"/><polygon fill="var(--hot)" opacity=".12" points="${X(0)},194 ${h.map((x,i)=>X(i)+','+Y(v[i])).join(' ')} ${X(h.length-1)},194"/><polyline fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round" points="${h.map((x,i)=>X(i)+','+Y(v[i])).join(' ')}"/>${h.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(v[i])}" r="${i===bi?6:h.length>25?2.5:4}" fill="var(--ink)"/>`).join('')}<text x="${ax(X(bi))}" y="${Y(v[bi])-14}" text-anchor="${an(X(bi))}" style="fill:var(--ink);font-weight:600">${n1.format(v[bi])}${u}</text><text x="0" y="214">${fd(h[0].date)}</text>${h.length>1?`<text x="${W-8}" y="214" text-anchor="end">${fd(h.at(-1).date)}</text>`:''}<line id="chl" y1="20" y2="194" stroke="var(--mute)" visibility="hidden"/>`;
  s.onpointerdown=s.onpointermove=ev=>{const x=ev.clientX-s.getBoundingClientRect().left;let i=0;h.forEach((_,k)=>{if(Math.abs(X(k)-x)<Math.abs(X(i)-x))i=k});const l=$('#chl',s);l.setAttribute('x1',X(i));l.setAttribute('x2',X(i));l.setAttribute('visibility','visible');$('#chv').textContent=fd(h[i].date,{day:'numeric',month:'long',year:'numeric'})+': '+n1.format(v[i])+u}}}

// ---------- Folhas de edição ----------
const habitSheet=id=>{const h=id?Store.get(id):{n:'',f:'d',x:3,wd:[0,1,2,3,4],auto:false};A.hsave=()=>{read();if(!h.n.trim()){toast('Falta o nome do hábito');return}if(h.f==='w'&&!h.wd.length){toast('Escolhe pelo menos um dia');return}
   const o={k:'habit',start:today(),ord:Date.now(),...h,n:h.n.trim()};close();Store.put(id||uid('h-'),o)};
  const read=()=>{h.n=$('#hn').value;h.f=$('#hf').value;h.auto=$('#ha').checked;if($('#hx'))h.x=Math.max(1,Math.min(7,Math.round(num($('#hx').value)||1)))};
  A.hf=()=>{read();paint()};A.hwd=b=>{read();const i=+b.dataset.w;h.wd=h.wd.includes(i)?h.wd.filter(x=>x!==i):[...h.wd,i].sort();paint()};A.hdel=()=>{closeAll();remove(id,'Hábito apagado')};
  sheet(()=>[id?'Editar hábito':'Novo hábito',`<div class="stack"><label>Nome<input id="hn" value="${esc(h.n)}" maxlength="60" placeholder="Ex.: Beber 2 L de água"></label><label>Frequência<select id="hf" data-i="hf"><option value="d" ${h.f==='d'?'selected':''}>Todos os dias</option><option value="x" ${h.f==='x'?'selected':''}>Algumas vezes por semana</option><option value="w" ${h.f==='w'?'selected':''}>Dias específicos</option></select></label>
  ${h.f==='x'?`<label>Vezes por semana<input id="hx" inputmode="numeric" value="${h.x||3}"></label>`:''}${h.f==='w'?`<div class="btns chips wrap">${WDL.map((w,i)=>`<button data-a="hwd" data-w="${i}" aria-pressed="${(h.wd||[]).includes(i)}">${w.slice(0,3)}</button>`).join('')}</div>`:''}
  <label style="display:flex;gap:12px;align-items:center;min-height:44px"><input type="checkbox" id="ha" ${h.auto?'checked':''}>Marcar sozinho quando registo um treino</label><div class="btns"><button class="pri" data-a="hsave">Guardar</button>${id?'<button class="bad" data-a="hdel">Apagar</button>':''}</div></div>`])};
const exSheet=id=>{const e=id?Store.get(id):{n:'',m:flt.m||'Peito',eq:'Máquina',lo:8,hi:12,inc:2.5,s:[],x:[]};
  A.xsave=()=>{const n=$('#xn').value.trim(),lo=Math.round(num($('#xlo').value)||0),hi=Math.round(num($('#xhi').value)||0);if(!n){toast('Falta o nome do exercício');return}if(lo<1||hi<lo){toast('Revê o intervalo de repetições');return}
   const k=id||uid('x-');Store.put(k,{...e,k:'ex',n,m:$('#xm').value,eq:$('#xeq').value,lo,hi,inc:num($('#xinc').value)??2.5,s:$('#xs').value.split('\n').map(x=>x.trim()).filter(Boolean)});close();if(!id&&pick&&stack.length){const f0=pick;closeAll();f0(k)}else toast('Exercício guardado')};
  A.xdel=()=>{closeAll();remove(id,'Exercício apagado')};
  const opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
  sheet(()=>[id?'Editar exercício':'Criar exercício',`<div class="stack"><label>Nome<input id="xn" maxlength="80" value="${esc(e.n)}"></label><label>Músculo principal<select id="xm">${opt(MUS,e.m)}</select></label><label>Equipamento<select id="xeq">${opt(EQ,e.eq)}</select></label><div class="pe f" style="border:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"><label>Reps mín.<input id="xlo" inputmode="numeric" value="${e.lo}"></label><label>Reps máx.<input id="xhi" inputmode="numeric" value="${e.hi}"></label><label>Subir (kg)<input id="xinc" inputmode="decimal" value="${String(e.inc).replace('.',',')}"></label></div><label>Instruções, uma por linha<textarea id="xs" rows="4" style="margin-top:6px;font-weight:400">${esc((e.s||[]).join('\n'))}</textarea></label><div class="btns"><button class="pri" data-a="xsave">Guardar</button>${id?'<button class="bad" data-a="xdel">Apagar</button>':''}</div></div>`])};
const STAT={local:'Guardado neste telemóvel.',conta:'Guardado na tua conta e neste dispositivo.',sync:'A guardar na tua conta.',erro:'Guardado neste dispositivo. A conta não está acessível agora.',mem:'Este navegador não está a guardar dados. Exporta uma cópia antes de fechar.'};
const settings=()=>sheet(()=>{const c=cfg();return['Definições',`<div class="stack"><label>Meta de treinos por semana<select id="cg" data-i="cg">${[1,2,3,4,5,6,7].map(i=>`<option ${i===c.goal?'selected':''}>${i}</option>`).join('')}</select></label><label style="display:flex;gap:12px;align-items:center;min-height:44px"><input type="checkbox" id="cr" data-i="cr" ${c.rir?'checked':''}>Registar RIR (repetições em reserva)</label>
  <div><h3 style="margin:8px 0 4px">Os teus dados</h3><p class="mute">${STAT[Store.status()]}</p></div><div class="btns"><button data-a="exp">Exportar cópia</button><button data-a="csv">Exportar CSV</button></div><label class="sec fl" style="margin-top:-8px">Importar cópia<input type="file" id="imp" data-i="imp" accept=".json,application/json"></label>${document.documentElement.dataset.v?`<small>Versão ${document.documentElement.dataset.v}</small>`:''}</div>`]});
async function save(name,data,type){
  if(window.claude?.use){const d=await claude.use('downloads');if(!d){toast('Não é possível exportar aqui');return}try{await d.save({filename:name,data})}catch{toast('A exportação não foi concluída')}return}
  const b=new Blob([data],{type}),file=new File([b],name,{type});
  try{if(navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const newPlan=t=>{const id=uid('p-');Store.put(id,{k:'plan',n:t?t.n:'O meu plano',days:t?t.days.map(d=>({id:uid('d'),n:d.n,...(d.wd!=null?{wd:d.wd}:{}),ex:d.e.map(([e,s])=>planEx(e,s))})):[{id:uid('d'),n:'Treino A',ex:[]}]});setCfg({plan:id,...(t?{goal:t.goal}:{})});return id};
const pmut=(fn,q)=>{const p=Store.get(ui.plan);fn(p);Store.put(ui.plan,p,q)};
const swap=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]]};

// ---------- Ações ----------
const A={
 close,undo(){const u=undo;undo=null;toastEl.hidePopover();u?.()},settings,
 back(){if(route()==='plano'){const p=Store.get(ui.plan);if(p)for(const d of p.days)for(const x of d.ex)if(x.hi<x.lo)x.hi=x.lo;if(p)Store.put(ui.plan,p,true)}location.hash='treinar'},
 resume(){ui.slot='active';location.hash='treino'},
 start(b){const p=plan(),d=p.days.find(d=>d.id===b.dataset.d);if(Store.get('active')){toast('Já tens um treino a decorrer');A.resume();return}if(!d.ex.length){toast('Este dia ainda não tem exercícios');A.editplan({dataset:{p:p.id}});return}begin({n:d.n,plan:p.id,day:d.id,ex:d.ex})},
 free(){if(Store.get('active')){toast('Já tens um treino a decorrer');A.resume();return}begin({})},
 past(){const p=plan();sheet(()=>['Que treino fizeste?',[...(p?p.days.map(d=>`<button class="row" data-a="past2" data-d="${d.id}"><b>${esc(d.n)}</b></button>`):[]),'<button class="row" data-a="past2" data-d=""><b>Treino livre</b></button>'].join('')])},
 past2(b){const p=plan(),d=p?.days.find(d=>d.id===b.dataset.d);closeAll();begin({n:d?d.n:'Treino livre',plan:d?p.id:null,day:d?d.id:null,ex:d?d.ex:[],date:L.add(today(),-1),st:null},'editing')},
 tpl(b){newPlan(TPL[b.dataset.i]);closeAll();toast('Plano criado. Podes editá-lo em Treinar')},
 newplan(){ui.plan=newPlan();closeAll();location.hash='plano'},
 myplans(){sheet(()=>['Os meus planos',plans().map(q=>{const on=cfg().plan===q.id;return`<div class="row"><b class="g">${esc(q.n)}</b>${on?'<small>Ativo</small>':`<button data-a="useplan" data-p="${q.id}">Usar</button>`}<button data-a="editplan" data-p="${q.id}">Editar</button></div>`}).join('')+'<button class="pri go" style="margin-top:14px" data-a="plans">Novo plano</button>'])},
 plans(){sheet(()=>['Novo plano',tplCards()])},
 tpls(){sheet(()=>['Modelos',TPL.map((x,i)=>`<button class="row" data-a="tpl" data-i="${i}"><span class="g"><b>${x.n}</b><small>${x.d}</small></span>${ic('r')}</button>`).join('')])},
 useplan(b){setCfg({plan:b.dataset.p})},editplan(b){ui.plan=b.dataset.p;closeAll();keep();location.hash='plano'},
 more(){ui.lim=(ui.lim||5)+20;render()},allx(){ui.allx=1;render()},
 ok(b){const i=+b.dataset.x,j=+b.dataset.j,s=cur(),q=s.ex[i].sets[j],e=ex(s.ex[i].e);
  if(!q.ok){if(q.w==null){if(e.eq==='Peso corporal')q.w=0;else{$(`#iw${i}-${j}`).focus();toast('Falta a carga');return}}if(!q.r){$(`#ir${i}-${j}`).focus();toast('Faltam as repetições');return}q.at=Date.now()}
  q.ok=!q.ok;ui.fi=q.ok&&s.ex[i].sets.every(z=>z.ok)?null:i;ui.sj=q.ok?null:j;Store.put(slot(),s);navigator.vibrate?.(12)},
 dsel(b){ui.dsel=b.dataset.d;render()},mode(){ui.list=!ui.list;ui.fi=ui.sj=null;keep();render()},fgo(b){ui.fi=+b.dataset.x;ui.sj=null;render()},fset(b){ui.sj=+b.dataset.j;render()},fnext(){ui.fi=ui.sj=null;render()},
 st(b){const{x,j,z,v}=b.dataset,s=cur(),q=s.ex[x].sets[j];setVal(x,j,z,Math.max(0,Math.round(((q[z]||0)+ +v)*100)/100))},
 allok(b){mutate(s=>{const x=s.ex[b.dataset.x],bw=ex(x.e).eq==='Peso corporal';let miss=0;for(const q of x.sets){if(q.w==null&&bw)q.w=0;if(q.w!=null&&q.r)q.ok=true;else miss++}if(miss)toast('Preenche a carga nas séries em falta')})},
 addset(b){mutate(s=>{const x=s.ex[b.dataset.x],l=x.sets.at(-1);ui.sj=null;x.sets.push(l?{w:l.w,r:l.r,t:'N'}:{w:null,r:x.lo,t:'N'})})},
 apply(b){mutate(s=>{const x=s.ex[b.dataset.x],g=L.suggest(histB(x.e,s),x.n||3,x.lo,x.hi,ex(x.e).inc);for(const q of x.sets)if(heavy(q,g)){q.r=g.k==='hold'&&(q.w||0)===g.w?Math.max(q.r||0,g.r):g.r;q.w=g.w}})},
 ty(b){const i=+b.dataset.x,j=+b.dataset.j;A.ty2=c=>{close();mutate(s=>{s.ex[i].sets[j].t=c.dataset.t})};A.sdel=()=>{close();mutate(s=>{ui.fi=i;ui.sj=null;s.ex[i].sets.splice(j,1)})};sheet(()=>[`Série ${j+1}`,Object.entries(TY).map(([k,l])=>`<button class="row" data-a="ty2" data-t="${k}"><span class="g"><b>${l}</b>${k==='A'?'<small>Não conta para volume nem recordes</small>':''}</span></button>`).join('')+'<button class="row bad" data-a="sdel"><b>Eliminar série</b></button>'])},
 xmenu(b){const s=cur(),fo=b.dataset.x==='-1',i=fo?+$('.st .cur').dataset.x:+b.dataset.x,sj=fo&&$('.foot [data-a=ok]')?.dataset.j,n=s.ex.length,e=s.ex[i].e;A.xm=c=>{const k=c.dataset.k;close();
   if(k==='ty')A.ty({dataset:{x:i,j:sj}});else if(k==='add')A.addex();else if(k==='li')A.mode();else if(k==='fin')A.finish();else if(k==='sw')picker('Substituir por',id=>mutate(s=>{const p=planEx(id,s.ex[i].sets.length||3);s.ex[i]=mkEx(p,s)}));
   else if(k==='h')exh(e);else mutate(s=>{ui.fi=k==='u'?i-1:k==='d'?i+1:k==='r'?null:i;ui.sj=null;if(k==='u')swap(s.ex,i,i-1);if(k==='d')swap(s.ex,i,i+1);if(k==='n')s.ex[i].nt=1;if(k==='r'){const old=structuredClone(s.ex[i]);s.ex.splice(i,1);toast('Exercício removido',()=>mutate(s=>{s.ex.splice(i,0,old)}))}})};
  sheet(()=>[sn(ex(e)),[...(fo&&sj!=null?[['ty','Tipo de série']]:[]),['sw','Substituir exercício'],['n','Escrever nota'],['h','Ver evolução'],...(i?[['u','Mover para cima']]:[]),...(i<n-1?[['d','Mover para baixo']]:[]),...(fo?[['add','Adicionar exercício'],['li','Ver treino em lista'],['fin','Terminar treino']]:[]),['r','Remover do treino']].map(([k,l])=>`<button class="row ${k==='r'?'bad':''}" data-a="xm" data-k="${k}"><b>${l}</b></button>`).join('')])},
 addex(){picker('Adicionar exercício',id=>{mutate(s=>{s.ex.push(mkEx(planEx(id),s));ui.fi=s.ex.length-1;ui.sj=null});$('.xb:last-of-type')?.scrollIntoView({block:'start'})})},
 discard(){const sl=slot();ask('Descartar?',sl==='editing'?'As alterações a este registo perdem-se.':'As séries registadas neste treino perdem-se.','Descartar',()=>{const o=Store.get(sl);Store.del(sl);ui.slot='active';location.hash='treinar';toast('Descartado',()=>{Store.put(sl,o);ui.slot=sl;location.hash='treino'})})},
 finish(){const s=cur(),sl=slot(),all=s.ex.flatMap(x=>x.sets),ok=all.filter(q=>q.ok).length;if(!ok){toast('Marca pelo menos uma série como feita');return}
  const go=()=>{const at=all.filter(q=>q.ok&&q.at).map(q=>q.at),id=s.edit||uid('s-'),o={k:'sess',n:s.n.trim()||'Treino',date:s.date,st:s.st,mn:s.edit?s.mn:s.st&&at.length?Math.max(1,Math.round((Math.max(...at)-s.st)/6e4)):null,plan:s.plan,day:s.day,note:s.note,ex:s.ex.map(x=>({e:x.e,n:x.n,lo:x.lo,hi:x.hi,note:x.note,sets:x.sets.filter(q=>q.ok).map(({at,...q})=>q)})).filter(x=>x.sets.length)};
   const before=sess().filter(z=>z.id!==id&&z.date<=s.date),pr=[...new Set(o.ex.map(x=>x.e))].map(e=>[e,L.records(L.hist(before,e),L.hist([{id,...o}],e)[0]||{w:0,e:0,r:0})]).filter(x=>x[1].length);
   Store.del(sl);Store.put(id,o);ui.slot='active';hold=true;location.hash='treinar';view(id,pr,true)};
  ok<all.length?ask('Terminar treino?',`${pl(all.length-ok,'série não está marcada e não fica guardada','séries não estão marcadas e não ficam guardadas')}.`,'Terminar',go):go()},
 sess(b){view(b.dataset.s)},how(b){how(b.dataset.e);mv=0},exh(b){exh(b.dataset.e)},met(b){met=b.dataset.k;paint()},mv(b){mv=1;b.className='mv '+(b.classList.contains('a')?'b':'a')},
 pick(b){const f0=pick,id=b.dataset.e;pick=null;closeAll();f0(id)},newex(b){exSheet(b.dataset.e)},
 fm(b){flt.m=b.dataset.m;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));list(b)},
 habit(b){habitSheet(b.dataset.h)},hsug(b){const h=HAB[b.dataset.i];Store.put(uid('h-'),{k:'habit',wd:[],start:today(),ord:Date.now(),...h,...(h.auto?{x:cfg().goal}:{})})},tick(b){toggleHabit(b.dataset.h,b.dataset.d)},
 hm(b){ui.hm=mshift(ui.hm||today().slice(0,7),+b.dataset.n);render()},pm(b){ui.pm=mshift(ui.pm||today().slice(0,7),+b.dataset.n);render()},pw(b){ui.pw=L.add(ui.pw||L.monday(today()),+b.dataset.n);render()},
 padd(b){const i=+b.dataset.d;picker('Adicionar exercício',id=>pmut(p=>{p.days[i].ex.push(planEx(id))}))},
 pmenu(b){const i=+b.dataset.d,j=+b.dataset.j,L0=Store.get(ui.plan).days[i].ex,n=L0.length,e=ex(L0[j].e);A.pm2=c=>{const k=c.dataset.k;close();if(k==='sw')picker('Substituir por',id=>pmut(p=>{const o=p.days[i].ex[j];p.days[i].ex[j]={...planEx(id),sets:o.sets}}));else if(k==='r')A.prm({dataset:{d:i,j}});else pmut(p=>swap(p.days[i].ex,j,k==='u'?j-1:j+1))};
  sheet(()=>[sn(e),[['sw','Substituir exercício'],...(j?[['u','Mover para cima']]:[]),...(j<n-1?[['d','Mover para baixo']]:[]),['r','Remover do dia']].map(([k,l])=>`<button class="row ${k==='r'?'bad':''}" data-a="pm2" data-k="${k}"><b>${l}</b></button>`).join('')])},
 prm(b){const o=Store.get(ui.plan),k=ui.plan;pmut(p=>{p.days[b.dataset.d].ex.splice(b.dataset.j,1)});toast('Exercício removido',()=>Store.put(k,o))},
 dadd(){pmut(p=>{p.days.push({id:uid('d'),n:'Treino '+String.fromCharCode(65+p.days.length%26),ex:[]})})},
 dmenu(b){const i=+b.dataset.d,n=Store.get(ui.plan).days.length;A.dm=c=>{const k=c.dataset.k,o=Store.get(ui.plan),pid=ui.plan;close();pmut(p=>{if(k==='u')swap(p.days,i,i-1);if(k==='d')swap(p.days,i,i+1);if(k==='c')p.days.splice(i+1,0,{...structuredClone(p.days[i]),wd:null,id:uid('d'),n:p.days[i].n+' (cópia)'});if(k==='r')p.days.splice(i,1)});if(k==='r')toast('Dia removido',()=>Store.put(pid,o))};sheet(()=>[`Dia ${i+1}`,[['c','Duplicar dia'],...(i?[['u','Mover para cima']]:[]),...(i<n-1?[['d','Mover para baixo']]:[]),...(n>1?[['r','Remover dia']]:[])].map(([k,l])=>`<button class="row" data-a="dm" data-k="${k}"><b>${l}</b></button>`).join('')])},
 pdel(){const id=ui.plan;location.hash='treinar';remove(id,'Plano apagado. O histórico mantém-se')},
 exp(){save('treinos-habitos-'+today()+'.json',JSON.stringify({app:'treinos-habitos',v:1,docs:Store.dump()}),'application/json')},
 csv(){const q=s=>'"'+String(s??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';save('series-'+today()+'.csv','\ufeff'+['Data;Treino;Exercício;Músculo;Série;Tipo;Kg;Reps;RIR',...sess().flatMap(s=>s.ex.flatMap(x=>x.sets.map((z,i)=>[s.date,q(s.n),q(ex(x.e).n),q(ex(x.e).m),i+1,TY[z.t],String(z.w??'').replace('.',','),z.r,z.i??''].join(';'))))].join('\r\n'),'text/csv')},
};
const view=(id,pr,fin)=>{A.sedit=()=>{const s=Store.get(id);if(Store.get('editing')){toast('Tens outro registo por guardar')}else Store.put('editing',{...s,k:'editing',edit:id});ui.slot='editing';closeAll();location.hash='treino'};A.sdelete=()=>{closeAll();remove(id,'Treino apagado')};
 sheet(()=>{const s=Store.get(id);if(!s)return['Treino','<p>Este treino foi apagado.</p>'];const w=s.ex.flatMap(L.work);return[fin?'Treino guardado':s.n,`<p class="mute">${fin?esc(s.n)+', ':''}${fd(s.date,{weekday:'long',day:'numeric',month:'long'})}</p><div class="kp" style="margin:12px 0"><div><span class="num">${w.length}</span><small>séries</small></div><div><span class="num">${nf.format(Math.round(vol(s)))}</span><small>kg</small></div><div><span class="num">${s.mn??s.ex.length}</span><small>${s.mn?'min':'exercícios'}</small></div></div>
 ${pr?.length?`<h3 class="new" style="margin:16px 0 4px">${pr.length===1?'Novo recorde':'Novos recordes'}</h3>${pr.map(([e,r])=>`<div class="row"><b class="g">${esc(ex(e).n)}</b><span>${r.map(([k,v])=>k==='w'?f(v)+' kg':k==='e'?'1RM est. '+n1.format(v)+' kg':v+(ex(e).t?' s':' reps')).join(', ')}</span></div>`).join('')}<div style="height:14px"></div>`:''}
 ${s.ex.map(x=>`<div class="row"><span class="g"><b>${esc(ex(x.e).n)}</b><small>${esc(x.sets.map(q=>(q.t==='N'?'':q.t+' ')+setTxt(q,ex(x.e))+(q.i!=null?' RIR '+q.i:'')).join(', '))}</small>${x.note?`<small>Nota: ${esc(x.note)}</small>`:''}</span></div>`).join('')}${s.note?`<p style="margin-top:12px">${esc(s.note)}</p>`:''}<div class="btns" style="margin-top:16px">${fin?'<button class="pri" data-a="close">Concluir</button>':''}<button data-a="sedit">Editar</button>${fin?'':'<button class="bad" data-a="sdelete">Apagar</button>'}</div>`]})};
const list=el=>{const r=el.closest('.lib');$('#exl',r).innerHTML=exRows(r.dataset.pick)};

// ---------- Campos ----------
// Uma carga nova passa para as séries seguintes que ainda tinham o mesmo valor
const setVal=(x,j,z,v,src0)=>mutate(s=>{const S=s.ex[x].sets,o=S[j][z]??null,show=(k)=>{const el=$(`#i${z}${x}-${k}`);if(el&&el!==src0)el.value=v==null?'':String(v).replace('.',',')};S[j][z]=v;show(j);const chip=k=>{const el=!ui.list&&$('#fc'+k);if(el)el.textContent=(S[k].w?val(S[k].w)+' × ':'')+(S[k].r??'–')};
  if(z==='w')for(let k=+j+1;k<S.length;k++){if(S[k].ok||(S[k].w??null)!==o)break;S[k].w=v;show(k);chip(k)}chip(+j);const rl=$('#rl');if(rl)rl.textContent=realTxt(ex(s.ex[x].e),S[j].w);const el=$(`#i${z}${x}-${j}`);el?.classList.toggle('lg',el.closest('.pan')&&el.value.length>3)},1);
const I={
 q(t,ev){if(ev==='input'){flt.q=t.value;list(t)}},feq(t){flt.eq=t.value;list(t)},
 sn(t){mutate(s=>{s.n=t.value},1)},sno(t){mutate(s=>{s.note=t.value},1)},xn(t){mutate(s=>{s.ex[t.dataset.x].note=t.value},1)},
 sd(t,ev){if(ev==='change'&&t.value&&t.value<=today())mutate(s=>{s.date=t.value})},
 set(t){const{x,j,z}=t.dataset;let v=t.value.trim()===''?null:num(t.value);if(v!=null&&z!=='w')v=Math.round(v);setVal(x,j,z,v,t)},
 pn(t){pmut(p=>{p.n=t.value||'Plano'},1)},dn(t){pmut(p=>{p.days[t.dataset.d].n=t.value||'Treino'},1)},
 dw(t,ev){if(ev==='change')pmut(p=>{const d=p.days[t.dataset.d];if(t.value==='')delete d.wd;else d.wd=+t.value},1)},
 pe(t){const v=Math.round(num(t.value)||0),{d,j,k}=t.dataset;if(v>=1)pmut(p=>{p.days[d].ex[j][k]=Math.min(v,k==='sets'?15:600)},1)},
 hf(t,ev){if(ev==='change')A.hf()},ov(t,ev){if(ev!=='change')return;const v=t.value.trim();if(v&&!ytId(v)){toast('O link tem de começar por https://');return}Store.put('o-'+t.dataset.e,{...Store.get('o-'+t.dataset.e),k:'ov',v});paint()},ort(t,ev){if(ev==='change')Store.put('o-'+t.dataset.e,{...Store.get('o-'+t.dataset.e),k:'ov',rt:+t.value})},oi(t,ev){if(ev!=='change')return;const n=num(t.value);if(!n){toast('Escreve um valor acima de zero');return}Store.put('o-'+t.dataset.e,{...Store.get('o-'+t.dataset.e),k:'ov',inc:n})},
 cg(t,ev){if(ev==='change')setCfg({goal:+t.value})},cr(t,ev){if(ev==='change')setCfg({rir:t.checked})},
 async imp(t,ev){if(ev!=='change'||!t.files[0])return;try{const o=JSON.parse(await t.files[0].text());if(o.app!=='treinos-habitos'||!o.docs)throw 0;ask('Importar cópia?','Os registos da cópia juntam-se aos atuais. Os que já existem aqui ficam com a versão da cópia.','Importar',()=>{Store.restore(o.docs);closeAll();toast('Cópia importada')})}catch{toast('Este ficheiro não é uma cópia desta app')}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const c=document.activeElement;if(c!==b&&c?.matches?.('main input,main textarea'))c.blur();A[b.dataset.a]?.(b)});
for(const ev of['input','change'])document.addEventListener(ev,e=>{const t=e.target;if(t.dataset?.i)I[t.dataset.i]?.(t,ev)});
document.addEventListener('focusin',e=>{if(e.target.matches('.set input'))setTimeout(()=>{try{e.target.select()}catch{}},0)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches?.('.set input'))e.target.blur()});

// ---------- Navegação ----------
let ui={};try{ui=JSON.parse(Store.ls.get('ui')||'{}')}catch{}
const keep=()=>Store.ls.set('ui',JSON.stringify({slot:ui.slot,plan:ui.plan,list:ui.list}));
const TABS=[['hoje','Hoje'],['treinar','Treinar'],['progresso','Progresso'],['habitos','Hábitos'],['exercicios','Exercícios']];
const route=()=>V[location.hash.slice(1)]?location.hash.slice(1):'hoje';
let last=null,late=false,hold=false;
function render(){
  const r=route(),y=scrollY,g=$('#hgrid')?.scrollLeft,fid=main.contains(document.activeElement)&&document.activeElement.id,ch=r!==last;
  main.innerHTML=V[r]();document.body.classList.toggle('full',r==='treino'||r==='plano');
  $('#tabs').innerHTML=TABS.map(([k,l])=>`<a href="#${k}" ${k===r?'aria-current="page"':''} aria-label="${l}">${ic(k)}<span>${l}</span></a>`).join('');
  if(ch){scrollTo(0,0);last=r;keep()}else{scrollTo(0,y);if(fid)document.getElementById(fid)?.focus({preventScroll:true})}
  const G=$('#hgrid');if(G)G.scrollLeft=g??Math.max(0,($('#now')?.offsetLeft||0)-G.clientWidth+48);
}
Store.sub(()=>{const a=document.activeElement;
  if(a?.matches?.('main input,main textarea')){if(!late){late=true;a.addEventListener('blur',()=>setTimeout(()=>{late=false;render()},80),{once:true})}}else render();
  if(dlg.open&&stack.length&&!dlg.contains(document.activeElement?.closest?.('input,select,textarea')))paint()});
addEventListener('hashchange',()=>{if(hold)hold=false;else closeAll();ui.lim=0;ui.fi=ui.sj=null;ui.hm=ui.pm=ui.pw=null;render()});
let day=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&day!==today()){day=today();render()}});
addEventListener('claude:export',e=>{if(route()==='treinar')e.detail.setRows('#hist',[...sess()].reverse().map(s=>({Data:s.date,Treino:s.n,'Séries':s.ex.map(x=>ex(x.e).n+': '+x.sets.map(q=>setTxt(q,ex(x.e))).join(', ')).join(' | ')})))});
window.repaint=render;render();Store.cloud();
// Versão instalada: procura atualizações ao abrir e sempre que a app volta ao ecrã
if(document.documentElement.dataset.pwa&&'serviceWorker'in navigator){
  const sw=navigator.serviceWorker;let had=!!sw.controller;navigator.storage?.persist?.();
  sw.addEventListener('controllerchange',()=>{if(had)toast('Nova versão pronta',()=>location.reload(),'Atualizar');had=true});
  sw.register('sw.js',{updateViaCache:'none'}).then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})).catch(()=>{});
}
}
