{
// ================= 基本工具 =================
const KEY='nailShop_v1';
const $=id=>document.getElementById(id);
const rand=a=>a[Math.floor(Math.random()*a.length)];
const rint=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const money=n=>'NT$'+Math.round(n).toLocaleString();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tw=a=>a.map(t=>TW[t]||t).join('、');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const STEPS=[['greet','迎賓'],['check','看指甲'],['prep','前置'],['design','設計'],['cure','照燈檢查'],['care','保養'],['pay','結帳']];
const FAST=()=>!!S.fast;
const PER_MONTH=30,RENT=25000;

const newMonth=()=>({rev:0,cost:{rent:0,util:0,mat:0,repair:0,equip:0,stock:0},visitors:[],newC:0,retC:0,sats:[],good:0,bad:0,lim:[0,0,0],svc:0,noshow:0,deposit:0});
const freshS=()=>{
 const eq={},cond={};EQUIP.forEach(e=>{eq[e.id]=0;cond[e.id]=rint(45,70)});
 return{store:'',day:1,cash:30000,rep:50,xp:0,followers:120,phase:'setup',
  own:ALL.filter(x=>x.kind==='c'?FAMILIES.find(f=>f.id===x.fam).price===0:!x.p).map(x=>x.n),
  eq,cond,broken:{},roster:[],nid:1,feed:[],hist:[],limited:[],limDraft:0,m:newMonth(),
  today:null,best:null,streak:0,artist:{name:'',hair:'#3a2620',hs:'bun',skin:'#f1cdb6',uni:'#c58aa0',pers:['溫柔','細心'],spec:'甜美可愛',acc:['band'],accC:'#e8899c'}}};
let S;try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}
if(!S||!S.eq)S=freshS();
function migrate(){
if(!S.st)S.st={served:0,rev:0,hi90:0,hi100:0,fests:0,gameBest:0,choreDays:0};if(!S.ach)S.ach=[];if(!S.fq)S.fq={};
if(!S.look)S.look={wall:'pink',floor:'wood',awn:'pink',poster:'none',deco:[]};if(!S.lookOwn)S.lookOwn=['wall:pink','floor:wood','awn:pink','poster:none'];
EQUIP.forEach(e=>{if(S.eq[e.id]==null)S.eq[e.id]=0;if(S.cond[e.id]==null)S.cond[e.id]=100});
if(!S.artist)S.artist=freshS().artist;
if(!S.travel)S.travel={wish:null,been:{},souv:[],insp:null};
if(!S.nameFix2){S.nameFix2=1;(S.roster||[]).forEach(c=>{if(c.story)return;if(/^[\u4e00-\u9fff]{3}$/.test(c.name)||/^[A-Za-z]+ [\u4e00-\u9fff]$/.test(c.name)){let n,k=0;do{n=Math.random()<.55?rand(NICK):rand(CN_NICK.filter(x=>x.length<=2))}while(S.roster.some(x=>x.name===n)&&k++<30);c.name=n}})}
if(!S.stories)S.stories={};
if(!Array.isArray(S.artist.pers))S.artist.pers=[S.artist.pers||'溫柔'];
if(!S.artist.acc){S.artist.acc=[];S.artist.accC='#e8899c'}
}
migrate();
const HP=n=>S.artist.pers.includes(n),ASP=()=>A_SPEC.find(x=>x.n===S.artist.spec)||A_SPEC[0];
const maxQ=()=>Math.max(1,3+(HP('健談')?1:0)-(HP('安靜')?1:0)-(HP('內向')?1:0));
const spdM=()=>(HP('手速快')?.8:1)*(HP('暴躁')||HP('沒耐性')?.85:1)*(S.today&&S.today.caf?.93:1)*(S.today&&S.today.needs&&S.today.needs.food>80?1.12:1);
let cloudT=null,cloudReady=false;
const save=()=>{S._t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(cloudReady){clearTimeout(cloudT);cloudT=setTimeout(cloudSave,2500)}};
async function cloudRef(){try{const db=await getDB();if(!db||!usr)return null;const id=await usr.id();if(!id)return null;return db.doc('data/users/'+id+'/game')}catch(e){return null}}
async function cloudSave(){try{const r=await cloudRef();if(!r)return;await r.set({t:S._t||Date.now(),v:1,s:JSON.stringify(S)});setCloud('☁️ 已存檔')}catch(e){setCloud('⚠ 雲端存檔失敗，進度先存在這台裝置')}}
function setCloud(t){const el=document.getElementById('cloudSt');if(el)el.textContent=t}
async function cloudLoad(tries){tries=tries||0;setCloud('☁️ 連線中…');const r=await cloudRef();if(!r){setCloud(tries?'':'');return}
 let snap;try{snap=await r.get()}catch(e){if(tries<3)return setTimeout(()=>cloudLoad(tries+1),3000);setCloud('⚠ 雲端讀取失敗，進度先存在這台裝置');return}
 if(snap.metadata&&snap.metadata.fromCache&&tries<3)return setTimeout(()=>cloudLoad(tries+1),2500);
 const d=snap.exists?snap.data():null;
 if(d&&d.s&&(d.t||0)>(S._t||0)){try{const N=JSON.parse(d.s);if(N&&N.eq){S=N;migrate();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}close();render();toast(`☁️ 已載回你的進度：第 ${S.day} 天`)}}catch(e){}}
 cloudReady=true;setCloud('☁️ 自動存檔中');
 if(!d||(d.t||0)<(S._t||0))cloudSave()}
window.addEventListener('pagehide',()=>{if(cloudReady){clearTimeout(cloudT);cloudSave()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cloudReady){clearTimeout(cloudT);cloudSave()}});
const owned=k=>ALL.filter(x=>x.kind===k&&S.own.includes(x.n)).map(x=>x.n);
const eff=(id,key,def)=>{const v=EQ(id).tiers[S.eq[id]][2][key];return v==null?def:v};
const hm=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(Math.round(m)%60).padStart(2,'0')}`;
const OPEN_T=660,CLOSE_T=1260;
const STEP_MIN={greet:5,check:10,prep:30,cure:20,care:15,pay:10};
const STEP_TXT={greet:'迎賓、換鞋、洗手',check:'看甲況、討論',prep:'卸甲、修型、處理甲面',design:'上色、做造型',cure:'照燈、檢查修整',care:'指緣油、按摩保養',pay:'結帳、送客'};
function advStep(from,to){const T=S.today,v=T&&T.cur;if(!v||!T.clock)return;
 {const want=MUSIC_MAP[v.ans&&v.ans.music];v.mSteps=(v.mSteps||0)+1;if(S.music&&BGM.on){if(want===S.station)v.mHit=(v.mHit||0)+1;else if(['rock','edm'].includes(S.station)&&['chill','jazz'].includes(want))v.mBad=(v.mBad||0)+1}}let m=STEP_MIN[from]||0;
 if(from==='prep'&&v.cond&&v.cond.old)m+=15;
 if(from==='design'){const N=v.nails||[];m=Math.round((50+N.reduce((a,n)=>a+DS(n).length*3+n.h.length*4+n.o.length*1.5+(n.draw&&n.draw.length?6:0),0))*spdM());m=clamp(m,40,95);v._dsgFrom=T.clock}
 if(from==='care'&&v.skipCare)m=0;
 if(m>0){T._tl={from:T.clock,to:T.clock+m,txt:STEP_TXT[from]||''}}
 T.clock+=m;if(['check','prep','design','cure'].includes(from))setTimeout(maybeIncident,600)}
const calMonth=()=>((6+Math.floor((S.day-1)/PER_MONTH))%12)+1;
const dom=()=>(S.day-1)%PER_MONTH+1;
const hot=()=>[5,6,7,8,9].includes(calMonth());
function lvInfo(){let lv=1,x=S.xp,need=600;while(x>=need){x-=need;lv++;need=600+lv*250}return{lv,cur:x,need}}
let tt;function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
const modal=$('modal'),sheet=$('sheet');
const open=h=>{sheet.innerHTML=h;modal.classList.add('on');sheet.scrollTop=0},close=()=>modal.classList.remove('on');
modal.addEventListener('click',e=>{if(e.target===modal)close()});

// ================= 客人 =================
const CN2=CN_NICK.filter(n=>!/^[\u4e00-\u9fff]{3,}$/.test(n));const genNick=()=>Math.random()<.55?rand(NICK):rand(CN2);
function newRosterCust(){
 const sn=rand(SURNAMES);
 let name;for(let k=0;k<40;k++){name=genNick();if(k>25)name=rand(NICK)+' '+rand('ABCDEFGHJKLMNPRSTWY'.split(''))+'.';if(!S.roster.some(c=>c.name===name))break}
 const r=Math.random();
 const c={id:S.nid++,name,skin:rand(SKINS),hair:rand(HAIRS),shirt:rand(['#f7c6cf','#c7dff0','#fbe3a8','#cfe8c5','#e2d1f0','#f9d3b4']),
  pi:rint(0,PERSONAS.length-1),ji:rint(0,JOBS.length-1),visits:0,lastSat:null,known:{},notes:[],booked:null,
  trait:r<.06?'bargain':r<.11?'picky':r<.15?'late':r<.19?'phone':null,seed:rint(1,1e6)};
 c.shape=Math.random()<.65?PERSONAS[c.pi].shape:rand(SHAPES);c.shapeAny=Math.random()<.2;
 S.roster.push(c);return c;
}
function buildQueue(){
 const n=clamp(3+(S.rep>75?1:0)-(S.rep<30?1:0)+(S.today.postBoost?1:0)+(S.today.walkin?1:0)+(eff('display','draw',0)>=2&&Math.random()<.4?1:0)+(Math.random()<(eff('sign','draw',0)+eff('reno','draw',0))*.12?1:0)+(Math.random()<S.limited.length*.08?1:0),2,4);
 const n2=n>3?(Math.random()<.25?4:3):n;if(n2===4)setTimeout(()=>toast('📅 今天多一位客人，可能要加班喔'),1600);
 const q=[];
 S.roster.filter(c=>c.booked===S.day).forEach(c=>{if(q.length<n2)q.push(c.id)});
 const ref=S.roster.find(c=>c.visits>=3&&(c.lastSat||0)>=85&&!c.referred&&Math.random()<.35);
 if(ref&&q.length<n2){ref.referred=1;const f=newRosterCust();f.refBy=ref.id;q.push(f.id);S.today.story=`👭 熟客 ${ref.name} 今天介紹朋友來！`}
 if((S.today.forceInflu||(S.day>3&&Math.random()<.07))&&q.length<n2){S.today.forceInflu=0;const f=newRosterCust();f.influ=rint(8,60)*1000;f.trait=null;q.splice(rint(0,q.length),0,f.id);S.today.story=(S.today.story?S.today.story+'　':'')+`📸 聽說今天有網紅要來！`}
 while(q.length<n2){
  const pool=S.roster.filter(c=>!q.includes(c.id)&&c.visits>0&&c.booked!==S.day&&(c.lastSat||0)>=55&&S.day-(c.lastDay||0)>=7);
  const retP=Math.min(.55,.15+S.roster.length/160);
  if(pool.length&&Math.random()<retP){const w=pool.map(c=>(c.lastSat||50)-40);let t=Math.random()*w.reduce((a,b)=>a+b,0);let pick=pool[0];for(let i=0;i<pool.length;i++){t-=w[i];if(t<=0){pick=pool[i];break}}q.push(pick.id)}
  else q.push(newRosterCust().id);
 }
 return q;
}
const getC=id=>S.roster.find(c=>c.id===id);
function makeVisit(c){
 const P=PERSONAS[c.pi],J=JOBS[c.ji];
 const LN=S.limited.length,types=LN?[['spec',.2],['wish',.15],['free',.65-.06*LN],['monthly',.06*LN]]:[['spec',.25],['wish',.2],['free',.55]];
 let r=Math.random(),type='spec';for(const[t,w]of types){if(r<w){type=t;break}r-=w}
 const v={cid:c.id,type,asked:[],ans:{},flags:{},prep:{},care:{},ev:{},budget:Math.round(P.budget[0]+Math.random()*(P.budget[1]-P.budget[0])),needToilet:Math.random()<.3,
  plan:type==='free'?rand(PLANS):{s:'就想說來換個指甲～',t:[]},greet:rand(GREET)};
 if(c.known.shape&&!c.shapeAny)v.shape=c.shape;
 if(c.story&&S.stories[c.story]&&!S.stories[c.story].done){const ST=STORIES.find(x=>x.id===c.story),ch=S.stories[c.story].ch;v.story={id:c.story,ch};v.greet=ST.ch[ch].t;if(v.type==='monthly')v.type='wish'}
 v.prep={shape:true,buff:true};
 v.cond={old:Math.random()<(c.visits?.75:.45)?rand(COLORS).h:null,cut:Math.random()<.5,thin:Math.random()<.2};
 if(type==='spec'){const col=rand(owned('c')),dd=rand(owned('d')),H=owned('h'),O=owned('o');
  v.target=Array.from({length:5},()=>({c:col,d:dd,ds:dd==='單色'?[]:[dd],h:[],o:[]}));v.text=`我要「${col}」的${dd}！`;const r2=Math.random();
  if(r2<.3&&O.length){const ov=rand(O);v.target[3].o=[ov];v.text+=` 無名指加上${ov}`}
  else if(r2<.5&&H.length){const hd=rand(H);v.target[3].h=[hd];v.text+=` 無名指加${hd}`}
  else if(r2<.75){const ad=rand(owned('d').filter(x=>x!==dd)||[dd]),ac=Math.random()<.4?rand(owned('c')):col;v.target[3]={c:ac,d:ad||dd,ds:(ad||dd)==='單色'?[]:[ad||dd],h:[],o:[]};v.text+=` 無名指換成${ac===col?'':'「'+ac+'」'}${ad}`}
  else v.text+=' 五指一樣就好';}
 else if(type==='wish'){const ok=WISHES.filter(x=>owned('c').filter(n=>I(n).t.some(t=>x.t.includes(t))).length>=3);v.wish=rand(ok);v.text=v.wish.s}
 else if(type==='free')v.text=rand(['交給你了！','你看我適合什麼～','自由發揮吧','相信你的美感']);
 else{const w=S.limited.map(l=>{const det=l.nails.reduce((a,n)=>a+DS(n).length+n.h.length+n.o.length*.5,0);return(2+det)/(l.price/1000)});
  let t=Math.random()*w.reduce((a,b)=>a+b,0),i=0;for(;i<S.limited.length-1;i++){t-=w[i];if(t<=0)break}
  v.lim=i;v.target=S.limited[i].nails.map(n=>({c:n.c,d:n.d,ds:DS(n),h:n.h.slice(),o:n.o.slice()}));v.text=`我想做本月限定款「${S.limited[i].name}」！`}
 {const FE=festOf(S);if(FE&&Math.random()<.45){v.festWant=FE.id;v.text=(v.text?v.text+'　':'')+`🎉 ${FE.want}`}}
 v.ans={job:J.say,plan:v.plan.s,budget:`大概 ${money(v.budget)} 以內`,shape:`喜歡${c.shape}的`,style:rand(P.style),music:rand(P.music),hobby:rand(P.hobby)};
 return v;
}

// ================= 每日流程 =================
const TASKS=[
 {id:'open',t:'開門、開燈、打開招牌',req:1,where:'點窗戶'},
 {id:'ac',t:'打開冷氣',req:1,where:'點冷氣'},
 {id:'air',t:'打開空氣清淨機',req:0,where:'點清淨機',need:()=>S.eq.air>0},
 {id:'steril',t:'消毒今天要用的工具',req:0,hint:'沒消毒容易被客訴衛生',where:'點櫃子上的消毒設備'},
 {id:'line',t:'查看 LINE 今日預約',req:1,where:'點桌上的手機'},
 {id:'post',t:'發文招攬客人',req:0,hint:'增加粉絲，明天客人變多',where:'點環形補光燈'},
 {id:'dm',t:'回覆私訊詢問',req:0,hint:'有機會多一位臨時客',where:'點桌上的手機'},
 {id:'check',t:'巡一下設備狀況',req:0,hint:'提早發現快壞的設備',where:'點凝膠燈那一區'}
];
function startDay(){
 if(S.sickDays>0){return sickDay()}
 if(S.trip&&S.trip.left>0){return tripDay()}
 S.today={tasks:{},events:[],postBoost:S.nextPostBoost||0,walkin:0,qi:0,queue:null,earn:0,costs:0,results:[],sterilized:false,dayM:genMissions()};
 S.nextPostBoost=0;
 storyTick();{const TM=S.tmrw;if(TM&&TM.day===S.day)applyTeaser(TM.k);S.tmrw=null}
 {const FE=festOf(S);if(FE&&gameMD(S).d===FE.d1)setTimeout(()=>toast(`${FE.ic} ${FE.n}開始了！限定素材上架，點「🎉 活動」看任務`),900);else if(FE&&!S.today.festToast){setTimeout(()=>toast(`${FE.ic} ${FE.n}活動進行中`),900)}}
 // 設備耗損與故障
 EQUIP.forEach(e=>{const w=eff(e.id,'wear',1);if(!w)return;S.cond[e.id]=clamp(S.cond[e.id]-w*(0.6+Math.random()*.8),0,100);
  if(!S.broken[e.id]&&S.cond[e.id]<30&&Math.random()<.35)S.broken[e.id]=1});
 Object.keys(S.broken).forEach(id=>{if(S.broken[id])S.today.events.push({kind:'broken',id})});
 if(Math.random()<.12)S.today.events.push({kind:'supply'});
 S.phase='morning';save();render();
}
const BROKEN_TXT={lamp:'凝膠燈有一排燈珠不亮了，照燈會照不乾',drill:'磨甲機轉速忽快忽慢，還有怪聲',desklamp:'檯燈一直閃，看細節很吃力',desk:'美甲桌桌腳鬆了，一直晃',chair:'客人椅子坐墊破了一個洞',cabinet:'收納櫃層板塌了，東西倒一地',steril:'消毒設備不會亮了',display:'展示品掉了好幾片',ac:'冷氣不冷了，還一直滴水',air:'空氣清淨機濾網該換了，一直嗶嗶叫',sign:'招牌燈有一半不亮了',drink:'咖啡機漏水，今天不能用',audio:'喇叭一直雜訊沙沙響',brush:'筆刷毛分岔了，線條畫不直',dust:'集塵機吸力變超弱',reno:'牆面有點脫漆'};
function repairCost(id){return Math.max(600,Math.round((EQ(id).tiers[Math.min(S.eq[id]+1,EQ(id).tiers.length-1)][1]||3000)*.18))}

// ================= 每日任務 =================
const MPOOL=[{id:'hi90',t:'一位客人滿意度 90 以上',g:1,r:800},{id:'nobad',t:'今天零負評',g:1,r:600},{id:'rebook',t:'成功邀約 2 位下次預約',g:2,r:700},
 {id:'job',t:'聊天問出 2 位客人的工作',g:2,r:500},{id:'upsell',t:'單筆消費超過 NT$1,500',g:1,r:600},{id:'care',t:'幫 3 位客人做完整保養',g:3,r:500},{id:'regular',t:'服務 1 位熟客',g:1,r:400},{id:'lunch',t:'14:00 前吃到午餐',g:1,r:400},{id:'hydrate',t:'今天喝水 4 次',g:4,r:300}];
function genMissions(){return MPOOL.slice().sort(()=>Math.random()-.5).slice(0,3).map(m=>({id:m.id,p:0,done:0}))}
function bump(id,n){const m=S.today.dayM.find(x=>x.id===id);if(!m||m.done)return;m.p+=n||1;const d=MPOOL.find(x=>x.id===id);if(m.p>=d.g){m.done=1;S.cash+=d.r;S.today.earn+=d.r;setTimeout(()=>toast(`🎯 任務完成：${d.t}　+${money(d.r)}`),500)}}

// ================= 設計器 =================
let D={nails:[],sel:[1,1,1,1,1],fam:'nude',idp:'h'};
const blank=sh=>({c:null,d:null,h:[],o:[],sh});
function designerHTML(){
 const fams=FAMILIES.filter(f=>owned('c').some(n=>I(n).fam===f.id));
 if(!fams.some(f=>f.id===D.fam))D.fam=fams[0].id;
 const icon=(it,id)=>`<svg viewBox="0 0 24 32">${nailArt(id,4,3,16,24,'#e8899c',it.kind==='d'?it.n:'單色',it.kind==='h'?[it.n]:[],it.kind==='o'?[it.n]:[])}</svg>`;
 const RQ=S.phase==='serve'&&S.step==='design'&&S.today&&S.today.cur;
 const STG=`<div class="stage">${RQ?reqbarHTML()+`<div id="quote">${quoteHTML()}</div>`:''}${zoomBtnHTML()}<svg id="hand" viewBox="-42 6 340 236" style="${D.draw&&D.draw.on?'touch-action:none;cursor:crosshair':''}">${handSVG(D.nails,D.sel,D.idp,true)}</svg><div class="selrow"><span id="selInfo">${D.sel.every(Boolean)?'已選：全部 5 指（點一隻可單獨畫）':'已選：'+['大拇指','食指','中指','無名指','小指'].filter((_,i)=>D.sel[i]).join('、')}</span><button data-act="selall">全部選取</button></div></div>`;
 const adj=adjustHTML();if(!D.tab||(D.tab==='adj'&&!adj))D.tab='c';
 const SEC={c:`<h3>色膠 <small>· ${owned('c').length} 色</small></h3><div class="tabs">${fams.map(f=>`<button data-fam="${f.id}" class="${f.id===D.fam?'on':''}">${f.n}</button>`).join('')}</div>
 <div class="colors">${owned('c').filter(n=>I(n).fam===D.fam).map(n=>`<button class="sw" data-c="${n}"><i style="background:${I(n).h}"></i>${n}</button>`).join('')}</div>`,d:`<h3>款式 <small>· 可疊加，再點一次取消</small></h3><div class="designs">${owned('d').map((n,i)=>`<button class="dz ${n!=='單色'&&D.sel.some((s,k)=>s&&DS(D.nails[k]).includes(n))?'on':''}" data-d="${n}">${icon(I(n),'pd'+i)}${n}</button>`).join('')}</div>`,h:`<h3>手繪・特效 <small>· 可疊加，再點一次取消</small></h3><div class="designs">${owned('h').map((n,i)=>`<button class="dz ${D.sel.some((s,k)=>s&&D.nails[k].h.includes(n))?'on':''}" data-h="${n}">${icon(I(n),'ph'+i)}${n}</button>`).join('')}</div>`,o:`<h3>飾品 <small>· 可疊加，再點一次取消</small></h3><div class="designs">${owned('o').map((n,i)=>`<button class="dz ${D.sel.some((s,k)=>s&&D.nails[k].o.includes(n))?'on':''}" data-o="${n}">${icon(I(n),'po'+i)}${n}</button>`).join('')}</div>`,draw:`<div class="drawbar ${D.draw&&D.draw.on?'on':''}"><button id="drawTg" class="${D.draw&&D.draw.on?'on':''}">🖌 自由畫畫 ${D.draw&&D.draw.on?'：開（直接在指甲上畫）':'：關'}</button>${D.draw&&D.draw.on?`<div class="dcols">${DRAW_COLS.map(c=>`<button data-dc="${c}" class="${D.draw.c===c?'on':''}" style="background:${c}"></button>`).join('')}</div><div class="dsz">${[[1.5,'細'],[3,'中'],[6,'粗']].map(([w,n])=>`<button data-dw="${w}" class="${D.draw.w===w?'on':''}">${n}</button>`).join('')}<button data-dact="undo">↶ 復原</button><button data-dact="clear">🗑 清除選取的指甲</button></div>`:''}</div>`,adj:adj};
 const TB=[['c','🎨 色膠'],['d','💅 款式'],['h','✨ 手繪'],['o','💎 飾品'],['draw','🖌 畫畫']].concat(adj?[['adj','🎛 調整']]:[]);
 const TBH=cls=>`<div class="dtabs ${cls}">${TB.map(([k,n])=>`<button data-dt="${k}" class="${D.tab===k?'on':''}">${n}</button>`).join('')}</div>`;
 return STG.replace(/<\/div>$/,TBH('tin')+'</div>')+TBH('tout')+`<div class="dsec">${SEC[D.tab]}</div>`;
}
function adjustHTML(){const sn=D.nails.filter((_,i)=>D.sel[i]),H=[...new Set(sn.flatMap(n=>n.h))],O=[...new Set(sn.flatMap(n=>n.o))];if(!H.length&&!O.length)return '';
 const cur=(k,nm)=>{const v=sn.map(n=>(n[k]||{})[nm]).filter(Boolean);return v.length?v[0]:null};
 const POS=[['上',[.5,.72]],['中',[.5,.56]],['下',[.5,.3]],['左',[.72,.52]],['右',[.28,.52]]];
 return `<h3>🎨 調整顏色・位置 <small>· 只改目前選取的指甲</small></h3><div class="adj">${H.map(nm=>{const c=cur('hc',nm);return `<div class="adjrow"><b>${esc(nm)}</b><div class="dcols"><button data-hcn="${nm}" data-hcc="" class="orig ${c?'':'on'}">原色</button>${DRAW_COLS.map(cc=>`<button data-hcn="${nm}" data-hcc="${cc}" class="${c===cc?'on':''}" style="background:${cc}"></button>`).join('')}</div></div>`}).join('')}
 ${O.map(nm=>{const p=cur('op',nm);return `<div class="adjrow"><b>${esc(nm)}</b><div class="dsz">${POS.map(([t,q])=>`<button data-opn="${nm}" data-opp="${q}" class="${p&&p[0]===q[0]&&p[1]===q[1]?'on':''}">${t}</button>`).join('')}<button data-opl="${nm}" class="${D.place===nm?'on':''}">👆 ${D.place===nm?'點指甲上要放的地方':'自己點位置'}</button></div></div>`}).join('')}</div>`}
const DRAW_COLS=['#2b2b2d','#ffffff','#d9b154','#c0c4ca','#e23b4e','#ff8fb1','#7fb3e6','#6fbf8a','#9b7be0','#ff9f43'];
if(!D.draw)D.draw={on:false,c:'#2b2b2d',w:3};
let drawing=null;
document.addEventListener('pointerdown',e=>{if(!D.place)return;const hand=e.target.closest('#hand');if(!hand||!$('designer')||!$('designer').contains(hand))return;const gg=e.target.closest('[data-i]');if(!gg)return;
 const i=+gg.dataset.i,n=D.nails[i],m=gg.getScreenCTM();if(!m)return;e.preventDefault();e.stopPropagation();const pt=hand.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(m.inverse()),b=nailBox(i);
 if(!n.o.includes(D.place)){toast('這隻指甲沒有「'+D.place+'」，先選它再加飾品');return}
 n.op=Object.assign({},n.op,{[D.place]:[clamp((p.x-b.nx)/b.nw,.15,.85),clamp((p.y-b.ny)/b.nh,.12,.9)].map(v=>+v.toFixed(3))});toast('📍 '+D.place+' 已移到新位置');D.place=null;D.sel=[0,0,0,0,0].map((_,k)=>k===i?1:0);refreshDesigner()},{capture:true,passive:false});
document.addEventListener('pointerdown',e=>{if(!D.draw||!D.draw.on)return;const hand=e.target.closest('#hand');if(!hand||!$('designer')||!$('designer').contains(hand))return;
 const g=e.target.closest('[data-i]');if(!g)return;e.preventDefault();const i=+g.dataset.i,n=D.nails[i];ensureBase(n);
 const loc=ev=>{const m=g.getScreenCTM();if(!m)return null;const pt=hand.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const p=pt.matrixTransform(m.inverse()),b=nailBox(i);return[+((p.x-b.nx)/b.nw).toFixed(3),+((p.y-b.ny)/b.nh).toFixed(3)]};
 const q=loc(e);if(!q)return;const st={c:D.draw.c,w:D.draw.w,p:[q]};
 const b=nailBox(i),path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('stroke',st.c);path.setAttribute('stroke-width',st.w*b.nw/40);path.setAttribute('fill','none');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');path.setAttribute('clip-path',`url(#cp${D.idp}${i})`);g.appendChild(path);
 const upd=()=>path.setAttribute('d',st.p.map((p,k)=>(k?'L':'M')+(b.nx+p[0]*b.nw)+','+(b.ny+p[1]*b.nh)).join(' '));upd();
 drawing={i,st,loc,upd};try{hand.setPointerCapture(e.pointerId)}catch(_){}},{passive:false});
document.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const q=drawing.loc(e);if(!q)return;const l=drawing.st.p[drawing.st.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])<.012)return;drawing.st.p.push(q);drawing.upd()},{passive:false});
const endDraw=()=>{if(!drawing)return;const{i,st}=drawing;drawing=null;if(st.p.length===1)st.p.push([st.p[0][0]+.005,st.p[0][1]+.005]);const n=D.nails[i];n.draw=(n.draw||[]).concat([st]).slice(-40);D.sel=[0,0,0,0,0].map((_,k)=>k===i?1:0);refreshDesigner()};
document.addEventListener('pointerup',endDraw);document.addEventListener('pointercancel',endDraw);
document.addEventListener('click',e=>{const t=e.target;if(!$('designer')||!$('designer').contains(t))return;
 const hc=t.closest('[data-hcn]');if(hc){D.nails.forEach((n,i)=>{if(!D.sel[i]||!n.h.includes(hc.dataset.hcn))return;n.hc=Object.assign({},n.hc);if(hc.dataset.hcc)n.hc[hc.dataset.hcn]=hc.dataset.hcc;else delete n.hc[hc.dataset.hcn]});return refreshDesigner()}
 const op=t.closest('[data-opn]');if(op){const q=op.dataset.opp.split(',').map(Number);D.nails.forEach((n,i)=>{if(!D.sel[i]||!n.o.includes(op.dataset.opn))return;n.op=Object.assign({},n.op,{[op.dataset.opn]:q})});D.place=null;return refreshDesigner()}
 const ol=t.closest('[data-opl]');if(ol){D.place=D.place===ol.dataset.opl?null:ol.dataset.opl;if(D.place){D.draw.on=false;toast('👆 在放大的指甲上點一下，「'+D.place+'」就會移到那裡');const h=$('hand');if(h)h.scrollIntoView({block:'nearest'})}return refreshDesigner()}
 const dt=t.closest('[data-dt]');if(dt){D.tab=dt.dataset.dt;if(D.tab!=='draw'&&D.draw)D.draw.on=false;if(D.tab==='draw'&&D.draw&&!D.draw.on){D.draw.on=true;D.place=null}return refreshDesigner()}
 if(t.closest('#drawTg')){D.draw.on=!D.draw.on;if(D.draw.on)toast('在放大的指甲上直接用手指／滑鼠畫，畫的時候不會切換指甲');return refreshDesigner()}
 const dc=t.closest('[data-dc]');if(dc){D.draw.c=dc.dataset.dc;return refreshDesigner()}
 const dw=t.closest('[data-dw]');if(dw){D.draw.w=+dw.dataset.dw;return refreshDesigner()}
 const da=t.closest('[data-dact]');if(da){D.nails.forEach((n,i)=>{if(!D.sel[i]||!n.draw)return;if(da.dataset.dact==='undo')n.draw=n.draw.slice(0,-1);else n.draw=[]});return refreshDesigner()}});
function refreshDesigner(){const el=$('designer');if(el)el.innerHTML=designerHTML();const q=$('quote');if(q)q.innerHTML=quoteHTML()}
const ensureBase=n=>{if(!n.c)n.c=owned('c').includes('牛奶白')?'牛奶白':owned('c')[0];if(!n.ds)n.ds=DS(n);n.d=n.ds[0]||'單色'};
function toggleLayer(k,v,max){const sn=D.nails.filter((_,i)=>D.sel[i]),all=sn.every(n=>n[k].includes(v));
 D.nails.forEach((n,i)=>{if(!D.sel[i])return;if(all)n[k]=n[k].filter(x=>x!==v);else if(!n[k].includes(v)){ensureBase(n);n[k].push(v);if(n[k].length>max)n[k].shift()}});refreshDesigner()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-c],[data-d],[data-h],[data-o],[data-fam],[data-act="selall"],#hand [data-i]');if(!b||!$('designer')||!$('designer').contains(b))return;
 if(b.dataset.i!=null){if(D.draw&&D.draw.on)return;D.sel=[0,0,0,0,0].map((_,k)=>k===+b.dataset.i?1:0)}
 else if(b.dataset.act==='selall')D.sel=[1,1,1,1,1];
 else if(b.dataset.fam)D.fam=b.dataset.fam;
 else if(b.dataset.c)D.nails.forEach((n,i)=>{if(D.sel[i]){n.c=b.dataset.c;if(!n.d)n.d='單色'}});
 else if(b.dataset.d){const dv=b.dataset.d,sn=D.nails.filter((_,i)=>D.sel[i]);sn.forEach(ensureBase);
  if(dv==='單色')sn.forEach(n=>n.ds=[]);else{const all=sn.every(n=>n.ds.includes(dv));sn.forEach(n=>{if(all)n.ds=n.ds.filter(x=>x!==dv);else if(!n.ds.includes(dv)){n.ds.push(dv);if(n.ds.length>3)n.ds.shift()}})}
  sn.forEach(n=>n.d=n.ds[0]||'單色')}
 else if(b.dataset.h)return toggleLayer('h',b.dataset.h,3);
 else if(b.dataset.o)return toggleLayer('o',b.dataset.o,5);
 refreshDesigner();
});

// ================= 評分 =================
const tagsOf=n=>[].concat(n.c?I(n.c).t:[],...DS(n).map(x=>I(x).t),...n.h.map(x=>I(x).t),...n.o.map(x=>I(x).t));
const layerTags=n=>[].concat(...DS(n).map(x=>I(x).t),...n.h.map(x=>I(x).t),...n.o.map(x=>I(x).t));
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
function harmony(N){const used=[...new Set(N.filter(n=>n.c).map(n=>n.c))];if(!used.length)return{v:0,tip:''};
 let v=[0,.85,1,.9,.6,.4][Math.min(5,used.length)],tip=used.length>3?'顏色超過 3 種有點雜':'';const ks=new Set(used.map(n=>I(n).k).filter(k=>k!=='n'));
 if(ks.has('w')&&ks.has('c')){v-=.25;tip='冷暖色混在一起有點衝突'}if(HP('美感好'))v=Math.min(1,v+.1);return{v:Math.max(0,v),tip}}
function accent(N){const k=N.map(n=>[n.c,[...DS(n)].sort(),[...n.h].sort(),[...n.o].sort()].join('|')),u=new Set(k).size;
 if(u===1)return{v:.6,tip:'五指全一樣有點平'};const main=k.filter(x=>x===k[0]).length>=3?k[0]:k[1],diff=k.map((x,i)=>x!==main?i:-1).filter(i=>i>=0);
 if(diff.length===1&&diff[0]===3)return{v:1,tip:''};if(diff.length===1)return{v:.85,tip:''};if(diff.length===2&&diff.includes(3))return{v:.92,tip:''};
 if(u>=4)return{v:.35,tip:'每隻都不一樣會太花'};return{v:.7,tip:''}}
function detail(N){const deco=N.reduce((a,n)=>a+n.o.length,0),f=N.filter(n=>n.c&&(DS(n).length||n.h.length||n.o.length)).length/5;let v=.4+.6*Math.min(1,f*1.4);if(deco>8)v-=.25;return{v:Math.max(0,v),tip:deco>8?'飾品放太多會顯得廉價':''}}
function fitOf(N,like,dis){let v=0;const bad=new Set();
 N.forEach(n=>{if(!n.c)return;const cH=I(n.c).t.some(t=>like.includes(t)),lH=layerTags(n).some(t=>like.includes(t));let x=cH&&lH?1:lH?.75:cH?.5:0;
  [n.c,...DS(n),...n.h,...n.o].forEach(it=>{if(it&&I(it).t.some(t=>dis.includes(t))&&!I(it).t.some(t=>like.includes(t))){bad.add(it);x-=.5}});v+=Math.max(-.5,x)});
 return{v:clamp(v/5,0,1),bad:[...bad]}}
function suggest(tags,excl){const pick=(k,n)=>owned(k).filter(x=>I(x).t.some(t=>tags.includes(t))&&!(excl||[]).some(t=>I(x).t.includes(t))).slice(0,n);
 const a=[...pick('c',3),...pick('d',2).filter(x=>x!=='單色'),...pick('h',1),...pick('o',2)];return a.length?a.join('、'):'去材料商店補貨'}
function designScore(v,N,secs){
 const c=getC(v.cid),P=PERSONAS[c.pi],J=JOBS[c.ji],rows=[];let tip='';
 const sp=v.type==='spec'||v.type==='monthly'?[300,600]:[300,720];const spd=secs<=sp[0]?1:secs>=sp[1]?0:1-(secs-sp[0])/(sp[1]-sp[0]);
 if(v.type==='spec'||v.type==='monthly'){let a=0;const miss=[];
  v.target.forEach((t,i)=>{const n=N[i];let cm=0,dm=0;if(n.c)cm=n.c===t.c?1:Math.max(0,1-dist(I(n.c).h,I(t.c).h)/110)*.6;if(n.d||n.ds)dm=(same(DS(n),DS(t))?.5:0)+(same(n.h,t.h)?.25:0)+(same(n.o,t.o)?.25:0);if(cm<1||dm<1)miss.push(['大拇指','食指','中指','無名指','小指'][i]);a+=.6*cm+.4*dm});
  rows.push(['正確度',a/5,85],['速度',spd,15]);tip=miss.length?`${miss.join('、')}跟客人要的不一樣`:'完全照客人要的做 👍';}
 else{const h=harmony(N),ac=accent(N);
  const like=v.type==='wish'?v.wish.t:[...P.like,...v.plan.t];
  const dis=v.type==='wish'?[...new Set(v.wish.t.flatMap(t=>OPP[t]||[]))].filter(t=>!like.includes(t)):P.dis.filter(t=>!like.includes(t));
  const f=fitOf(N,like,dis);
  if(v.type==='wish')rows.push(['符合願望',f.v,50],['配色',h.v,20],['設計感',ac.v,15],['速度',spd,15]);
  else rows.push(['風格符合',f.v,45],['配色',h.v,15],['設計感',ac.v,15],['精緻度',detail(N).v,10],['速度',spd,15]);
  const parts=[];if(v.type==='free')parts.push(`她是「${P.n}」型，喜歡${tw(P.like)}、不愛${tw(P.dis)}`);
  if(f.bad.length)parts.push(`${f.bad.slice(0,3).join('、')}不搭`);if(f.v<.8)parts.push(`可以試試：${suggest(like,dis)}`);
  tip=parts.join('。')||(h.tip||ac.tip||'完全抓到她要的感覺！');}
 // 工作限制
 let pen=0;const why=[];
 if(J.max!=null){const dn=N.filter(n=>n.o.length).length;if(dn>J.max){pen+=(dn-J.max)*8;why.push(J.max?`${J.n}最多只能 ${J.max} 指有飾品`:`${J.n}不能有立體飾品`)}}
 if(J.dis){const b=N.filter(n=>tagsOf(n).some(t=>J.dis.includes(t))).length;if(b){pen+=b*4;why.push(`${J.n}不適合太${tw(J.dis)}`)}}
 if(pen&&v.type!=='spec'&&v.type!=='monthly'){rows.push(['工作雷區',-1,pen]);tip+=`。${why.join('；')}${v.asked.includes('job')||c.known.job?'':'（聊天問工作就會知道）'}`}
 let prec=eff('desklamp','prec',0)+eff('brush','prec',0)-(S.broken.desklamp?4:0)-(S.broken.brush?2:0)+(HP('完美主義')?4:0)+(HP('安靜')?3:0)-(HP('手速快')?2:0);
 const spT=ASP().t,spN=N.filter(n=>n.c&&tagsOf(n).some(t=>spT.includes(t))).length;if(spN>=3){prec+=5;tip+=`。✨ 發揮你擅長的「${ASP().n}」+5`}
 if(v.type!=='spec'&&v.type!=='monthly'&&S.travel){const I2=S.travel.insp;if(I2&&S.day<=I2.until){prec+=I2.v;tip+=`。✈️ ${I2.from}旅行的靈感 +${I2.v}`}
  const tf=N.filter(n=>n.c&&(FAMILIES.find(f=>f.id===I(n.c).fam)||{}).trip).length;if(tf>=3){prec+=3;tip+=`。🧳 用了旅行帶回來的顏色 +3`}}
 const total=clamp(Math.round(rows.reduce((s,r)=>s+r[1]*r[2],0)+prec),0,100);
 return{total,rows,tip,prec};
}

// ================= 渲染 =================
function timelineHTML(){const T=S.today;if(!T||!T.clock||!['serve','night'].includes(S.phase)||!T.appt)return '';
 const a=600,b=Math.max(1320,T.clock+20),P=m=>clamp((m-a)/(b-a)*100,0,100);
 const ticks=T.appt.map((m,i)=>{const done=i<T.qi||(i===T.qi&&S.phase==='night'),cur=i===T.qi&&S.phase==='serve';return `<i class="tk ${done?'d':''} ${cur?'c':''}" style="left:${P(m)}%" title="${hm(m)}"></i>`}).join('');
 return `<div class="tl"><div class="tlb"><span class="biz" style="left:${P(OPEN_T)}%;width:${P(CLOSE_T)-P(OPEN_T)}%"></span>${ticks}<b class="now" style="left:${P(T.clock)}%"></b></div><div class="tll"><span>10:00</span><span>${T.appt.map((m,i)=>i===T.qi&&S.phase==='serve'?`<em>下一位 ${hm(m)}</em>`:'').join('')||'營業 11:00–21:00'}</span><span>${hm(b)}</span></div></div>`}
const NEEDS=[['water','💧','口渴'],['food','🍙','肚子餓'],['wc','🚻','想上廁所']],NEED_RATE={water:.1,food:.075,wc:.09};
function ensureNeeds(){const T=S.today;if(T&&!T.needs){T.needs={water:rint(20,40),food:rint(15,45),wc:rint(5,25)};T.warned={};T.self={water:0,meal:0,snack:0,coffee:0,wc:0,hold:0}}}
function needTick(){const T=S.today;if(!T||!T.clock)return;ensureNeeds();if(T.parcelAt&&T.clock>=T.parcelAt&&!T.parcelToast&&S.phase==='serve'){T.parcelToast=1;setTimeout(()=>toast('📮 快遞到了！有空記得點貨（店務清單）'),1200)}if(T.needT==null){T.needT=T.clock;return}const dt=T.clock-T.needT;T.needT=T.clock;if(dt<=0)return;
 NEEDS.forEach(([k,ic,nm])=>{T.needs[k]=clamp(T.needs[k]+dt*NEED_RATE[k]*(k==='water'&&hot()&&S.broken.ac?1.5:1),0,100);
  if(T.needs[k]>=80&&!T.warned[k]){T.warned[k]=1;setTimeout(()=>toast(`${ic} 美甲師${nm}了！點上方「美甲師狀態」照顧一下自己`),700)}});
 if(T.needs.food>=100||T.needs.water>=100){T.starve=(T.starve||0)+dt;if(!T.starveWarn){T.starveWarn=1;setTimeout(()=>toast('🥴 美甲師頭好暈…再不吃東西、喝水會暈倒！'),900)};if(T.starve>=100&&T.starveWarn===1){T.starveWarn=2;setTimeout(()=>toast('🚨 快撐不住了！馬上去「休息／店務」吃東西或喝水，不然會暈倒'),900)}}else{T.starve=0;T.starveWarn=0}
 if(S.phase==='serve'&&!T.collapsed&&T.starve>=150){setTimeout(()=>collapse(T.needs.food>=100?'food':'water'),400);return}
 if(T.needs.wc>=100){T.needs.wc=5;T.warned.wc=0;T.self.hold++;T.clock+=6;T.needT=T.clock;const v=T.cur;if(S.phase==='serve'&&v&&S.step!=='greet'&&S.step!=='leave')v.mod=(v.mod||0)-5;setTimeout(()=>toast('😣 憋不住了！丟下客人衝廁所…（客人有點傻眼）'),900)}}
function addMin(m){const T=S.today;if(S.phase==='morning')T.selfMin=(T.selfMin||0)+m;else T.clock+=m}
function needsHTML(){const T=S.today;if(!T||!T.needs||!['morning','serve','night'].includes(S.phase))return '';
 return `<button class="needs" id="selfBtn">🧍 美甲師${NEEDS.map(([k,ic])=>{const n=Math.round(T.needs[k]);return `<span class="nd ${n>=80?'hot':n>=60?'warm':''}">${ic}<b><i style="width:${n}%"></i></b></span>`}).join('')}<em>休息／店務 ›</em></button>`}
const CHORES=[
 {id:'line',t:'💬 回 LINE 訊息、排預約',m:8},{id:'story',t:'📸 拍作品發 IG 限動',m:10},{id:'restock',t:'📦 整理色膠櫃、補貨',m:10},
 {id:'sweep',t:'🧹 清潔環境、吸地板',m:8},{id:'towel',t:'🧺 洗毛巾、曬毛巾',m:6},{id:'account',t:'🧾 記帳、對今天的帳',m:8},
 {id:'review',t:'⭐ 回覆網路評論',m:6},{id:'sample',t:'💅 做新款甲片放展示',m:15},{id:'parcel',t:'📮 收廠商快遞、點貨',m:5,late:1}];
function genChores(){const T=S.today;const pool=CHORES.filter(c=>!c.late).sort(()=>Math.random()-.5).slice(0,4);T.chores=pool.map(c=>({id:c.id,done:0}));
 if(Math.random()<.6){T.chores.push({id:'parcel',done:0});T.parcelAt=rint(13,17)*60}}
function choreAvail(ch){const T=S.today;return ch.id!=='parcel'||T.clock>=(T.parcelAt||0)}
function doChore(id,quiet){const T=S.today,ch=T.chores.find(x=>x.id===id);if(!ch||ch.done)return;ch.done=1;let msg='';
 if(id==='line'){if(Math.random()<.6){S.nextPostBoost=1;msg='約到一位明天的新客人 👍'}else msg='都回完了，有兩個在問價錢'}
 if(id==='story'){const f=rint(10,30)+eff('display','draw',0)*5;S.followers+=f;msg=`限動看的人不少，粉絲 +${f}`}
 if(id==='restock'){T.tidy=1;msg='色膠排整齊了，接下來拿東西更快'}
 if(id==='sweep'){T.swept=1;T.mess=[];msg='吸完地板、擦好桌面，店裡亮晶晶'}
 if(id==='towel'){T.towel=1;msg='毛巾香香的 ✨'}
 if(id==='account'){msg='帳對清楚了，沒有漏收'}
 if(id==='review'){S.rep=clamp(S.rep+1,0,100);msg='認真回覆評論，聲望 +1'}
 if(id==='sample'){S.followers+=rint(15,35);S.rep=clamp(S.rep+.5,0,100);msg='新甲片放上展示架，路過的人多看了幾眼'}
 if(id==='parcel'){const L=lvInfo().lv,cand=ALL.filter(x=>x.p&&x.lv<=L+1&&!S.own.includes(x.n)&&x.kind!=='c');if(cand.length&&Math.random()<.5){const it=rand(cand);S.own.push(it.n);msg=`廠商附贈試用品：「${it.n}」！`}else msg='點完貨，數量都對'}
 addChoreMin(CHORES.find(c=>c.id===id).m);
 if(T.chores.every(x=>x.done)&&!T.choreBonus){T.choreBonus=1;S.cash+=300;T.earn+=300;setTimeout(()=>toast('🧹 今天店務全部完成！獎勵 NT$300'),900)}
 if(!quiet)toast('✅ '+msg);return msg}
function addChoreMin(m){const T=S.today;if(S.phase==='night'){const b=Math.max(0,T.clock-CLOSE_T);T.clock+=m;const a=Math.max(0,T.clock-CLOSE_T);const c=Math.round((a-b)*1.5);if(c){S.cash-=c;S.m.cost.util+=c;T.costs+=c;T.ot=(T.ot||0)+c}}else addMin(m)}
function choresHTML(dis){const T=S.today;if(!T.chores)return '';const list=T.chores.filter(choreAvail);
 return `<h3 style="margin:14px 0 4px">🏪 店務 <small>${T.chores.filter(x=>x.done).length}/${T.chores.length} · 全做完 +NT$300</small></h3><div class="selfacts">${list.map(ch=>{const d=CHORES.find(c=>c.id===ch.id);return `<button data-chore="${ch.id}" ${ch.done||dis?'disabled':''} class="${ch.done?'on':''}">${ch.done?'✓ ':''}${d.t}<small>${d.m} 分鐘${dis&&!ch.done?' · 服務中不行':''}</small></button>`}).join('')}</div>${AUTO_ALL()&&!dis&&list.filter(x=>!x.done).length>1?`<button class="big ghost" data-choreall="1">⚡ 剩下的一次做完（共 ${list.filter(x=>!x.done).reduce((s,x)=>s+CHORES.find(c=>c.id===x.id).m,0)} 分鐘）</button>`:''}${T.chores.some(x=>!choreAvail(x))?'<p class="small">📮 下午會有快遞送來</p>':''}`}
const SELF=[['water','💧 喝水',2,0],['coffee','☕ 喝咖啡',3,60],['snack','🍪 吃點心',5,50],['meal','🍱 吃便當',20,120],['wc','🚻 上廁所',5,0]];
function selfSheet(brk){const T=S.today;ensureNeeds();needTick();const v=T.cur,mid=S.phase==='serve'&&v&&!brk&&!['greet','leave'].includes(S.step);
 const left=brk?brk.arr-T.clock:0;
 open(`<h2>${brk?'☕ 空檔時間':'🧍 美甲師狀態'}</h2><div class="sub">🕐 ${hm(T.clock)}${brk?`　·　下一位 ${esc(brk.name)} ${hm(brk.arr)} 到${left>0?`（還有 ${left} 分鐘）`:'（客人已經在門口等了！）'}`:mid?'　·　服務中：只能喝水、偷吃點心、上廁所（要先跟客人說一聲）':''}</div>
 <div class="needbig">${NEEDS.map(([k,ic,nm])=>{const n=Math.round(T.needs[k]);return `<div><span>${ic} ${nm}</span><b><i style="width:${n}%;background:${n>=80?'#e0675f':n>=60?'#e0a04a':'#8fc18a'}"></i></b><small>${n}%</small></div>`}).join('')}</div>
 <p class="small">太渴、太餓、太想上廁所都會讓客人感覺你心不在焉（扣滿意度），餓肚子手也會變慢；憋到極限會直接衝廁所。</p>
 ${brk&&T.qi>0&&T.cleanQ!==T.qi?`<button class="big ghost" data-clean="1">🧽 清桌面、消毒工具（換客人必做）· 6 分鐘</button>`:''}
 <h3 style="margin:10px 0 4px">🧍 照顧自己</h3><div class="selfacts">${SELF.map(([k,nm,m,p])=>{const no=mid&&!['water','wc','snack'].includes(k);return `<button data-self="${k}" ${no?'disabled':''}>${nm}<small>${m} 分鐘${p?` · ${money(p)}`:''}${no?' · 服務中不行':''}</small></button>`}).join('')}</div>${choresHTML(mid)}
 <button class="big" id="selfOk">${brk?'客人到了，開始服務 →':'好，回去工作'}</button>`);
 sheet.querySelectorAll('[data-self]').forEach(b=>b.onclick=()=>{if(S.anim&&!b.dataset.walked)return toast('等美甲師走回來喔');if(WALK_TO[b.dataset.self]&&!b.dataset.walked){close();artistWalk(b.dataset.self,()=>{selfSheet(brk);const nb=sheet.querySelector(`[data-self="${b.dataset.self}"]`);if(nb){nb.dataset.walked=1;nb.click()}});return}const k=b.dataset.self,[,nm,m,p]=SELF.find(x=>x[0]===k),N=T.needs;
  if(p){S.cash-=p;T.costs+=p;S.m.cost.mat+=p}
  if(k==='water'){N.water=clamp(N.water-45,0,100);N.wc=clamp(N.wc+12,0,100);T.self.water++;bump('hydrate')}
  if(k==='coffee'){N.water=clamp(N.water-25,0,100);N.wc=clamp(N.wc+18,0,100);T.caf=1;T.self.coffee++;toast('☕ 精神來了，今天手速變快一點')}
  if(k==='snack'){N.food=clamp(N.food-30,0,100);T.self.snack++}
  if(k==='meal'){N.food=clamp(N.food-80,0,100);N.water=clamp(N.water-10,0,100);T.self.meal++;if(T.clock<=840&&S.phase!=='morning'||S.phase==='morning')bump('lunch')}
  if(k==='wc'){N.wc=0;T.self.wc++}
  NEEDS.forEach(([q])=>{if(N[q]<80)T.warned[q]=0});
  if(mid&&k==='wc'){v.mod=(v.mod||0)-2;toast('🙏 跟客人說「我去一下洗手間喔」')}
  if(mid&&k==='snack'){v.mod=(v.mod||0)-1;toast('🍪 趁客人滑手機，偷吃一口餅乾')}
  addMin(m);T.needT=S.phase==='morning'?null:T.clock;save();
  if(brk||S.phase!=='serve')renderHdr();else render();selfSheet(brk)});
 const after=()=>{save();if(brk||S.phase!=='serve')renderHdr();else render();if(S.phase==='night')renderNight();selfSheet(brk)};
 {const ca=sheet.querySelector('[data-choreall]');if(ca)ca.onclick=()=>{if(S.anim)return toast('等美甲師走回來喔');const ids=T.chores.filter(choreAvail).filter(x=>!x.done).map(x=>x.id);const msgs=ids.map(id=>doChore(id,1));T.needT=S.phase==='morning'?null:T.needT;toast(`✅ 店務 ${ids.length} 項一次做完！`);setTimeout(()=>toast(msgs.filter(Boolean).slice(-2).join('；')),1500);after()}}
 sheet.querySelectorAll('[data-chore]').forEach(b=>b.onclick=()=>{const id=b.dataset.chore;if(S.anim&&!b.dataset.walked)return toast('等美甲師走回來喔');if(WALK_TO[id]&&!b.dataset.walked){close();artistWalk(id,()=>{selfSheet(brk);const nb=sheet.querySelector(`[data-chore="${id}"]`);if(nb){nb.dataset.walked=1;nb.click()}});return}doChore(id);T.needT=S.phase==='morning'?null:T.needT;after()});
 const cb=sheet.querySelector('[data-clean]');if(cb)cb.onclick=()=>{T.cleanQ=T.qi;addMin(6);toast('🧽 桌面清乾淨、工具消毒好了');after()};
 $('selfOk').onclick=()=>{if(S.anim)return toast('等美甲師走回來喔');close();if(brk){nextCustomer()}else if(S.phase==='morning')render()};
}
document.addEventListener('click',e=>{const z=e.target.closest('#zoomBtn');if(z){S.zoomPref=!document.body.classList.contains('zoom');document.body.classList.toggle('zoom',S.zoomPref);z.textContent=S.zoomPref?'↩ 縮小，看店內':'🔍 放大手部';save();const R=document.querySelector('.right'),st=document.querySelector('.right .stage');if(R&&st&&S.zoomPref)setTimeout(()=>{R.scrollTop+=st.getBoundingClientRect().top-R.getBoundingClientRect().top},30);return}});
document.addEventListener('click',e=>{if(e.target.closest('#rqChat')){S.chatOpen=true;renderChatDock();const cd=$('chatDock');if(cd)cd.scrollIntoView({block:'nearest'});return}});
document.addEventListener('click',e=>{if(e.target.closest('#selfBtn')&&!document.body.classList.contains('busy'))selfSheet()});
function timelapse(t){const m=t.to-t.from;let el=document.getElementById('lapse');if(!el){el=document.createElement('div');el.id='lapse';document.querySelector('.stagewrap').appendChild(el)}
 el.innerHTML=`<b>⏩ 縮時中</b><span>${esc(t.txt)}　+${m>=60?Math.floor(m/60)+' 小時'+(m%60?' '+m%60+' 分':''):m+' 分鐘'}</span>`;el.className='on';
 const ck=document.querySelector('.clk'),dur=FAST()?500:1100,t0=performance.now();
 const tick=now=>{const p=Math.min(1,(now-t0)/dur);if(ck)ck.textContent='🕐 '+hm(t.from+m*p);if(p<1)requestAnimationFrame(tick);else setTimeout(()=>el.className='',FAST()?300:700)};requestAnimationFrame(tick)}
const LOOK_TABS=[['wall','🧱 牆面'],['floor','🟫 地板'],['awn','⛱ 雨遮'],['poster','🖼 牆上掛飾'],['deco','🪴 擺設'],['set','✨ 風格套組']];
function lookPreview(name,price,buy,orig,tab){close();const cv=S.today&&S.today.cur,draw=()=>{$('scene').innerHTML=sceneSVG(S,cv&&S.phase==='serve'&&S.step!=='break'?getC(cv.cid):null)};draw();
 document.body.classList.remove('zoom');const R=document.querySelector('.right');
 let bar=document.getElementById('lkPrev');if(!bar){bar=document.createElement('div');bar.id='lkPrev';document.body.appendChild(bar)}
 bar.innerHTML=`<div><b>👀 預覽中：${esc(name)}</b><small>看看上面的店內畫面　·　${money(price)}${S.cash<price?'（現金不夠）':''}</small></div><div class="row"><button id="lpNo">取消</button><button id="lpYes" ${S.cash<price?'disabled':''}>購買並使用</button></div>`;bar.style.display='flex';
 const sc=$('scene');if(sc)sc.scrollIntoView({block:'start',behavior:'smooth'});
 const end=()=>{bar.style.display='none';save();draw();lookShop(tab)};
 $('lpNo').onclick=()=>{S.look=orig;end()};
 $('lpYes').onclick=()=>{if(S.cash<price)return toast('現金不夠喔');buy();end()}}
function lookOwned(k,id){return S.lookOwn.includes(k+':'+id)}
function lookShop(tab){tab=tab||'set';const L=S.look;
 const item=(k,it)=>{const [id,n,p]=it,own=lookOwned(k,id)||p===0,on=k==='deco'?L.deco.includes(id):L[k]===id;
  return `<button class="lk ${on?'on':''}" data-lk="${k}" data-id="${id}">${n}<small>${on?(k==='deco'?'✓ 擺上了（再點收起）':'✓ 使用中'):own?'已擁有・點一下換上':money(p)+'・點一下預覽'}</small></button>`};
 let body='';
 if(tab==='set')body=LOOK_SETS.map((s,i)=>{const parts=Object.entries(s.set),cost=Math.round(parts.reduce((a,[k,id])=>{const it=LOOK[k].find(x=>x[0]===id);return a+(lookOwned(k,id)||!it[2]?0:it[2])},0)*.85),on=parts.every(([k,id])=>L[k]===id);
  return `<button class="lk set ${on?'on':''}" data-set="${i}"><b>${s.n}</b><small>${s.d}</small><small>${on?'✓ 使用中':cost?`套組價 ${money(cost)}（85 折）・點一下預覽`:'已擁有・點一下換上'}</small></button>`}).join('');
 else body=LOOK[tab].map(it=>item(tab,it)).join('');
 open(`<h2>🏠 店面風格</h2><div class="sub">現金 ${money(S.cash)}　·　純外觀，買過的可以隨時換回來</div>
 <div class="tabs">${LOOK_TABS.map(([k,n])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>
 <div class="lkgrid">${body}</div><button class="big" id="lkOk">完成</button>`);
 const refresh=()=>{save();const cv=S.today&&S.today.cur;$('scene').innerHTML=sceneSVG(S,cv&&S.phase==='serve'&&S.step!=='break'?getC(cv.cid):null);lookShop(tab)};
 sheet.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>lookShop(b.dataset.tab));
 sheet.querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{const k=b.dataset.lk,id=b.dataset.id,it=LOOK[k].find(x=>x[0]===id);
  const apply=()=>{if(k==='deco'){L.deco=L.deco.includes(id)?L.deco.filter(x=>x!==id):L.deco.concat(id)}else L[k]=id};
  if(!lookOwned(k,id)&&it[2]){const orig=JSON.parse(JSON.stringify(L));if(k==='deco'&&!L.deco.includes(id))L.deco=L.deco.concat(id);else if(k!=='deco')L[k]=id;
   return lookPreview(`${it[1]}`,it[2],()=>{S.cash-=it[2];S.m.cost.equip+=it[2];S.lookOwn.push(k+':'+id);toast(`🛍 買了「${it[1]}」`)},orig,tab)}
  apply();refresh()});
 sheet.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const s=LOOK_SETS[+b.dataset.set],parts=Object.entries(s.set);
  const cost=Math.round(parts.reduce((a,[k,id])=>{const it=LOOK[k].find(x=>x[0]===id);return a+(lookOwned(k,id)||!it[2]?0:it[2])},0)*.85);
  if(cost){const orig=JSON.parse(JSON.stringify(L));parts.forEach(([k,id])=>L[k]=id);return lookPreview(s.n,cost,()=>{S.cash-=cost;S.m.cost.equip+=cost;parts.forEach(([k,id])=>{if(!lookOwned(k,id))S.lookOwn.push(k+':'+id)});toast(`✨ 換成「${s.n}」！`)},orig,tab)}
  parts.forEach(([k,id])=>{if(!lookOwned(k,id))S.lookOwn.push(k+':'+id);L[k]=id});refresh()});
 $('lkOk').onclick=()=>{close();render()}}
function fqKey(FE){return FE.id+'_'+Math.floor((S.day-1)/360)}
function fqOf(FE){const k=fqKey(FE);if(!S.fq[k])S.fq[k]={nails:0,hi:0,post:0,game:0,done:0};return S.fq[k]}
const FQ_TXT={nails:'做 N 位客人的應景款',hi:'應景款拿到 90 分以上 N 位',post:'發 N 篇節慶貼文',game:'小遊戲拿到 N 分'};
function fqBump(FE,k,val){const q=fqOf(FE);if(q.done)return;if(k==='game')q.game=Math.max(q.game,val||0);else q[k]++;
 if(Object.keys(FE.quest).every(x=>q[x]>=FE.quest[x])){q.done=1;S.cash+=FE.reward;if(S.today)S.today.earn+=FE.reward;S.st.fests++;setTimeout(()=>toast(`${FE.ic} ${FE.n}活動全部完成！獎金 ${money(FE.reward)} 🎉`),1500);setTimeout(checkAch,3200)}save()}
function achStat(k){if(k==='mats')return S.own.length;if(k==='looks')return S.lookOwn.length;if(k==='regs')return S.roster.filter(c=>c.visits>=3).length;if(k==='lv')return lvInfo().lv;if(k==='asst')return (S.eq.expand||0)>0?1:0;if(k==='tripPlaces')return Object.keys((S.travel||{}).been||{}).length;if(k==='souv')return ((S.travel||{}).souv||[]).length;return S.st[k]||0}
function checkAch(){ACHIEVEMENTS.forEach(a=>{if(S.ach.includes(a.id))return;if(achStat(a.k)>=a.g){S.ach.push(a.id);S.cash+=a.r;toast(`🏆 解鎖成就「${a.n}」！獎金 ${money(a.r)}`)}});save()}
function gameAvail(){const T=S.today;return T&&!T.played&&(festOf(S)||dom()%5===0)}
function eventView(tab){tab=tab||'fest';const FE=festOf(S),SEA=seasonOf(S),NX=nextFest(S);let body='';
 if(tab==='fest'){
  body=`<div class="evbox">${SEA.ic} 現在是<b>${SEA.n}</b>　·　做有「${SEA.tag}」感的款式，客人加分</div>`;
  if(FE){const q=fqOf(FE);body+=`<div class="evbox hot"><b style="font-size:17px">${FE.ic} ${FE.n}活動中！</b><small>${FE.m} 月 ${FE.d1}～${FE.d2} 日　·　限定素材：${FE.items.join('、')}（材料商店）</small>
   ${Object.entries(FE.quest).map(([k,n])=>`<div class="di ${q[k]>=n?'ok':''}"><span>${q[k]>=n?'✅':'⬜'}</span><div>${FQ_TXT[k].replace('N',n)}<small>${Math.min(q[k],n)}/${n}</small></div></div>`).join('')}
   <small>${q.done?'🎉 已完成，領到獎金了！':`全部完成獎金 ${money(FE.reward)}`}</small></div>`}
  else body+=`<div class="evbox">目前沒有節慶。${NX?`下一個：<b>${NX.f.ic} ${NX.f.n}</b>，還有 ${NX.days} 天`:''}</div>`;
  body+=`<div class="evbox"><b>🎮 色膠接接樂</b><small>${FE?'節慶期間每天都能玩':'平常每 5 天開放一次（每月 5、10、15…日）'}　·　最高 ${S.st.gameBest} 分</small>${gameAvail()?'<button class="big" id="playG">開始玩（20 秒）</button>':`<small>${S.today&&S.today.played?'今天已經玩過了':'今天沒有開放'}</small>`}</div>`}
 else body=`<div class="achl">${ACHIEVEMENTS.map(a=>{const ok=S.ach.includes(a.id),cur=Math.min(achStat(a.k),a.g);return `<div class="ach ${ok?'ok':''}"><b>${ok?'🏆':'🔒'} ${a.n}</b><small>${a.d}　·　${ok?'已完成':`${a.k==='rev'?money(cur):cur} / ${a.k==='rev'?money(a.g):a.g}`}　·　獎金 ${money(a.r)}</small></div>`}).join('')}</div>`;
 open(`<h2>🎉 活動與成就</h2><div class="tabs"><button data-et="fest" class="${tab==='fest'?'on':''}">🎉 節慶活動</button><button data-et="ach" class="${tab==='ach'?'on':''}">🏆 成就 ${S.ach.length}/${ACHIEVEMENTS.length}</button></div>${body}<button class="big ghost" id="evOk">關閉</button>`);
 sheet.querySelectorAll('[data-et]').forEach(b=>b.onclick=()=>eventView(b.dataset.et));
 if($('playG'))$('playG').onclick=()=>miniGame();$('evOk').onclick=close}
function miniGame(){const FE=festOf(S),good=FE?FE.deco.concat(['💅']):['💅','💖','✨'],bad=['💥','🦠'];let score=0,left=20,cells=Array(9).fill(null),tm=null,tk=null;S.today.played=1;save();
 const draw=()=>{open(`<h2>🎮 色膠接接樂</h2><div class="sub">點${good.join('')}得分，點到 💥🦠 扣 2 分　·　剩 <b>${left}</b> 秒　·　<b>${score}</b> 分</div><div class="mg">${cells.map((c,i)=>`<button data-c="${i}" class="${c?'up':''}">${c||''}</button>`).join('')}</div>`);
  sheet.querySelectorAll('.mg [data-c]').forEach(b=>b.onpointerdown=()=>{const i=+b.dataset.c,c=cells[i];if(!c)return;score+=bad.includes(c)?-2:1;cells[i]=null;draw()})};
 const pop=()=>{const i=Math.floor(Math.random()*9);cells[i]=Math.random()<.22?rand(bad):rand(good);setTimeout(()=>{cells[i]=null;if(left>0)draw()},Math.max(500,1100-(20-left)*25));draw()};
 tm=setInterval(pop,520);tk=setInterval(()=>{left--;if(left<=0){clearInterval(tm);clearInterval(tk);score=Math.max(0,score);const prize=score*40;S.cash+=prize;if(S.today)S.today.earn+=prize;if(score>S.st.gameBest)S.st.gameBest=score;if(FE)fqBump(FE,'game',score);save();checkAch();
   open(`<h2>🎮 時間到！</h2><p style="font-size:40px;text-align:center;margin:6px 0">${score} 分</p><p class="small" style="text-align:center">獎金 ${money(prize)}　·　最高紀錄 ${S.st.gameBest} 分${FE?`<br>${FE.n}任務目標：${FE.quest.game} 分`:''}</p><button class="big" id="gOk">好</button>`);$('gOk').onclick=()=>{close();render()}}else draw()},1000);draw()}
function patchCheck(){const P=PATCH_NOTES[0];if(!P||S.seenPatch===P.v||S.phase==='setup')return;S.seenPatch=P.v;save();
 setTimeout(()=>{open(`<h2>📣 更新公告 v${P.v}</h2><div class="sub">${P.t}</div><ul class="pn">${P.notes.map(n=>`<li>${n}</li>`).join('')}</ul><button class="big" id="pnOk">開始玩 →</button>`);$('pnOk').onclick=close},600)}
const ERRS=[];window.addEventListener('error',e=>{ERRS.push((e.message||'')+' @'+(e.lineno||''));if(ERRS.length>5)ERRS.shift()});
function fbInfo(){return {v:(PATCH_NOTES[0]||{}).v,day:S.day,phase:S.phase,step:S.step,cash:S.cash,lv:lvInfo().lv,scr:innerWidth+'x'+innerHeight,ua:(navigator.userAgent.match(/(iPhone|iPad|Android|Mac|Windows)[^;)]*/)||[''])[0],err:ERRS.slice()}}
function feedbackSheet(){let kind='bug',stars=0;
 const draw=()=>{open(`<h2>🐞 回報問題・給建議</h2><div class="sub">謝謝你幫忙測試！遊戲會自動附上你玩到第幾天、哪一步、螢幕大小，不用另外寫。</div>
 <div class="tabs">${[['bug','🐞 有 bug'],['hard','😵 太難／看不懂'],['easy','😴 太簡單／無聊'],['idea','💡 建議']].map(([k,n])=>`<button data-k="${k}" class="${k===kind?'on':''}">${n}</button>`).join('')}</div>
 <textarea id="fbT" rows="5" placeholder="${{bug:'發生什麼事？例如：按了「下一步」沒反應、畫面卡住、數字怪怪的…',hard:'哪裡卡住或看不懂？',easy:'哪裡覺得無聊或太容易？',idea:'想加什麼、改什麼？'}[kind]}" style="width:100%;box-sizing:border-box;border:1.5px solid #f3dfe4;border-radius:12px;padding:10px;font:inherit;font-size:15px"></textarea>
 <div class="sub" style="margin-top:8px">整體好玩程度：<span class="stars">${[1,2,3,4,5].map(i=>`<button data-s="${i}">${i<=stars?'★':'☆'}</button>`).join('')}</span></div>
 <input id="fbN" placeholder="你的暱稱（選填）" style="width:100%;box-sizing:border-box;border:1.5px solid #f3dfe4;border-radius:12px;padding:9px;font:inherit;margin-top:6px">
 <button class="big" id="fbSend">送出</button><button class="big ghost" id="fbX">取消</button>`);
  const keep=()=>({t:$('fbT').value,n:$('fbN').value});
  sheet.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k2=keep();kind=b.dataset.k;draw();$('fbT').value=k2.t;$('fbN').value=k2.n});
  sheet.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k2=keep();stars=+b.dataset.s;draw();$('fbT').value=k2.t;$('fbN').value=k2.n});
  $('fbX').onclick=close;
  $('fbSend').onclick=async()=>{const text=$('fbT').value.trim(),name=$('fbN').value.trim().slice(0,30);if(!text&&!stars)return toast('寫一點內容再送出喔');
   const rep={at:new Date().toISOString(),kind,text:text.slice(0,1000),stars,name,...fbInfo()};$('fbSend').disabled=true;$('fbSend').textContent='送出中…';
   let ok=false;try{const db=await getDB();if(db&&usr){const id=await usr.id();if(id){const ref=db.doc('feedback/'+id);const old=await ref.get();const list=(old.exists&&old.data().reports||[]).slice(-29);list.push(rep);await ref.set({name,reports:list,t:Date.now()});ok=true}}}catch(e){}
   if(ok){open(`<h2>🙏 收到了！</h2><p class="small">回報已經送給店主，謝謝你幫忙讓遊戲變更好。</p><button class="big" id="fbOk">繼續玩</button>`);$('fbOk').onclick=close;return}
   const txt=`【小小美甲沙龍・回報】\n類型：${{bug:'bug',hard:'太難',easy:'太簡單',idea:'建議'}[kind]}　好玩程度：${stars||'-'}/5\n內容：${text}\n暱稱：${name}\n（版本 ${rep.v}・第 ${rep.day} 天・${rep.phase}/${rep.step}・螢幕 ${rep.scr}・${rep.ua}${rep.err.length?'・錯誤 '+rep.err.join(' | '):''}）`;
   try{await navigator.clipboard.writeText(txt)}catch(e){}
   open(`<h2>📋 請幫忙傳給我們</h2><p class="small">回報內容已經複製好了，請貼到 LINE 傳給遊戲作者（或邀請你玩的人）就可以。</p><textarea readonly rows="7" style="width:100%;box-sizing:border-box;border:1.5px solid #f3dfe4;border-radius:12px;padding:10px;font-size:13px">${esc(txt)}</textarea><button class="big" id="fbCp">再複製一次</button><button class="big ghost" id="fbOk">好</button>`);
   $('fbCp').onclick=async()=>{try{await navigator.clipboard.writeText(txt);toast('已複製')}catch(e){toast('請長按上面的文字複製')}};$('fbOk').onclick=close}};
 draw()}
function saveSheet(){const code=(()=>{try{return btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){return ''}})();
 open(`<h2>💾 存檔</h2><div class="sub">進度會自動存在這台裝置的瀏覽器裡。要換手機或電腦玩，用下面的「存檔碼」搬過去。</div>
 <h3>1. 匯出（在舊裝置）</h3><p class="small">按下面按鈕複製存檔碼，傳給自己（例如 LINE 的 Keep 筆記）。</p><button class="big" id="svCp">📋 複製存檔碼</button>
 <h3 style="margin-top:14px">2. 匯入（在新裝置）</h3><textarea id="svIn" rows="3" placeholder="把存檔碼貼在這裡" style="width:100%;box-sizing:border-box;border:1.5px solid #f3dfe4;border-radius:12px;padding:10px;font-size:12px"></textarea><button class="big ghost" id="svLd">匯入，覆蓋目前進度</button>
 <button class="big ghost" id="svX">關閉</button>`);
 $('svCp').onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('已複製存檔碼')}catch(e){$('svIn').value=code;toast('請長按下面框框裡的文字複製')}};
 $('svLd').onclick=()=>{const t=$('svIn').value.trim();if(!t)return toast('先貼上存檔碼');try{const N=JSON.parse(decodeURIComponent(escape(atob(t))));if(!N||!N.eq)throw 0;S=N;migrate();save();close();render();toast(`✅ 匯入成功：第 ${S.day} 天`)}catch(e){toast('存檔碼不正確，請確認有完整複製')}};
 $('svX').onclick=close}
function musicLabel(){const st=STATIONS.find(x=>x.id===(S.station||'chill'));return S.music?`🎵 ${st.ic} ${st.n}`:'🎵 音樂：關'}
function musicSheet(){const v=S.today&&S.phase==='serve'&&S.today.cur,c=v&&getC(v.cid),know=v&&(v.asked.includes('music')||(c.known&&c.known.music)),want=know?MUSIC_MAP[v.ans.music]:null;
 open(`<h2>🎵 店內音樂</h2><div class="sub">${['用手機外放（聲音比較薄）','藍牙喇叭','店內環繞音響 ✨'][S.eq.audio||0]}　·　播客人喜歡的類型，滿意度最多 +4</div>
 ${v?`<p class="small">${know?`🎧 ${esc(c.name)} 喜歡「${esc(v.ans.music)}」→ 建議播「${STATIONS.find(x=>x.id===want).n}」`:`🎧 還不知道 ${esc(c.name)} 喜歡聽什麼，可以在聊天問「平常都聽什麼音樂？」`}</p>`:''}
 <div class="selfacts">${STATIONS.map(st=>`<button data-st="${st.id}" class="${S.music&&S.station===st.id?'on':''}">${st.ic} ${st.n}${want===st.id?'<small>⭐ 客人喜歡</small>':S.music&&S.station===st.id?'<small>播放中</small>':''}</button>`).join('')}<button data-st="off" class="${!S.music?'on':''}">🔇 關掉音樂</button></div>
 <button class="big" id="mOk">好</button>`);
 sheet.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const id=b.dataset.st;if(id==='off'){S.music=false;BGM.stop()}else{S.station=id;if(!S.music||!BGM.on){S.music=true;BGM.start(S.eq.audio||0,id)}else BGM.setStyle(id)}save();const mb=document.querySelector('[data-tool="music"]');if(mb)mb.textContent=musicLabel();musicSheet()});
 $('mOk').onclick=close}
function renderHdr(){const L=lvInfo(),TT=S.today;
 $('hdr').innerHTML=`<div><b class="store">${esc(S.store||'我的美甲店')}</b><div class="meta">${calMonth()} 月 ${dom()} 日 · 第 ${S.day} 天 · Lv.${L.lv}${S.artist.name?` · 美甲師 ${esc(S.artist.name)}`:''}</div></div><div class="pills">${TT&&TT.clock&&['morning','serve','night'].includes(S.phase)?`<span class="pill clk ${TT.clock>CLOSE_T?'late':''}">🕐 ${hm(TT.clock)}</span>`:''}<span class="pill">${money(S.cash)}</span><span class="pill rep">⭐ ${Math.round(S.rep)}</span></div>${timelineHTML()}${needsHTML()}`;
 if(TT&&TT.clock&&S.phase==='serve'){const sc=$('scene');if(sc&&TT.cur)sc.innerHTML=sceneSVG(S,getC(TT.cur.cid))}}
function render(){
 const L=lvInfo();S.lvl=L.lv;const TT=S.today;
 if(TT&&S.phase==='serve'&&TT.cur){if(TT.lastStep&&TT.lastStep!==S.step&&TT.lastStepC===TT.cur.cid)advStep(TT.lastStep,S.step);TT.lastStep=S.step;TT.lastStepC=TT.cur.cid}
 if(TT&&S.phase==='morning'){const dn=TASKS.filter(t=>TT.tasks[t.id]).length;TT.clock=600+dn*7+(TT.selfMin||0)}
 if(TT&&['morning','serve'].includes(S.phase))needTick();
 {const wasZ=document.body.classList.contains('zoom');document.body.classList.toggle('zoom',S.phase==='serve'&&['check','prep','design','cure','care'].includes(S.step)&&S.zoomPref!==false);if(!wasZ&&document.body.classList.contains('zoom')){document.body.classList.add('gmEnter');setTimeout(()=>document.body.classList.remove('gmEnter'),500)}}
 if(document.body.classList.contains('zoom'))setTimeout(()=>{const st=document.querySelector('.right .stage'),R=document.querySelector('.right');if(st&&R&&!window._zoomed){window._zoomed=1;R.scrollTop+=st.getBoundingClientRect().top-R.getBoundingClientRect().top}},60);else window._zoomed=0;
 if(window.Tutorial)Tutorial.refresh();
 renderHdr();if(TT&&TT._tl){const t=TT._tl;TT._tl=null;timelapse(t)}
 {const key=S.phase+'|'+S.step+'|'+(TT&&TT.qi);if(key!==window._lastView){window._lastView=key;window._zoomed=0;const R=document.querySelector('.right');if(R)R.scrollTop=0}}
 const cv=S.today&&S.today.cur;$('scene').innerHTML=S.phase==='trip'&&S.trip?tripSceneSVG(S):sceneSVG(S,S.phase==='serve'&&cv?getC(cv.cid):null);$('dock').innerHTML=dockHTML();renderChatDock();
 const ph=S.phase;
 if(ph==='setup')return renderSetup();
 if(ph==='limited')return renderLimited();
 if(ph==='morning')return renderMorning();
 if(ph==='serve')return renderServe();
 if(ph==='night')return renderNight();
 if(ph==='sick')return renderSick();
 if(ph==='trip')return renderTrip();
 if(ph==='contest')return renderContest();
}
function lockChips(k,list){const A=S.artist,L=lvInfo().lv;return `<div class="tabs wrapt">${list.map(([v,n,lv])=>L>=lv||A[k]===v?`<button data-a="${k}" data-v="${v}" class="${A[k]===v?'on':''}">${n}</button>`:`<button disabled class="lock">🔒 ${n} Lv.${lv}</button>`).join('')}</div>`}
const RND={store:{a:['小日子','奶霜','月光','微光','好日','甜甜','花漾','晴天','糖霜','慢活','小確幸','暖暖','薄荷','蜜桃','白日夢','街角'],b:['美甲','美甲工作室','指尖','美甲小舖','Nail','美甲沙龍','指彩所']},
 artist:['Alice','Momo','Coco','Una','Mia','Yuki','Nini','Bella','Lulu','Kiki','Ivy','Joy','小雨','阿蜜','小晴','Ken','Leo','Max'],
 lim:{a:['冬日','奶茶','微醺','星空','初雪','莓果','焦糖','月光','櫻花','海鹽','琥珀','蜜桃','霧感','冰透'],b:['貓眼','漸層','法式','暈染','碎鑽','珠光','小花','愛心','極光','鏡面']}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function rndName(k){const r=RND[k];if(k==='artist')return pick(r);return pick(r.a)+pick(r.b)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rnd]');if(!b)return;e.preventDefault();const id={store:'storeName',artist:'aName',lim:'limName'}[b.dataset.rnd],el=$(id);if(!el)return;let v,n=0;do{v=rndName(b.dataset.rnd)}while(v===el.value&&n++<5);el.value=v.slice(0,+el.maxLength||12);el.dispatchEvent(new Event('input',{bubbles:true}))});
function artistEditor(){
 const A=S.artist,ch=(k,list,lab,fmt)=>`<div class="tabs wrapt">${list.map(o=>{const val=Array.isArray(o)?o[0]:o.n||o;return `<button data-a="${k}" data-v="${val}" class="${A[k]===val?'on':''}">${fmt?fmt(o):(Array.isArray(o)?o[1]:o.n)}</button>`}).join('')}</div>`;
 const dot=c=>`<i class="dot" style="background:${c}"></i>`;
 return `<div class="artist"><svg viewBox="0 0 80 96" class="apv">${chibi(40,90,{k:1.15,skin:A.skin,hair:A.hair,shirt:A.uni,hs:A.hs,face:1,apron:1,acc:A.acc,accC:A.accC,male:A.sex==='m'})}</svg><div style="flex:1">
 <label class="lbl">美甲師名字</label><div class="nmrow"><input id="aName" maxlength="8" placeholder="自己輸入，或按骰子" value="${esc(A.name||'')}"><button type="button" class="dice" data-rnd="artist">🎲 隨機</button></div>
 <label class="lbl">性別</label><div class="tabs wrapt"><button data-sex="f" class="${A.sex!=='m'?'on':''}">👩 女生</button><button data-sex="m" class="${A.sex==='m'?'on':''}">👨 男生</button></div>
 <label class="lbl">髮型</label>${lockChips('hs',A.sex==='m'?A_STYLES.filter(x=>['crew','side','mcurl','short','wolf','punk'].includes(x[0])):A_STYLES)}</div></div>
 <label class="lbl">髮色</label><div class="tabs wrapt">${A_HAIRS.map(c=>`<button data-a="hair" data-v="${c}" class="sw2 ${A.hair===c?'on':''}">${dot(c)}</button>`).join('')}</div>
 <label class="lbl">膚色</label><div class="tabs wrapt">${SKINS.map(c=>`<button data-a="skin" data-v="${c}" class="sw2 ${A.skin===c?'on':''}">${dot(c)}</button>`).join('')}</div>
 <label class="lbl">制服顏色</label><div class="tabs wrapt">${A_UNI.map(c=>`<button data-a="uni" data-v="${c}" class="sw2 ${A.uni===c?'on':''}">${dot(c)}</button>`).join('')}</div>
 <label class="lbl">配件 <small>· 最多選 3 個（${A.acc.length}/3）</small></label><div class="tabs wrapt">${A_ACC.map(([k,n,lv])=>lvInfo().lv>=lv||A.acc.includes(k)?`<button data-acc="${k}" class="${A.acc.includes(k)?'on':''}">${n}</button>`:`<button disabled class="lock">🔒 ${n} Lv.${lv}</button>`).join('')}</div>
 <label class="lbl">配件顏色</label><div class="tabs wrapt">${A_ACCC.map(c=>`<button data-a="accC" data-v="${c}" class="sw2 ${A.accC===c?'on':''}">${dot(c)}</button>`).join('')}</div>
 <label class="lbl">個性 <small>· 選兩種（${A.pers.length}/2）</small></label><div class="tabs wrapt">${A_PERS.map(p=>`<button data-pers="${p.n}" class="${A.pers.includes(p.n)?'on':''} ${p.bad&&!p.good.includes('+')?'':''}">${p.n}</button>`).join('')}</div>
 <div class="peff">${A.pers.map(n=>{const p=A_PERS.find(x=>x.n===n);return `<div><b>${n}</b>　<span class="g">＋ ${p.good}</span>${p.bad?`　<span class="b">－ ${p.bad}</span>`:''}</div>`}).join('')}</div>
 <label class="lbl">擅長風格 <small>· 做出這個風格作品分數 +5</small></label>${ch('spec',A_SPEC)}`;
}
function bindArtist(root,rerender){const keep=()=>{const nm=root.querySelector('#aName');if(nm)S.artist.name=nm.value.trim().slice(0,8)};
 root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{keep();S.artist[b.dataset.a]=b.dataset.v;save();rerender()});
 root.querySelectorAll('[data-sex]').forEach(b=>b.onclick=()=>{keep();const m=b.dataset.sex==='m';S.artist.sex=m?'m':'f';if(m&&!['crew','side','mcurl','short','wolf','punk'].includes(S.artist.hs))S.artist.hs='side';if(!m&&['crew','side','mcurl'].includes(S.artist.hs))S.artist.hs='bun';save();rerender()});
 root.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{keep();const k=b.dataset.acc;let L=S.artist.acc.filter(x=>x!==k);if(L.length===S.artist.acc.length){if(k==='cat')L=L.filter(x=>x!=='band');if(k==='band')L=L.filter(x=>x!=='cat');L.push(k);if(L.length>3)L.shift()}S.artist.acc=L;save();rerender()});
 root.querySelectorAll('[data-pers]').forEach(b=>b.onclick=()=>{keep();const n=b.dataset.pers;let P=S.artist.pers.filter(x=>x!==n);
  if(P.length===S.artist.pers.length){const bad=A_CONFLICT.find(c=>c.includes(n)&&P.some(x=>c.includes(x)&&x!==n));if(bad){P=P.filter(x=>!bad.includes(x));toast(`「${n}」和「${bad.find(x=>x!==n)}」不能同時選`)}P.push(n);if(P.length>2)P.shift()}
  if(!P.length)P=[n];S.artist.pers=P;save();rerender()})}
function artistView(){
 open(`<h2>🧑‍🎨 美甲師設定</h2><div class="sub">外表隨時可以改；個性和擅長風格會影響經營</div><div id="aed">${artistEditor()}</div><button class="big" id="aok">完成</button>`);
 const re=()=>{$('aed').innerHTML=artistEditor();bindArtist($('aed'),re)};bindArtist($('aed'),re);
 $('aok').onclick=()=>{const nm=$('aName');if(nm)S.artist.name=nm.value.trim().slice(0,8);save();close();render()};
}
function renderSetup(){
 $('main').innerHTML=`<div class="card"><h2>歡迎開店 💅</h2><p>你在街邊頂下一間小店面，手上有 <b>NT$30,000</b> 開店資金。設備都是前任老闆留下的二手貨，該修就修、該換就換。</p>
 <label class="lbl">店名</label><div class="nmrow"><input id="storeName" maxlength="12" placeholder="自己輸入，或按骰子隨機" value="${esc(S.store||'')}"><button type="button" class="dice" data-rnd="store">🎲 隨機</button></div><h3>🧑‍🎨 你的美甲師</h3><div id="aed">${artistEditor()}</div>
 <p class="small">每個月要先設計 3 款「月限定款」並定價，客人會從中挑選。</p><button class="big" id="go">開始設計本月限定款</button></div>`;
 const re=()=>{const sn=$('storeName').value;$('aed').innerHTML=artistEditor();bindArtist($('aed'),re);$('storeName').value=sn};bindArtist($('aed'),re);
 $('go').onclick=()=>{const nm=$('aName');if(nm)S.artist.name=nm.value.trim().slice(0,8);S.store=($('storeName').value.trim()||'我的美甲店').slice(0,12);S.phase='limited';S.limDraft=0;S.limited=[];D.nails=Array.from({length:5},()=>blank('杏仁'));D.sel=[1,1,1,1,1];save();render()};
}
const LNAME=['A','B','C'];
function renderLimited(){
 const i=S.limDraft;D.idp='lm';
 $('main').innerHTML=`<div class="card"><h2>${calMonth()} 月限定款 ${LNAME[i]}（${i+1}/3）</h2><p class="small">設計一款這個月主打的款式並定價。越精緻越吸引人，但定價太高會比較少人點。</p>
 <label class="lbl">款式名稱</label><div class="nmrow"><input id="limName" maxlength="10" placeholder="自己輸入，或按骰子隨機" value=""><button type="button" class="dice" data-rnd="lim">🎲 隨機</button></div>
 <label class="lbl">定價</label><div class="tabs" id="prices">${[890,1190,1490,1790,2190].map((p,k)=>`<button data-p="${p}" class="${k===1?'on':''}">${money(p)}</button>`).join('')}</div></div>
 <div id="designer">${designerHTML()}</div><button class="big" id="saveLim">儲存限定款 ${LNAME[i]}</button>
 <button class="big ghost" id="skipLim">${i===0?'這個月先不做限定款':`做 ${i} 款就好，直接開店`}</button>
 <p class="small" style="text-align:center">${i===0?'不做的話：這個月不會有點限定款的客人，路過被吸引的客人也會變少，營收可能受影響。':'限定款越多款，被吸引來的客人越多。'}</p>`;
 $('skipLim').onclick=()=>{S.limDraft=3;toast(S.limited.length?`本月限定款 ${S.limited.length} 款，開店囉`:'這個月不做限定款');save();startDay()};
 let price=1190;$('prices').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;price=+b.dataset.p;$('prices').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
 $('saveLim').onclick=()=>{if(!D.nails.every(n=>n.c)){toast('五隻指甲都要上色喔');return}
  S.limited.push({name:($('limName').value.trim()||`${calMonth()}月限定${LNAME[i]}`).slice(0,10),price,nails:JSON.parse(JSON.stringify(D.nails))});
  S.limDraft++;D.nails=Array.from({length:5},()=>blank('杏仁'));D.sel=[1,1,1,1,1];
  if(S.limDraft>=3){toast('本月限定款設計完成！');save();startDay()}else{save();render()}};
}
function missionsHTML(){return `<div class="mis">${S.today.dayM.map(m=>{const d=MPOOL.find(x=>x.id===m.id);return`<span class="${m.done?'ok':''}">${m.done?'✅ ':''}${d.t} <b>${Math.min(m.p,d.g)}/${d.g}</b></span>`}).join('')}</div>`}
function renderMorning(){
 const T=S.today;
 const evs=T.events.filter(e=>!e.done).map((e,k)=>{
  if(e.kind==='broken')return `<div class="ev bad"><b>⚠ ${EQ(e.id).n}壞了</b><p>${BROKEN_TXT[e.id]}</p><div class="row"><button data-ev="${k}" data-do="fix">叫師傅修（${money(repairCost(e.id))}）</button><button data-ev="${k}" data-do="shop">直接換新</button><button data-ev="${k}" data-do="skip">先撐著</button></div></div>`;
  if(e.kind==='supply')return `<div class="ev"><b>📦 耗材快用完了</b><p>卸甲棉、甘油、酒精棉都快見底。</p><div class="row"><button data-ev="${k}" data-do="buy">補貨（NT$1,200）</button><button data-ev="${k}" data-do="skip">今天先省著用</button></div></div>`;
 }).join('');
 const can=TASKS.filter(t=>t.req).every(t=>T.tasks[t.id]);
 const log=TASKS.filter(t=>typeof T.tasks[t.id]==='string').map(t=>`<div class="lg">✅ ${t.t}：${T.tasks[t.id]}</div>`).join('');
 $('main').innerHTML=`<div class="card"><h2>☀️ 開店前準備</h2><p class="small">直接點上面店裡發亮「!」的東西來準備開店，清單可以從畫面左上角展開。</p>${AUTO_ALL()&&TASKS.some(t=>!T.tasks[t.id]&&AUTO_T.includes(t.id)&&(!t.need||t.need()))?'<button class="big ghost" id="allTasks">⚡ 開店準備一次做完</button>':''}${evs}${log?`<div class="logs">${log}</div>`:''}
 <button class="big" id="openShop" ${can?'':'disabled'}>${can?'開門營業 🔓':`還差：${TASKS.filter(t=>t.req&&!T.tasks[t.id]).map(t=>t.t).join('、')}`}</button></div>`;
 $('main').querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>doEvent(+b.dataset.ev,b.dataset.do));
 {const at=$('allTasks');if(at)at.onclick=()=>{const ids=TASKS.filter(t=>!T.tasks[t.id]&&AUTO_T.includes(t.id)&&(!t.need||t.need())).map(t=>t.id);ids.forEach(id=>{const r=doTask(id)});const left=TASKS.filter(t=>!T.tasks[t.id]&&(!t.need||t.need())).map(t=>t.t);toast(`✅ 準備好了 ${ids.length} 項${left.length?`；「${left.join('、')}」要自己點（可以略過）`:''}`)}}
 $('openShop').onclick=()=>{T.queue=buildQueue();T.qi=0;T.clock=Math.max(T.clock||OPEN_T,OPEN_T);const gap=180;T.appt=T.queue.map((_,i)=>OPEN_T+i*gap);S.phase='serve';genChores();if(T.story)setTimeout(()=>toast(T.story),1400);nextCustomer()};
}
// 之後正式上線可改成月卡才開放：把 AUTO_ALL 設成 ()=>S.pass
const AUTO_ALL=()=>true;
const AUTO_T=['ac','air','open','steril','line','dm'];
function doTask(id){
 const T=S.today;if(T.tasks[id])return;
 if(id==='ac'){T.tasks.ac=S.broken.ac?'冷氣壞了，今天會比較熱…':hot()?'冷氣開到 25 度':'今天不熱，開送風就好'}
 else if(id==='air'){T.tasks.air=S.broken.air?'清淨機一直嗶嗶叫…該換濾網了':'清淨機開到自動模式'}
 else if(id==='open'){T.tasks.open='招牌亮了，燈也開好了'}
 else if(id==='steril'){T.sterilized=true;T.tasks.steril=S.broken.steril?'消毒機壞了，改用酒精擦':'工具消毒完成'}
 else if(id==='line'){const q=S.roster.filter(c=>c.booked===S.day);let ns='';q.forEach(c=>{if(Math.random()<.1){c.booked=null;S.m.noshow++;S.m.deposit+=300;S.cash+=300;S.m.rev+=300;ns+=`${c.name} 沒來也沒回訊息（定金 NT$300 沒收）。`}});
  T.tasks.line=(q.length?`今天有 ${q.length} 位熟客預約。`:'今天沒有熟客預約，靠新客和散客。')+ns}
 else if(id==='post')return postDialog();
 else if(id==='dm'){const ok=Math.random()<.6+S.followers/3000;T.walkin=ok?1:0;T.tasks.dm=ok?'有人問今天下午有沒有空 → 多一位客人':'都是問價錢的，沒約成'}
 else if(id==='check')return equipShop(true);
 else T.tasks[id]=true;
 save();render();
}
function phoneDialog(){const T=S.today;
 open(`<h2>📱 店裡的工作手機</h2><p class="sub">LINE 有新訊息</p><div class="opts"><button data-ph="line" ${T.tasks.line?'disabled':''}>查看今日預約${T.tasks.line?'<small>✓ 已看過</small>':'<small>必做</small>'}</button><button data-ph="dm" ${T.tasks.dm?'disabled':''}>回覆私訊詢問${T.tasks.dm?'<small>✓ 已回覆</small>':'<small>有機會多一位臨時客</small>'}</button></div><button class="big ghost" id="cl">放下手機</button>`);
 sheet.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>{close();doTask(b.dataset.ph);const r=T.tasks[b.dataset.ph];if(typeof r==='string')toast(r)});$('cl').onclick=close}
$('scene').addEventListener('click',e=>{const sp=e.target.closest('[data-spot]');if(!sp||S.phase!=='morning')return;const id=sp.dataset.spot;
 if(id==='phone')return phoneDialog();if(S.anim||S.today.tasks[id])return;artistWalk(id,()=>{doTask(id);const r=S.today.tasks[id];if(typeof r==='string')toast(r)})});
function dockHTML(){
 if(!S.today||!['morning','serve','night'].includes(S.phase))return '';
 const T=S.today,list=TASKS.filter(t=>!t.need||t.need());
 const done=list.filter(t=>T.tasks[t.id]).length,mdone=T.dayM.filter(m=>m.done).length,open=S.dockOpen;
 const head=S.phase==='morning'?`📋 開店清單 ${done}/${list.length}`:`🎯 今日任務 ${mdone}/3`;
 let body='';
 if(open){if(S.phase==='morning')body=list.map(t=>`<div class="di ${T.tasks[t.id]?'ok':''}" data-hint="${t.id}"><span>${T.tasks[t.id]?'✅':'⬜'}</span><div>${t.t}${t.req?' <em>必做</em>':''}<small>${T.tasks[t.id]?'完成':t.where}</small></div></div>`).join('');
  body+=`<div class="dsub">🎯 今日任務</div>`+T.dayM.map(m=>{const d=MPOOL.find(x=>x.id===m.id);return`<div class="di ${m.done?'ok':''}"><span>${m.done?'✅':'⬜'}</span><div>${d.t}<small>${Math.min(m.p,d.g)}/${d.g} · 獎金 ${money(d.r)}</small></div></div>`}).join('');
  {const FE=festOf(S);if(FE){const q=fqOf(FE);body+=`<div class="dsub">${FE.ic} ${FE.n}活動（點「🎉 活動」看詳情）</div>`+Object.entries(FE.quest).map(([k,n])=>`<div class="di ${q[k]>=n?'ok':''}"><span>${q[k]>=n?'✅':'⬜'}</span><div>${FQ_TXT[k].replace('N',n)}<small>${Math.min(q[k],n)}/${n}</small></div></div>`).join('')}}
  {const W=S.travel&&S.travel.wish&&TRIPS.find(t=>t.id===S.travel.wish);if(W){const p=Math.min(100,Math.round(S.cash/W.cost*100));body+=`<div class="dsub">✈️ 旅行願望（點「✈️ 旅行」）</div><div class="di ${p>=100?'ok':''}"><span>${W.ic}</span><div>存錢去${W.n}<small>${money(Math.min(S.cash,W.cost))} / ${money(W.cost)}（${p}%）${p>=100?' · 可以出發了！':''}</small></div></div>`}}
  if(T.chores)body+=`<div class="dsub">🏪 店務（點上方「休息／店務」）</div>`+T.chores.filter(choreAvail).map(ch=>`<div class="di ${ch.done?'ok':''}"><span>${ch.done?'✅':'⬜'}</span><div>${CHORES.find(c=>c.id===ch.id).t}</div></div>`).join('')}
 return `<div class="dock ${open?'open':''}"><button class="dh" id="dockT">${head} ${open?'▴':'▾'}</button>${open?`<div class="db">${body}</div>`:''}</div>`;
}
document.addEventListener('click',e=>{if(e.target.closest('#dockT')){S.dockOpen=!S.dockOpen;$('dock').innerHTML=dockHTML()}});
function postDialog(){
 const best=S.best;
 open(`<h2>📸 發文招攬</h2><p class="sub">選一種貼文，會影響明天的客人數和粉絲數</p><div class="opts">
 <button data-post="work" ${best?'':'disabled'}>作品照<small>${best?`用你最高分的作品（${best.score} 分）`:'還沒有作品'}</small></button>
 <button data-post="lim">限定款宣傳<small>主打本月 3 款限定</small></button>
 <button data-post="shop">店內環境照<small>展示品越好越吸睛（目前：${EQ('display').tiers[S.eq.display][0]}）</small></button></div>`);
 sheet.querySelectorAll('[data-post]').forEach(b=>b.onclick=()=>{const k=b.dataset.post;
  const gain=k==='work'?Math.round(10+best.score/4):k==='lim'?14:6+eff('display','draw',0)*6;
  S.followers+=gain;S.nextPostBoost=gain>=20?1:0;if(k==='lim')S.today.limPost=1;
  S.today.tasks.post=`發了${k==='work'?'作品照':k==='lim'?'限定款':'環境照'}，粉絲 +${gain}${S.nextPostBoost?'，明天會多一位客人':''}`;close();toast(S.today.tasks.post);save();render()});
}
function doEvent(k,act){
 const e=S.today.events[k];
 if(e.kind==='broken'){
  if(act==='fix'){const c=repairCost(e.id);if(S.cash<c){toast('現金不夠');return}S.cash-=c;S.m.cost.repair+=c;S.today.costs+=c;S.broken[e.id]=0;S.cond[e.id]=75;e.done=1;toast(`${EQ(e.id).n}修好了`)}
  else if(act==='shop'){equipShop(true);return}
  else{e.done=1;toast('先撐著…今天要小心')}}
 else{if(act==='buy'){S.cash-=1200;S.m.cost.stock+=1200;S.today.costs+=1200}else S.today.noSupply=1;e.done=1}
 save();render();
}

// ================= 服務流程 =================
function nextCustomer(){
 const T=S.today;
 if(T.qi>=T.queue.length){S.phase='night';T.cur=null;save();render();return}
 const c=getC(T.queue[T.qi]);T.cur=makeVisit(c);S.step='greet';T.cur.t0=null;T.lastStep=null;
 if(c.trait==='late')T.cur.ev.late=1;
 if(T.appt&&T.clock){const arr=T.appt[T.qi]+(c.trait==='late'?30:0);T.cur.arr=arr;
  if(T.clock<arr-15&&T.brkFor!==T.qi){T.brkFor=T.qi;T.cur=null;S.step='break';save();renderHdr();const bk={arr,name:c.name};$('main').innerHTML=`<div class="card"><h2>☕ 空檔中</h2><p class="small">下一位 ${esc(c.name)} ${hm(arr)} 到。趁現在喝水、吃東西、上廁所吧！</p><button class="big" id="brkBtn">打開休息選單</button></div>`;$('brkBtn').onclick=()=>selfSheet(bk);selfSheet(bk);return}
  if(T.clock<arr){const gap=arr-T.clock;T.clock=arr;setTimeout(()=>toast(gap>=40?`☕ 空檔 ${gap} 分鐘，整理桌面、喝杯咖啡。${hm(arr)} ${c.name} 到了`:`🕐 ${hm(arr)} ${c.name} 準時到了`),300)}
  else if(T.clock-arr>=10){T.cur.wait=Math.round(T.clock-arr);setTimeout(()=>toast(`⏳ ${c.name} 已經在門口等了 ${T.cur.wait} 分鐘…`),300)}}
 save();render();playAnim('enter',1250,()=>{const v=S.today.cur;v.flags.slipper=1;save();playAnim('slipper',1300,()=>{renderServe();$('scene').innerHTML=sceneSVG(S,getC(v.cid))})});
}
let animT=null;
function confetti(){const box=document.createElement('div');box.className='confetti';box.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#e8899c','#f2d16b','#9fd1b8','#7fa8d8','#c9a0dc'][i%5]};animation-delay:${Math.random()*.4}s;transform:rotate(${Math.random()*360}deg)"></i>`).join('');document.body.appendChild(box);setTimeout(()=>box.remove(),2600)}
function playAnim(kind,ms,after){if(FAST()&&['enter','seat','leave','slipper','wash','toilet'].includes(kind))ms=Math.min(ms,kind==='leave'?700:450);S.anim={kind};const cv=S.today&&S.today.cur;$('scene').innerHTML=sceneSVG(S,cv?getC(cv.cid):null);document.body.classList.add('busy');
 clearTimeout(animT);animT=setTimeout(()=>{S.anim=null;document.body.classList.remove('busy');if(after)after();else{const c2=S.today&&S.today.cur;$('scene').innerHTML=sceneSVG(S,c2?getC(c2.cid):null)}},ms)}
const WALK_TO={open:[62,188],ac:[300,186],air:[54,186],steril:[312,186],post:[258,188],
 wc:[117,150,'',1],meal:[300,186,'🍱'],sweep:[78,190,'🧹 吸地中'],restock:[176,186,'📦'],towel:[117,150,'🧺',1],parcel:[38,188,'📮'],sample:[200,188,'💅'],story:[258,188,'📸']};
function artistWalk(id,after){if(S.anim)return;const w=WALK_TO[id];if(!w){if(after)after();return}
 const ms=FAST()?1100:2600;S.anim={kind:'awalk',to:[w[0],w[1]],txt:w[2]||'',fade:!!w[3],ms};const cv=S.today&&S.today.cur;$('scene').innerHTML=sceneSVG(S,cv&&S.step!=='break'?getC(cv.cid):null);document.body.classList.add('busy');
 clearTimeout(animT);animT=setTimeout(()=>{S.anim=null;document.body.classList.remove('busy');const c2=S.today&&S.today.cur;$('scene').innerHTML=sceneSVG(S,c2&&S.step!=='break'?getC(c2.cid):null);if(after)after()},ms)}
function maybeIncident(){const T=S.today;if(!T||S.phase!=='serve'||T.collapsed)return;if(Math.random()>.09)return;
 if(Math.random()<.6){T.mess=T.mess||[];if(T.mess.length>=2)return;const free=MESS_SPOTS.map((m,i)=>i).filter(i=>!T.mess.includes(i));if(!free.length)return;const i=rand(free);T.mess.push(i);
  setTimeout(()=>toast(`😣 突發狀況：${MESS_SPOTS[i][3]}！點店內的 ${MESS_SPOTS[i][2]} 清掉（不然客人會覺得髒）`),1200)}
 else{const cand=['drill','lamp','desklamp','air','ac'].filter(id=>!S.broken[id]&&S.eq[id]!=null);if(!cand.length)return;const id=rand(cand);S.broken[id]=1;
  setTimeout(()=>{const c=repairCost(id);open(`<h2>🔧 突發狀況！</h2><p>${EQ(id).icon} ${EQ(id).n}突然壞掉了：${BROKEN_TXT[id]||'怪怪的'}</p><div class="row" style="flex-direction:column;gap:8px"><button class="big" id="fixNow">緊急叫修（${money(c)}・花 30 分鐘）</button><button class="big ghost" id="fixLater">先撐著用，打烊再說（之後會變慢、扣分）</button></div>`);
   $('fixNow').onclick=()=>{if(S.cash<c)return toast('現金不夠…只能先撐著');S.cash-=c;S.m.cost.repair+=c;S.today.costs+=c;S.broken[id]=0;S.cond[id]=Math.max(S.cond[id],70);S.today.clock+=30;close();save();render();toast('🔧 師傅修好了，客人等了一下')};
   $('fixLater').onclick=()=>{close();save();render()}},1300)}}
document.addEventListener('click',e=>{const sp=e.target.closest('[data-mess]');if(!sp||S.phase!=='serve')return;const T=S.today,i=+sp.dataset.mess;T.mess=(T.mess||[]).filter(x=>x!==i);T.clock+=3;save();toast('🧽 清乾淨了！');render()});
function collapse(kind){const T=S.today;if(T.collapsed)return;window.track&&track('faint',{kind,game_day:S.day});T.collapsed=1;clearTimeout(animT);S.anim=null;document.body.classList.remove('busy');document.body.classList.remove('zoom');const days=kind==='food'?2:1,med=kind==='food'?2200:1500,v=T.cur;
 S.sickDays=days;S.cash-=med;S.m.cost.repair+=med;T.costs+=med;S.rep=clamp(S.rep-3,0,100);
 const left=T.queue?T.queue.length-T.qi-(v?1:0):0;T.qi=T.queue?T.queue.length:0;T.cur=null;close();
 open(`<h2>😵 美甲師${kind==='food'?'低血糖':'脫水'}暈倒了！</h2><p>${kind==='food'?'一整天沒好好吃飯，眼前一黑…':'太久沒喝水，頭好暈…'}被送到醫院吊點滴。</p>
 <div class="ev bad"><b>後果</b><p>・醫藥費 ${money(med)}<br>・${v?'正在做的客人沒收到錢，':''}${left>0?`後面 ${left} 位客人取消預約`:'今天提早打烊'}<br>・醫生說要在家休息 ${days} 天，店不能開（房租照付）<br>・聲望 -3</p></div>
 <p class="small">💡 記得：有空檔就吃東西、喝水，美甲師狀態條變紅就要照顧自己！</p><button class="big" id="sickOk">回家休息…</button>`);
 $('sickOk').onclick=()=>{close();S.phase='night';save();render()};save()}
function sickDay(){const rent=Math.round(RENT/PER_MONTH);S.cash-=rent;S.m.cost.rent+=rent;S.sickDays--;S.today={tasks:{},events:[],qi:0,queue:[],earn:0,costs:rent,results:[],dayM:genMissions(),closed:1,sick:1};
 S.phase='sick';save();renderSick()}
function renderSick(){const rent=Math.round(RENT/PER_MONTH);
 $('main').innerHTML=`<div class="card"><h2>🛌 在家休養中</h2><p>第 ${S.day} 天，店休一天。好好吃飯、睡覺、補充水分。</p><p class="small">房租照付：${money(rent)}${S.sickDays?`　·　還要再休息 ${S.sickDays} 天`:'　·　明天可以回去開店了！'}</p><button class="big" id="sickNext">${S.sickDays?'再休息一天':'明天回去開店 💪'}</button></div>`;
 $('sickNext').onclick=()=>{if(gameMD(S).d===30)return monthReport(true);S.day++;startDay()}}
// ================= 旅行 =================
const tripFam=id=>FAMILIES.find(f=>f.id===id);
function tripSheet(){const TV=S.travel,L=lvInfo().lv,canGo=['morning','night'].includes(S.phase);
 const RGK=TV.rg||'tw';const rgTabs=`<div class="tabs trg">${TRIP_RG.filter(([k])=>TRIPS.some(t=>t.rg===k)).map(([k,n])=>`<button data-trg="${k}" class="${k===RGK?'on':''}">${n}</button>`).join('')}</div>`;
 const rows=TRIPS.filter(t=>t.rg===RGK).map(t=>{const been=TV.been[t.id]||0,got=TV.souv.filter(s=>t.souv.includes(s)).length,lock=t.lv>L,w=TV.wish===t.id,p=Math.min(100,Math.round(S.cash/t.cost*100));
  return `<div class="trip ${lock?'lockd':''} ${w?'wish':''}"><div class="tph"><b>${t.ic} ${t.n}</b><span>${t.days} 天・${money(t.cost)}</span></div>
  <small>靈感：${t.insp}　·　${been?`去過 ${been} 次`:`第一次去會解鎖「${tripFam(t.fam).n}」20 色`}　·　紀念品 ${got}/${t.souv.length}</small>
  ${lock?`<div class="small">🔒 Lv.${t.lv} 解鎖</div>`:`<div class="cond"><b><i style="width:${p}%;background:${p>=100?'#8fc18a':'#e8a3b4'}"></i></b><small>存款 ${p}%</small></div>
  <div class="row"><button data-wish="${t.id}">${w?'★ 願望中':'☆ 設為願望'}</button><button data-go="${t.id}" ${S.cash<t.cost||!canGo?'disabled':''}>✈️ 出發</button></div>`}</div>`}).join('');
 open(`<h2>✈️ 旅行願望清單</h2><div class="sub">現金 ${money(S.cash)}　·　旅行時店休、房租照付，但會帶回新顏色、紀念品和設計靈感</div>
 ${TV.insp&&S.day<=TV.insp.until?`<div class="evbox"><b>✨ ${TV.insp.from}的靈感還在</b><small>不挑款、許願款設計分 +${TV.insp.v}，到第 ${TV.insp.until} 天</small></div>`:''}
 ${canGo?'':'<p class="small warn">營業中不能出發，開店前或打烊後再來安排。</p>'}${rgTabs}${rows}
 ${(TV.decor||[]).length||TV.gifts?`<div class="evbox"><b>🏠 店裡的旅行擺飾：${(TV.decor||[]).join(' ')||'還沒有'}</b><small>每個擺飾讓客人滿意度 +1（最多 +3）${TV.gifts?`　·　還有 ${TV.gifts} 份伴手禮可以送客人`:''}</small></div>`:'<p class="small">💡 收齊一個地方的 3 個紀念品，或在收集小遊戲拿到 9 個以上，就能帶回特殊擺飾放在店裡。</p>'}
 ${(TV.photos||[]).length?`<h3>📷 旅行相簿（${TV.photos.length}）</h3><div class="album">${TV.photos.slice(-9).reverse().map(photoCardSVG).join('')}</div>`:''}
 ${TV.souv.length?`<h3>🧳 收藏冊（${TV.souv.length}）</h3><div class="souv">${TV.souv.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`:''}<button class="big ghost" id="cl">關閉</button>`);
 $('cl').onclick=close;
 sheet.querySelectorAll('[data-wish]').forEach(b=>b.onclick=()=>{TV.wish=TV.wish===b.dataset.wish?null:b.dataset.wish;save();render();tripSheet();if(TV.wish)toast('⭐ 加到願望了，進度會顯示在今日任務裡')});
 sheet.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>tripConfirm(b.dataset.go));
 sheet.querySelectorAll('[data-trg]').forEach(b=>b.onclick=()=>{TV.rg=b.dataset.trg;tripSheet()});}
function tripConfirm(id){const t=TRIPS.find(x=>x.id===id),rent=Math.round(RENT/PER_MONTH),mn=S.phase==='morning';
 open(`<h2>${t.ic} 確定要去${t.n}嗎？</h2><div class="bill"><div><span>機票＋住宿</span><b>-${money(t.cost)}</b></div><div><span>店休 ${t.days} 天的房租</span><b>-${money(rent*t.days)}</b></div><div><span>這幾天的營業收入</span><b>沒有</b></div></div>
 <p class="small">${mn?'今天就出發，今天的店不開。':'明天出發，回來隔天就能開店。'}已經預約的熟客會改約，不會扣聲望。旅行中每天可以選一個行程，收集紀念品和靈感。</p>
 <div class="pvrow"><button class="big ghost" id="tcNo">再想想</button><button class="big" id="tcGo">出發 ✈️</button></div>`);
 $('tcNo').onclick=tripSheet;$('tcGo').onclick=()=>{if(S.cash<t.cost)return toast('現金不夠');S.cash-=t.cost;S.m.cost.travel=(S.m.cost.travel||0)+t.cost;if(S.today)S.today.costs=(S.today.costs||0)+t.cost;
  S.trip={id,left:t.days,day:0,insp:0,got:[],log:[]};const d0=mn?S.day:S.day+1;S.roster.forEach(c=>{if(c.booked>=d0&&c.booked<d0+t.days)c.booked+=t.days});if(S.travel.wish===id)S.travel.wish=null;close();save();
  window.track&&track('trip',{place:t.id,game_day:S.day});if(mn)tripDay();else{render();toast(`🧳 行李收好了，明天出發去${t.n}！`)}}}
function tripDay(){const t=TRIPS.find(x=>x.id===S.trip.id),rent=Math.round(RENT/PER_MONTH);S.cash-=rent;S.m.cost.rent+=rent;
 S.today={tasks:{},events:[],qi:0,queue:[],earn:0,costs:rent,results:[],dayM:genMissions(),closed:1,trip:1};
 S.trip.day++;S.trip.left--;S.trip.done=0;const pool=t.acts.map((a,i)=>i).sort(()=>Math.random()-.5);S.trip.opts=pool.slice(0,3);S.phase='trip';save();render()}
function renderTrip(){const R=S.trip,t=TRIPS.find(x=>x.id===R.id),X=TRIP_X[t.id];const sc=$('scene');if(sc)sc.innerHTML=tripSceneSVG(S);
 const KIND=a=>a[4]?['📸','拍照小遊戲']:a[3]?['🛍','收集小遊戲']:['🎨','配色小遊戲'];
 const head=`<div class="card tripcard"><div class="tripbg">${t.ic}</div><h2>${t.ic} ${t.n}旅行・第 ${R.day}/${t.days} 天</h2><p class="small">店休中・房租照付 ${money(Math.round(RENT/PER_MONTH))}　·　靈感 ✨${R.insp}　·　紀念品 🧳${R.got.length}${S.travel.gifts?`　·　伴手禮 🎁${S.travel.gifts}`:''}</p>`;
 const log=R.log.length?`<div class="bill">${R.log.slice(-4).map(l=>`<div><span>${esc(l)}</span></div>`).join('')}</div>`:'';
 const photoBtn=R.photoDay===R.day?'':`<button class="big ghost" id="tPhoto">📸 拍一張紀念照（每天一次）</button>`;
 const giftBtn=!R.left&&R.done&&!R.giftDone?`<div class="evbox"><b>🎁 帶伴手禮回去分享給客人？</b><small>${X.gift[0]}，每份 ${money(X.gift[1])}。之後客人來時可以送，滿意度、好評都會加分</small><div class="row tgift">${[3,6,10].map(n=>`<button data-gift="${n}" ${S.cash<n*X.gift[1]?'disabled':''}>${n} 份 · ${money(n*X.gift[1])}</button>`).join('')}<button data-gift="0">不用了</button></div></div>`:'';
 if(!R.done){$('main').innerHTML=head+`<p>今天想去哪裡？</p><div class="tacts">${R.opts.map(i=>{const a=t.acts[i],[ic,kn]=KIND(a);return `<button class="tact" data-ta="${i}"><b>${a[0]}</b><small>${a[1]}${a[5]?`（多花 ${money(a[5])}）`:''}</small><em>${ic} ${kn}</em></button>`}).join('')}</div>${photoBtn}${log}</div>`;}
 else $('main').innerHTML=head+`<p>✅ 今天的行程結束了</p>${photoBtn}${giftBtn}${log}<button class="big" id="tripNext" ${giftBtn?'disabled':''}>${R.left?'回飯店睡覺，明天繼續玩 😴':'回家，明天開店 🏠'}</button></div>`;
 document.querySelectorAll('[data-ta]').forEach(b=>b.onclick=()=>{const a=t.acts[+b.dataset.ta];
  if(a[5]){if(S.cash<a[5])return toast('現金不夠，換個行程吧');S.cash-=a[5];S.m.cost.travel=(S.m.cost.travel||0)+a[5];S.today.costs+=a[5]}
  const fin=(kind,sc)=>{let msg=a[0].slice(0,2)+' '+a[1];let g=a[2];
   if(kind==='color'){g=Math.max(1,Math.round(a[2]*(.5+sc/100)));msg+=`，配色對了 ${sc/25} 題`}
   R.insp+=g;msg+=`，靈感 +${g}`;
   const left=t.souv.filter(s=>!S.travel.souv.includes(s)&&!R.got.includes(s));
   const getS=kind==='catch'?(sc>=4||(a[3]&&sc>=2)):(Math.random()<.25);
   if(getS&&left.length){const s=rand(left);R.got.push(s);msg+=`，帶回「${s}」🧳`}else if(kind==='catch'&&sc>=4){R.insp+=1;msg+='，靈感再 +1'}
   if(kind==='catch'&&sc>=9&&!(S.travel.decor||[]).includes(X.deco[0])){R.deco=1;msg+=`，還找到超稀有的「${X.deco[1]}」${X.deco[0]}！`}
   if(kind==='photo')msg+=savePhoto(t,sc);
   R.log.push(`第 ${R.day} 天：${msg}`);R.done=1;save();renderTrip()};
  if(a[4])mgPhoto(t,sc=>fin('photo',sc));else if(a[3])mgCatch(t,sc=>fin('catch',sc));else mgColor(t,sc=>fin('color',sc))});
 const tp=$('tPhoto');if(tp)tp.onclick=()=>mgPhoto(t,sc=>{R.photoDay=R.day;R.log.push(`第 ${R.day} 天：📸 紀念照`+savePhoto(t,sc));save();renderTrip()});
 document.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{const n=+b.dataset.gift,c=n*X.gift[1];if(n){if(S.cash<c)return;S.cash-=c;S.m.cost.travel=(S.m.cost.travel||0)+c;S.today.costs+=c;S.travel.gifts=(S.travel.gifts||0)+n;S.travel.giftName=t.n+X.gift[0];R.log.push(`🎁 買了 ${n} 份${X.gift[0]}`)}R.giftDone=1;save();renderTrip()});
 const tn=$('tripNext');if(tn)tn.onclick=()=>{if(!R.left)tripEnd();if(gameMD(S).d===30)return monthReport(true);S.day++;startDay()}}
function savePhoto(t,sc){const X=TRIP_X[t.id],P=S.travel.photos||(S.travel.photos=[]);P.push({place:t.id,mark:rand(X.marks),score:sc,day:S.trip.day});if(P.length>30)P.shift();
 const f=5+Math.round(sc/5);S.followers=(S.followers||0)+f;if(sc>=80)S.nextPostBoost=1;return `，拍到 ${sc} 分的照片，發限動粉絲 +${f}${sc>=80?'（明天客人會變多）':''}`}
// ---- 旅行小遊戲 ----
function mgPhoto(t,cb){const X=TRIP_X[t.id],mk=rand(X.marks),tx=20+Math.random()*60;
 open(`<h2>📸 拍照小遊戲</h2><div class="sub">框框移到 ${mk} 正中間時，按快門！</div><div class="mgbox" style="background:linear-gradient(${X.bg[0]},${X.bg[1]} 60%,${X.bg[2]} 60%)"><div class="mgmark" style="left:${tx}%">${mk}</div><div class="mgframe" id="mgf"></div></div><button class="big" id="mgShot">📸 按快門</button>`);
 let x=0,dir=1,on=true,last=performance.now();const sp=55+Math.random()*25,f=$('mgf');
 const step=now=>{if(!on)return;x+=dir*sp*(now-last)/1000;last=now;if(x>100){x=100;dir=-1}if(x<0){x=0;dir=1}f.style.left=x+'%';requestAnimationFrame(step)};requestAnimationFrame(step);
 $('mgShot').onclick=()=>{if(!on)return;on=false;const sc=clamp(Math.round(100-Math.abs(x-tx)*3),10,100);f.classList.add('flash');
  $('mgShot').textContent=sc>=90?`✨ 完美！${sc} 分`:sc>=70?`👍 不錯！${sc} 分`:`😅 有點歪…${sc} 分`;setTimeout(()=>{close();cb(sc)},1100)}}
function mgCatch(t,cb){const X=TRIP_X[t.id],good=[...X.marks,'🎁','🛍️','✨',X.deco[0]],bad=['💸','🌧️'];let n=0,left=8,on=true;
 open(`<h2>🛍 收集小遊戲</h2><div class="sub">8 秒內點越多好東西越好（別點到 💸 🌧️）</div><div class="mgtop"><b id="mgN">🧺 0</b><b id="mgT">⏱ 8</b></div><div class="mgbox" id="mgB" style="background:linear-gradient(${X.bg[1]},${X.bg[2]})"></div>`);
 const B=$('mgB');const spawn=()=>{if(!on)return;const isBad=Math.random()<.22,e=document.createElement('span');e.className='mgitem';e.textContent=isBad?rand(bad):rand(good);e.style.left=(8+Math.random()*78)+'%';e.style.top=(8+Math.random()*70)+'%';
  e.onpointerdown=ev=>{ev.preventDefault();if(!on)return;n=Math.max(0,n+(isBad?-1:1));e.classList.add('got');$('mgN').textContent='🧺 '+n;setTimeout(()=>e.remove(),200)};B.appendChild(e);setTimeout(()=>e.remove(),1300);setTimeout(spawn,380+Math.random()*260)};spawn();
 const tm=setInterval(()=>{left--;const T2=$('mgT');if(T2)T2.textContent='⏱ '+left;if(left<=0){clearInterval(tm);on=false;B.innerHTML=`<div class="mgend">收集了 ${n} 個！</div>`;setTimeout(()=>{close();cb(n)},1100)}},1000)}
function mgColor(t,cb){const cs=COLORS.filter(c=>c.fam===t.fam);let r=0,ok=0;
 const round=()=>{if(r>=4){close();return cb(ok*25)}r++;const tg=rand(cs),opts=[tg,...cs.filter(c=>c!==tg).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
  open(`<h2>🎨 配色小遊戲 ${r}/4</h2><div class="sub">把眼前看到的顏色記下來：哪一個是「${esc(tg.n)}」？</div><div class="mgtarget" style="background:${tg.h}"></div><div class="mgopts">${opts.map(c=>`<button data-mc="${esc(c.n)}" style="background:${c.h}"></button>`).join('')}</div><p class="small">答對 ${ok} 題</p>`);
  sheet.querySelectorAll('[data-mc]').forEach(b=>b.onclick=()=>{const good=b.dataset.mc===tg.n;if(good)ok++;b.classList.add(good?'right':'wrong');setTimeout(round,450)})};round()}
function tripEnd(){const R=S.trip,t=TRIPS.find(x=>x.id===R.id),TV=S.travel,first=!TV.been[t.id];
 TV.been[t.id]=(TV.been[t.id]||0)+1;R.got.forEach(s=>{if(!TV.souv.includes(s))TV.souv.push(s)});S.st.trips=(S.st.trips||0)+1;
 if(first)COLORS.filter(c=>c.fam===t.fam).forEach(c=>{if(!S.own.includes(c.n))S.own.push(c.n)});
 {const X=TRIP_X[t.id],D=TV.decor||(TV.decor=[]);if(!D.includes(X.deco[0])&&(R.deco||t.souv.every(s=>TV.souv.includes(s)))){D.push(X.deco[0]);S.rep=clamp(S.rep+2,0,100);setTimeout(()=>toast(`${X.deco[0]} 「${X.deco[1]}」擺進店裡了！客人會覺得店很有故事，聲望 +2`),3200)}}
 const v=clamp(2+Math.round(R.insp/2),2,10);TV.insp={v,until:S.day+7,from:t.n};S.rep=clamp(S.rep+R.got.length*.5,0,100);
 {const RW={tw:5000,jp:12000,kr:8000,eu:40000,au:20000,sea:3000};TV.rgDone=TV.rgDone||{};const rg=t.rg;if(!TV.rgDone[rg]&&TRIPS.filter(x=>x.rg===rg).every(x=>TV.been[x.id])){TV.rgDone[rg]=1;S.cash+=RW[rg]||3000;S.rep=clamp(S.rep+3,0,100);setTimeout(()=>toast(`🛂 ${(TRIP_RG.find(x=>x[0]===rg)||[0,''])[1]} 護照集滿！獎金 ${money(RW[rg]||3000)}、聲望 +3`),4500)}
  const ms=Math.floor(TV.souv.length/10);if(ms>(TV.souvMs||0)){S.cash+=2000*(ms-(TV.souvMs||0));TV.souvMs=ms;setTimeout(()=>toast(`🧳 紀念品收集到 ${ms*10} 個！獎金 NT$2,000`),5500)}}
 S.trip=null;save();setTimeout(()=>toast(`🏠 回來了！${first?`解鎖「${tripFam(t.fam).n}」20 色，`:''}接下來 7 天設計靈感 +${v}`),600);setTimeout(checkAch,2500)}
// ================= 故事、預告、每日禮物、圖鑑 =================
function storyTick(){STORIES.forEach(st=>{const R0=S.stories[st.id];if(R0&&!R0.done){const c0=getC(R0.cid);if(c0&&(!c0.booked||c0.booked<S.day))c0.booked=S.day+rint(0,2)}if(S.stories[st.id]||S.day<st.start)return;const c=newRosterCust();c.name=st.name;c.story=st.id;Object.assign(c,{skin:st.look.skin,hair:st.look.hair,shirt:st.look.shirt,trait:null});c.booked=S.day;S.stories[st.id]={cid:c.id,ch:0};S.today.story=(S.today.story?S.today.story+'　':'')+`${st.ic} 新的熟客故事開始了：${st.title}`})}
function teaserHTML(){const T=S.today;if(!T.teaser){const nx=S.day+1;const st=STORIES.find(s=>{const R=S.stories[s.id];if(!R||R.done)return false;const c=getC(R.cid);return c&&c.booked===nx});
  if(st){const R=S.stories[st.id];T.teaser={k:'story',txt:`${st.ic} ${st.name} 明天會來，她說「${st.ch[R.ch].t.slice(0,18)}…」`}}
  else{const k=rand(Object.keys(TEASERS));T.teaser={k,txt:`${TEASERS[k].ic} ${TEASERS[k].t}`}}
  S.tmrw={k:T.teaser.k,day:nx};save()}
 if(T.mag&&!T.magDone){T.magDone=1;const avg=T.results.length?T.results.reduce((a,r)=>a+r.sat,0)/T.results.length:0;if(avg>=80){S.rep=clamp(S.rep+4,0,100);setTimeout(()=>toast('📰 你上雜誌了！聲望 +4'),800)}else setTimeout(()=>toast('📰 這次雜誌沒選上，下次加油'),800)}
 return `<div class="evbox teaser"><b>🔮 明天預告</b><small>${esc(T.teaser.txt)}</small></div>`}
function applyTeaser(k){const T=S.today;
 if(k==='vip')T.forceInflu=1;
 if(k==='mag')T.mag=1;
 if(k==='rain'){T.rain=1;setTimeout(()=>toast('🌧️ 下大雨了，今天每位客人多給小費 NT$200'),1200)}
 if(k==='sale'){T.sale=1;setTimeout(()=>toast('🏷️ 材料行今天 7 折！'),1200)}
 if(k==='parcel'){const L=lvInfo().lv,cand=ALL.filter(x=>x.p&&x.lv<=L+2&&!S.own.includes(x.n)&&x.kind!=='c');if(cand.length){const it=rand(cand);S.own.push(it.n);setTimeout(()=>toast(`📦 神秘包裹到了：「${it.n}」！`),1200)}else{S.cash+=1500;setTimeout(()=>toast('📦 神秘包裹裡是 NT$1,500 的禮券！'),1200)}}}
function dailyGift(){const d=new Date(),key=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();const LG=S.login||(S.login={last:'',streak:0});if(LG.last===key||S.phase==='setup')return;
 const y=new Date(d-864e5),yk=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();LG.streak=LG.last===yk?LG.streak%7+1:1;LG.last=key;
 const i=LG.streak-1,cash=LOGIN_GIFTS[i];S.cash+=cash;let extra='';
 if(LG.streak===7){const cand=ALL.filter(x=>x.p&&!S.own.includes(x.n)&&x.kind!=='c');if(cand.length){const it=rand(cand);S.own.push(it.n);extra=`＋稀有素材「${it.n}」`}}
 save();window.track&&track('login',{streak:LG.streak});
 setTimeout(()=>{open(`<h2>🎁 每日禮物・連續第 ${LG.streak} 天</h2><div class="sub">每天回來看看店，連續 7 天有大禮</div><div class="lgcal">${LOGIN_GIFTS.map((v,k)=>`<div class="${k<LG.streak?'got':''} ${k===i?'now':''}"><b>第 ${k+1} 天</b><span>${k===6?'🎁':'💰'}</span><small>${money(v)}${k===6?'＋稀有':''}</small></div>`).join('')}</div><p style="text-align:center">今天領到 <b>${money(cash)}</b>${extra}</p><button class="big" id="lgOk">收下 💕</button>`);$('lgOk').onclick=()=>{close();render()}},1500)}
function bookSheet(tab){tab=tab||'pass';const TV=S.travel,T4=[['pass','🛂 護照'],['souv','🧳 紀念品'],['deco','🏠 擺飾'],['story','💌 熟客故事']];let body='';
 if(tab==='pass')body=TRIP_RG.filter(([k])=>TRIPS.some(t=>t.rg===k)).map(([k,n])=>{const L=TRIPS.filter(t=>t.rg===k),got=L.filter(t=>TV.been[t.id]).length;return `<h3>${n} <small>${got}/${L.length}${(TV.rgDone||{})[k]?' · ✅ 已集滿':''}</small></h3><div class="stamps">${L.map(t=>`<div class="${TV.been[t.id]?'on':''}"><span>${TV.been[t.id]?t.ic:'？'}</span><small>${t.n}</small></div>`).join('')}</div>`}).join('')+'<p class="small">集滿一個地區的章有獎金和聲望。</p>';
 if(tab==='souv'){const all=TRIPS.flatMap(t=>t.souv.map(s=>[t,s])),n=TV.souv.length;body=`<p class="small">已收集 ${n}/${all.length}　·　每收集 10 個送 NT$2,000</p><div class="stamps">${all.map(([t,s])=>`<div class="${TV.souv.includes(s)?'on':''}"><span>${TV.souv.includes(s)?'🧳':'？'}</span><small>${TV.souv.includes(s)?esc(s):t.n}</small></div>`).join('')}</div>`}
 if(tab==='deco')body=`<p class="small">擺在店裡的牆上，每個讓客人滿意度 +1（最多 +3）</p><div class="stamps">${TRIPS.map(t=>{const X=TRIP_X[t.id],on=(TV.decor||[]).includes(X.deco[0]);return `<div class="${on?'on':''}"><span>${on?X.deco[0]:'？'}</span><small>${on?X.deco[1]:t.n}</small></div>`}).join('')}</div>`;
 if(tab==='story')body=STORIES.map(st=>{const R=S.stories[st.id];const m=(S.memories||[]).find(x=>x.id===st.id);return `<div class="trip ${R?'':'lockd'}"><div class="tph"><b>${st.ic} ${st.title}</b><span>${!R?`第 ${st.start} 天開始`:R.done?'🎬 完結':`第 ${R.ch}/${st.ch.length} 集`}</span></div><small>${!R?'還沒遇到她':R.done?`平均滿意度 ${m?m.avg:'-'}・${esc(st.reward.txt)}`:R.ch?esc(st.ch[R.ch-1].t):'下次來會開始她的故事'}</small></div>`}).join('');
 open(`<h2>📚 圖鑑</h2><div class="tabs">${T4.map(([k,n])=>`<button data-bk="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>${body}<button class="big ghost" id="cl">關閉</button>`);
 $('cl').onclick=close;sheet.querySelectorAll('[data-bk]').forEach(b=>b.onclick=()=>bookSheet(b.dataset.bk))}
function nailPos(i){const b=nailBox(i);return{x:270-(b.nx+b.nw/2),y:248-(b.ny+b.nh/2),tip:248-b.ny,base:248-(b.ny+b.nh),w:b.nw}}
function zoomBtnHTML(){return `<button id="zoomBtn" type="button">${document.body.classList.contains('zoom')?'↩ 縮小，看店內':'🔍 放大手部'}</button>`}
function checkFX(){const P=[1,2,3,4].map(nailPos);
 return `<g><animateTransform attributeName="transform" type="translate" values="${[-30,...P.map(p=>p.x-130),190].map(x=>x+' 0').join(';')}" dur="2.1s" fill="freeze"/><circle cx="130" cy="${P[1].y}" r="20" fill="#fff" fill-opacity=".25" stroke="#45343a" stroke-width="3"/><path d="M144,${P[1].y-14} L162,${P[1].y-34}" stroke="#45343a" stroke-width="5" stroke-linecap="round"/></g>`+
  P.map((p,i)=>`<text x="${p.x}" y="${p.tip+16}" font-size="14" text-anchor="middle" opacity="0">✨<animate attributeName="opacity" values="0;1;0" dur=".6s" begin="${.35+i*.4}s" fill="freeze"/></text>`).join('')+
  `<text x="130" y="238" font-size="15" text-anchor="middle" fill="#6b4ea3" font-weight="700" opacity="0">檢查邊緣、修整細節…<animate attributeName="opacity" values="0;1;1;0" dur="2.2s" fill="freeze"/></text>`}
function prepFX(k){const P=[0,1,2,3,4].map(nailPos),T={remove:['🧴','卸甲中…'],cuticle:['🪄','推甘皮、去角質…'],shape:['💅','修甲型…'],buff:['🧽','甲面打磨…'],build:['🧪','甲面補強…']}[k]||['💅',''];
 const xs=P.map(p=>p.x).sort((a,b)=>a-b),y=P[2].y;
 return `<g id="pfx"><text font-size="22" text-anchor="middle" x="0" y="${y+8}"><animateTransform attributeName="transform" type="translate" values="${xs.map(x=>x+' 0').join(';')}" dur="1.2s" repeatCount="indefinite"/>${T[0]}</text>`+
  [0,1,2,3,4,5].map(q=>`<circle cx="${xs[q%5]}" cy="${y+18}" r="1.6" fill="#e8d8cf"><animate attributeName="cy" values="${y+14};${y+40}" dur=".9s" begin="${q*.2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur=".9s" begin="${q*.2}s" repeatCount="indefinite"/></circle>`).join('')+
  `<rect x="60" y="222" width="140" height="22" rx="11" fill="#45343a" opacity=".85"/><text x="130" y="237" font-size="12.5" text-anchor="middle" fill="#fff" font-weight="700">${T[1]}</text></g>`}
function cureFX(ms){const d=(ms/1000).toFixed(2);
 return `<g id="cfx"><path d="M-30,20 Q130,-70 290,20 L290,40 Q130,-46 -30,40Z" fill="#d9d2e9" stroke="#a99bc9"/><rect x="-30" y="0" width="320" height="248" fill="#a87bff" opacity="0"><animate attributeName="opacity" values="0;.22;.14;.22;0" dur="${d}s" fill="freeze"/></rect>
 <rect x="80" y="214" width="100" height="26" rx="13" fill="#45343a" opacity=".88"/><text x="130" y="232" font-size="13" text-anchor="middle" fill="#fff" font-weight="700">💡 照燈中</text></g>`}
function careFX(k){if(!k)return '';
 if(k==='all')return careFX('oil')+`<g opacity="0"><animate attributeName="opacity" values="0;1" begin="1.6s" dur=".1s" fill="freeze"/>${careFX('massage').replace(/begin="([\d.]+)s"/g,(m,x)=>`begin="${(+x+1.6).toFixed(2)}s"`)}</g>`;
 if(k==='oil')return [0,1,2,3,4].map(i=>{const p=nailPos(i),y0=p.base-22,y1=p.base+6;return `<g><g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.8;1" dur=".55s" begin="${i*.28}s" fill="freeze"/><rect x="${p.x-4}" y="${y0-26}" width="8" height="16" rx="2" fill="#f2d16b" stroke="#c9a23a"/><rect x="${p.x-2.5}" y="${y0-10}" width="5" height="10" rx="2" fill="#fff" stroke="#ddd"/></g><circle cx="${p.x}" cy="${y0}" r="3.2" fill="#f2d16b" opacity="0"><animate attributeName="opacity" values="0;1;1" dur=".1s" begin="${i*.28+.12}s" fill="freeze"/><animate attributeName="cy" from="${y0}" to="${y1}" dur=".35s" begin="${i*.28+.12}s" fill="freeze"/><animate attributeName="r" values="3.2;3.2;7" keyTimes="0;.8;1" dur=".5s" begin="${i*.28+.12}s" fill="freeze"/><animate attributeName="opacity" values="1;0" dur=".5s" begin="${i*.28+.5}s" fill="freeze"/></circle><ellipse cx="${p.x}" cy="${y1}" rx="12" ry="5" fill="#fff6c9" opacity="0"><animate attributeName="opacity" values="0;.8;.4" dur=".6s" begin="${i*.28+.45}s" fill="freeze"/></ellipse></g>`}).join('')+`<text x="130" y="238" font-size="16" text-anchor="middle" fill="#9a6a12" font-weight="700" opacity="0">指緣油滋潤～<animate attributeName="opacity" values="0;1;1;0" dur="1.8s" begin=".2s" fill="freeze"/></text>`;
 return `<g transform="translate(0 -140)">`+careFX0(k).split('<text x="130" y="40"').join('<text x="130" y="378"')+`</g>`}
function careFX0(k){
 if(!k)return '';
 const tips=FING.map((f,i)=>{const nw=f.w*.74,nh=f.w*1.14,nx=f.x+(f.w-nw)/2,ny=f.y+7;return{rot:f.r?`rotate(${f.r} ${f.x+f.w/2} ${f.y+f.h})`:'',cx:nx+nw/2,y0:ny-22,y1:ny+nh*.9}});
 if(k==='all')return careFX('oil')+`<g opacity="0"><animate attributeName="opacity" values="0;1" begin="1.6s" dur=".1s" fill="freeze"/>${careFX('massage').replace(/begin="([\d.]+)s"/g,(m,x)=>`begin="${(+x+1.6).toFixed(2)}s"`)}</g>`;
 if(k==='oil')return tips.map((t,i)=>`<g transform="${t.rot}"><g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.8;1" dur=".55s" begin="${i*.28}s" fill="freeze"/><rect x="${t.cx-4}" y="${t.y0-26}" width="8" height="16" rx="2" fill="#f2d16b" stroke="#c9a23a"/><rect x="${t.cx-2.5}" y="${t.y0-10}" width="5" height="10" rx="2" fill="#fff" stroke="#ddd"/></g><circle cx="${t.cx}" cy="${t.y0}" r="3.2" fill="#f2d16b" opacity="0"><animate attributeName="opacity" values="0;1;1" dur=".1s" begin="${i*.28+.12}s" fill="freeze"/><animate attributeName="cy" from="${t.y0}" to="${t.y1}" dur=".35s" begin="${i*.28+.12}s" fill="freeze"/><animate attributeName="r" values="3.2;3.2;7" keyTimes="0;.8;1" dur=".5s" begin="${i*.28+.12}s" fill="freeze"/><animate attributeName="opacity" values="1;0" dur=".5s" begin="${i*.28+.5}s" fill="freeze"/></circle><ellipse cx="${t.cx}" cy="${t.y1}" rx="12" ry="5" fill="#fff6c9" opacity="0"><animate attributeName="opacity" values="0;.8;.4" dur=".6s" begin="${i*.28+.45}s" fill="freeze"/></ellipse></g>`).join('')+`<text x="130" y="40" font-size="16" text-anchor="middle" fill="#9a6a12" font-weight="700" opacity="0">指緣油滋潤～<animate attributeName="opacity" values="0;1;1;0" dur="1.8s" begin=".2s" fill="freeze"/></text>`;
 if(k==='cream')return `<g><ellipse cx="175" cy="225" rx="6" ry="4" fill="#fff" stroke="#eee"><animate attributeName="rx" values="6;6;70" keyTimes="0;.35;1" dur="1.5s" fill="freeze"/><animate attributeName="ry" values="4;4;22" keyTimes="0;.35;1" dur="1.5s" fill="freeze"/><animate attributeName="opacity" values="1;1;.0" keyTimes="0;.7;1" dur="1.6s" fill="freeze"/></ellipse><g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.4;.55" dur="1.6s" fill="freeze"/><rect x="200" y="150" width="20" height="40" rx="6" fill="#fff" stroke="#e3cfd4" transform="rotate(35 210 170)"/><rect x="198" y="186" width="10" height="8" rx="2" fill="#e8899c" transform="rotate(35 210 170)"/></g>`+[0,1,2,3].map(q=>`<text x="${140+q*22}" y="${215-q*8}" font-size="12" opacity="0">✨<animate attributeName="opacity" values="0;1;0" dur=".8s" begin="${.8+q*.15}s" fill="freeze"/></text>`).join('')+`</g>`;
 if(k==='massage')return `<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="2.1s" fill="freeze"/>`+[0,1].map(q=>`<ellipse cx="${150+q*50}" cy="212" rx="26" ry="14" fill="#f1cdb6" stroke="#e2ad97" opacity=".92"><animateTransform attributeName="transform" type="translate" values="0 0;${q?-14:14} -6;0 0" dur=".55s" repeatCount="4"/></ellipse>`).join('')+`<path d="M128,190 q8,-8 16,0 M220,190 q8,-8 16,0" stroke="#e8899c" stroke-width="2" fill="none"/></g>`+[0,1,2].map(q=>`<text x="${120+q*45}" y="200" font-size="14" opacity="0">💗<animate attributeName="opacity" values="0;1;0" dur="1s" begin="${.4+q*.4}s" fill="freeze"/><animate attributeName="y" values="200;160" dur="1s" begin="${.4+q*.4}s" fill="freeze"/></text>`).join('')+`<text x="130" y="40" font-size="16" text-anchor="middle" fill="#d2687f" font-weight="700" opacity="0">好舒服～<animate attributeName="opacity" values="0;1;1;0" dur="2s" begin=".4s" fill="freeze"/></text>`;
 return '';
}
function reqbarHTML(){const v=S.today.cur,c=getC(v.cid),P=PERSONAS[c.pi],J=JOBS[c.ji];
 const typeN={spec:'指定款',wish:'許願款',free:'不挑款',monthly:'限定款'}[v.type],typeC={spec:'#7a9cc6',wish:'#c58ac0',free:'#e0a04a',monthly:'#d2687f'}[v.type];
 const kn=[];if(c.known.persona)kn.push(`風格：${P.n}`);if(c.known.job)kn.push(J.n+(J.max!=null?`・飾品≤${J.max}指`:''));if(c.known.shape||v.shape)kn.push('甲型：'+(v.shape||c.shape));if(c.known.budget)kn.push(`預算≤${money(P.budget[1])}`);
 return `<div class="reqbar"><div class="rq1"><b>${esc(c.name)}</b><span class="badge" style="background:${typeC}">${typeN}</span>${v.festWant?'<span class="badge" style="background:#ff9f43">🎉 應景</span>':''}</div><div class="rq2">${esc(v.text||'')}</div>${kn.length?`<div class="rq3">📒 ${kn.map(esc).join('　')}</div>`:''}<button class="rqchat" id="rqChat" type="button">💬 跟她聊天（還能問 ${Math.max(0,maxQ()-v.asked.length)} 題）</button></div>`}
function custCard(){
 const v=S.today.cur,c=getC(v.cid),P=PERSONAS[c.pi],J=JOBS[c.ji];
 const typeN={spec:'指定款',wish:'許願款',free:'不挑款',monthly:'限定款'}[v.type],typeC={spec:'#7a9cc6',wish:'#c58ac0',free:'#e0a04a',monthly:'#d2687f'}[v.type];
 const kn=[];if(c.known.persona)kn.push(`風格：${P.n}（喜歡${tw(P.like)}，不愛${tw(P.dis)}）`);if(c.known.job)kn.push('工作：'+J.n+(J.max!=null?`（飾品最多 ${J.max} 指）`:''));if(c.known.shape)kn.push('甲型：'+c.shape);if(c.known.budget)kn.push(`預算約 ${money(P.budget[1])} 內`);
 if(c.notes.length)kn.push('上次：'+c.notes[c.notes.length-1]);if(c.known.trait)kn.push('⚠ '+{bargain:'會殺價',picky:'很挑剔',late:'常遲到',phone:'愛滑手機'}[c.trait]);
 return `<div class="cust">${face({...c,oc:P.oc,acc:c.visits?P.acc:null},'')}<div style="flex:1"><div class="who">${esc(c.name)}${c.visits?`<span class="badge" style="background:#e3b04b">熟客・第 ${c.visits+1} 次</span>`:'<span class="badge" style="background:#9bb3a0">新客</span>'}${c.refBy&&!c.visits?`<span class="badge" style="background:#c58ac0">👭 ${esc((getC(c.refBy)||{}).name||'')}介紹</span>`:''}${c.influ?`<span class="badge" style="background:#ff7fb1">📸 網紅 ${Math.round(c.influ/1000)}K 粉</span>`:''}<span class="badge" style="background:${typeC}">${typeN}</span>${v.festWant?`<span class="badge" style="background:#ff9f43">${(FESTIVALS.find(f=>f.id===v.festWant)||{}).ic||'🎉'} 想要應景款</span>`:''}</div>
 <div class="req">${esc(v.text||'')}</div>${kn.length?`<div class="known">📒 ${kn.map(esc).join('<br>📒 ')}</div>`:''}</div></div>`;
}
const SICON={greet:'👋',check:'🔍',prep:'💅',design:'🎨',cure:'💡',care:'🧴',pay:'🧾'};
function stepper(){const cur=STEPS.findIndex(s=>s[0]===S.step);return `<div class="steps">${STEPS.map(([k,n],i)=>`<div class="st ${i===cur?'on':i<cur?'done':''}"><i>${i<cur?'✓':SICON[k]}</i><span>${n}</span></div>`).join('')}</div>`}
function chatHTML(){const v=S.today.cur,c=getC(v.cid);
 const log=v.asked.map(k=>`<div class="q">${QS.find(q=>q[0]===k)[1]}</div><div class="a">${esc(v.ans[k])}</div>`).join('');const left=maxQ()-v.asked.length;
 return `<div class="chat"><div class="log">${log}</div>${left>0?`<div class="note">💬 邊做邊聊（還能問 ${left} 題）</div><div class="chips">${QS.filter(q=>!v.asked.includes(q[0])&&!c.known[q[0]]).map(q=>`<button data-q="${q[0]}">${q[1]}</button>`).join('')}</div>`:'<div class="note">聊得差不多了 💅</div>'}</div>`}
const CHAT_STEPS=['check','prep','design','cure','care','pay'];
function chatDockHTML(){
 if(S.phase!=='serve'||!S.today||!S.today.cur||!CHAT_STEPS.includes(S.step))return '';
 const v=S.today.cur,left=maxQ()-v.asked.length,open=S.chatOpen;
 return `<div class="cdock ${open?'open':''}"><button class="dh" id="chatT">💬 聊天 ${left>0?`<span class="cbadge">還能問 ${left}</span>`:''} ${open?'▴':'▾'}</button>${open?`<div class="cb">${chatHTML()}</div>`:''}</div>`;
}
function renderChatDock(){const el=$('chatDock');if(!el)return;el.innerHTML=chatDockHTML();bindChat()}
document.addEventListener('click',e=>{if(e.target.closest('#chatT')){S.chatOpen=!S.chatOpen;renderChatDock();return}
 if(S.chatOpen&&!e.target.closest('#chatDock')&&window.matchMedia('(max-width:559px),(max-aspect-ratio:5/4)').matches){S.chatOpen=false;renderChatDock()}},true);
function bindChat(){document.querySelectorAll('#chatDock [data-q]').forEach(b=>b.onclick=()=>{const v=S.today.cur,c=getC(v.cid);v.asked.push(b.dataset.q);if(b.dataset.q==='music'){const st=STATIONS.find(x=>x.id===MUSIC_MAP[v.ans.music]);if(st)setTimeout(()=>toast(`💡 她喜歡這類音樂！點上方「🎵」換成「${st.ic} ${st.n}」`),1800)}if(S.today.clock){S.today.clock+=2;const h=document.querySelector('.clk');if(h)h.textContent='🕐 '+hm(S.today.clock)}if(['job','shape','budget'].includes(b.dataset.q)){c.known[b.dataset.q]=1;if(b.dataset.q==='job')bump('job')}
 renderChatDock();const q=$('quote');if(q)q.innerHTML=quoteHTML()})}
function renderServe(){
 if(!S.today||!S.today.cur){if(S.today&&S.today.collapsed){S.phase='night';return render()}return}
 const v=S.today.cur,c=getC(v.cid),st=S.step;
 let h=`<div class="qhead">今日第 ${S.today.qi+1}/${S.today.queue.length} 位</div>${stepper()}${custCard()}`;
 if(st==='greet'){
  if(v.ev.late&&!v.ev.lateDone){h+=`<div class="ev bad"><b>⏰ ${esc(c.name)} 遲到了 30 分鐘</b><p>後面還有客人…</p><div class="row"><button data-late="do">照常服務（後面會延誤）</button><button data-late="simple">說明後改做簡單款</button><button data-late="cancel">請她改約</button></div></div>`;$('main').innerHTML=h;
   $('main').querySelectorAll('[data-late]').forEach(b=>b.onclick=()=>{const a=b.dataset.late;v.ev.lateDone=a;c.known.trait=1;
    if(a==='cancel'){c.booked=S.day+rint(3,7);S.rep-=1;toast('她有點不開心，但改約了');S.today.qi++;nextCustomer();return}
    if(a==='do')S.today.delay=1;if(HP('沒耐性')||HP('暴躁')){v.mod=(v.mod||0)-4;toast('你忍不住唸了她一句…')}renderServe()});return}
  {const DN=((S.travel&&S.travel.decor)||[]).length;if(DN&&!v.decoMod){v.decoMod=1;v.mod=(v.mod||0)+Math.min(3,DN)}}
  const giftB=S.travel&&S.travel.gifts>0?`<button data-gift2="1" class="${v.flags.gift?'on':''}">${v.flags.gift?'✓ 送了伴手禮':`🎁 送她${esc(S.travel.giftName||'伴手禮')}（剩 ${S.travel.gifts} 份）`}</button>`:'';
  h+=`<div class="card"><p class="say">${esc(c.name)}：「${esc(v.greet)}${v.needToilet?' 剛剛一路趕過來…':''}」</p>
  <div class="acts">${[['wash','🧼 請她洗手，問要不要用廁所']].map(([k,n])=>`<button data-g="${k}" class="${v.flags[k]?'on':''}">${v.flags[k]?'✓ ':''}${n}</button>`).join('')}${giftB}${S.today.qi>0?`<button id="cleanT" class="${S.today.cleanQ===S.today.qi?'on':''}">${S.today.cleanQ===S.today.qi?'✓ 桌面已清好':v.flags.wash?'🧽 趁她洗手，清桌面＋消毒工具':'🧽 清桌面＋消毒工具（6 分）'}</button>`:''}</div>
  <button class="big" id="next">請她入座 →</button></div>`;
  $('main').innerHTML=h;$('main').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{if(S.anim)return;const k=b.dataset.g;if(v.flags[k])return;v.flags[k]=1;save();
   const done=()=>{renderServe();const c2=getC(v.cid);$('scene').innerHTML=sceneSVG(S,c2)};
   if(k==='wash'){v.flags.toilet=1;save();renderServe();toast(v.needToilet?'「好啊謝謝，我順便上個廁所～」':'「洗手就好，不用上廁所，謝謝～」');playAnim(v.needToilet?'toilet':'wash',v.needToilet?3600:3300,done)}});
  {const gb=$('main').querySelector('[data-gift2]');if(gb)gb.onclick=()=>{if(v.flags.gift||!(S.travel.gifts>0))return;v.flags.gift=1;S.travel.gifts--;v.mod=(v.mod||0)+5;S.rep=clamp(S.rep+.3,0,100);S.st.gifts=(S.st.gifts||0)+1;save();toast(rand([`「哇！是去旅行帶回來的嗎？謝謝～」`,`「好貼心喔！我下次也要去」`,`「欸你也太好了吧🥹」`]));renderServe()}}
  const ct=$('cleanT');if(ct)ct.onclick=()=>{const T=S.today;if(T.cleanQ===T.qi||S.anim)return;T.cleanQ=T.qi;if(!v.flags.wash)T.clock+=6;toast(v.flags.wash?'🧽 趁客人洗手，順手清好桌面了':'🧽 桌面清好了，請客人稍等一下');save();renderHdr();renderServe()};
  $('next').onclick=()=>{if(S.anim)return;const T=S.today;if(T.qi>0&&T.cleanQ!==T.qi&&!v.dirty){v.dirty=1;v.mod=(v.mod||0)-4;toast('😬 桌上還有上一位客人的粉塵…客人看到了')}playAnim('seat',1500,()=>{S.step='check';S.chatOpen=!matchMedia('(max-width:559px),(max-aspect-ratio:5/4)').matches;save();render()})};return}
 if(st==='check'){
  const N=Array.from({length:5},()=>({c:null,d:null,h:[],o:[],old:v.cond.old,cut:v.cond.cut,thin:v.cond.thin,sh:'圓形'}));
  const PREP=[['remove','卸甲','有舊甲才需要（+NT$300）'],['cuticle','推甘皮、去角質','甘皮多的時候'],['shape','修甲型','每次都要'],['buff','甲面打磨','上膠前都要'],['build','甲面補強','甲面薄的時候（+NT$200）']];
  h+=`<div class="card"><p class="small">仔細看她的指甲狀況，選擇需要的前置處理：</p>${lvInfo().lv<5||v.hint?`<div class="legend"><span><i style="background:#8a5a3c"></i>舊甲：有顏色、底部長出一截空隙、前緣缺角</span><span><i style="background:#f7e2da;border:1px solid #dea392"></i>甘皮多：底部一圈白白粗粗的皮、旁邊有倒刺</span><span><i style="background:#fff;border:1px solid #ddd"></i>甲面薄：前緣白白分層、有白色裂紋</span></div>`:`<button class="hintbtn" id="hintBtn">🔍 提示：觀察重點</button>`}<div class="stage">${zoomBtnHTML()}<svg viewBox="-42 6 340 236" class="bighand">${handSVG(N,null,'ck',false)}</svg></div>
  <div class="checks">${PREP.map(([k,n,d])=>k==='shape'||k==='buff'?'':`<label class="chk"><input type="checkbox" data-p="${k}" ${v.prep[k]?'checked':''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}<div class="auto">✓ 修甲型、甲面打磨每次都會做（已自動勾選）</div></div>
  <label class="lbl">甲型</label>${v.shapeAsked||c.known.shape?`<div class="chat"><div class="log">${v.shapeAsked?`<div class="q">甲型想要什麼形狀呢？</div><div class="a">${c.shapeAny?'都可以～你覺得哪個適合我？':`我想要${esc(c.shape)}的～`}</div>`:`<div class="a">📒 熟客卡：她都做${esc(c.shape)}</div>`}</div></div><div class="tabs" id="shapes">${SHAPES.map(s=>`<button data-s="${s}" class="${v.shape===s?'on':''}">${s}</button>`).join('')}</div>`:`<button class="askbtn" id="askShape">💬 問她：甲型想要什麼形狀？</button>`}
  <button class="big" id="next">開始處理 →</button></div>`;
  $('main').innerHTML=h;{const hb=$('hintBtn');if(hb)hb.onclick=()=>{v.hint=1;renderServe()}}
  $('main').querySelectorAll('[data-p]').forEach(i=>i.onchange=()=>{v.prep[i.dataset.p]=i.checked});
  if($('askShape'))$('askShape').onclick=()=>{v.shapeAsked=1;c.known.shape=1;if(!c.shapeAny)v.shape=c.shape;save();renderServe()};
  if($('shapes'))$('shapes').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;v.shape=b.dataset.s;$('shapes').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
  $('next').onclick=()=>{if(!v.shapeAsked&&!c.known.shape){toast('先問客人想要什麼甲型喔');return}if(!v.shape){toast('選一個甲型');return}if(c.trait==='phone'&&!v.ev.phone){v.ev.phone='ask';return phoneEvent()}S.step='prep';save();render();runPrep()};return}
 if(st==='prep'){const NP=Array.from({length:5},()=>({c:null,d:null,h:[],o:[],old:v.cond.old,cut:v.cond.cut,thin:v.cond.thin,sh:v.shape||'圓形'}));h+=`<div class="card"><h3 style="margin-top:0">前置處理中…</h3><div class="stage">${zoomBtnHTML()}<svg viewBox="-42 6 340 236" class="bighand">${handSVG(NP,null,'pp',false)}</svg></div><div id="prepList"></div></div>`;$('main').innerHTML=h;return}
 if(st==='design'){
  if(!v.t0){v.t0=Date.now();D.nails=Array.from({length:5},()=>blank(v.shape));D.sel=[1,1,1,1,1];D.idp='h'}
  if(v.type==='monthly')h+=`<div class="card small">客人選的限定款：<svg viewBox="-42 6 340 236" class="minihand">${handSVG(v.target.map(n=>({...n,sh:v.shape})),null,'lt',false)}</svg></div>`;
  h+=`<div id="designer">${designerHTML()}</div><button class="big" id="next">設計完成，去照燈 →</button>`;
  $('main').innerHTML=h;
  $('next').onclick=()=>{if(!D.nails.some(n=>n.c)){toast('還沒上色喔');return}v.nails=JSON.parse(JSON.stringify(D.nails));v.secs=(Date.now()-v.t0)/1000;S.step='cure';save();render()};return}
 if(st==='cure'){
  h+=`<div class="card"><p class="small">設計好了！照燈後順便檢查邊緣、做最後修整。${S.broken.lamp?'<b class="warn">燈壞了，可能照不乾！</b>':`（${EQ('lamp').tiers[S.eq.lamp][0]}）`}</p>
  <div class="stage">${zoomBtnHTML()}<svg viewBox="-42 6 340 236" class="bighand">${handSVG(v.nails,null,'cu',false)}${v.checking?checkFX():''}</svg></div>
  <button class="big" id="cureBtn">💡 照燈＋檢查修整</button>${v.checking||v.cured?'':'<button class="big ghost" id="backDesign">← 回上一步修改設計</button>'}</div>`;
  $('main').innerHTML=h;
  const bd=$('backDesign');if(bd)bd.onclick=()=>{if(S.anim||document.body.classList.contains('busy')||v.checking||v.cured)return;const T=S.today;
   if(v._dsgFrom!=null&&T.clock>v._dsgFrom){T.clock=v._dsgFrom;T._tl=null}v._dsgFrom=null;
   D.nails=JSON.parse(JSON.stringify(v.nails));D.sel=[1,1,1,1,1];D.idp='h';S.step='design';T.lastStep='design';T.lastStepC=v.cid;save();render();toast('↩ 回到設計，可以繼續修改')};
  $('cureBtn').onclick=()=>{if(S.anim||document.body.classList.contains('busy'))return;
   const k=FAST()?.45:1,secs=Math.max(.8,k*spdM()*(HP('完美主義')?1.2:1)*eff('lamp','cure',2)*(S.broken.lamp?1.8:1)*1.2);
   S.curing=1;S.anim={kind:'cure',ms:secs*1000};$('scene').innerHTML=sceneSVG(S,c);S.anim=null;{const bh=document.querySelector('.right .bighand');if(bh)bh.insertAdjacentHTML('beforeend',cureFX(secs*1000))}document.body.classList.add('busy');$('cureBtn').textContent='照燈中…';
   setTimeout(()=>{S.curing=0;$('scene').innerHTML=sceneSVG(S,c);
    if(S.broken.lamp&&Math.random()<.35){document.body.classList.remove('busy');toast('😱 沒照乾，黏黏的…再按一次重照');v.uncured=(v.uncured||0)+1;save();render();return}
    v.cured=1;v.checking=1;renderServe();v.checking=0;document.body.classList.add('busy');$('cureBtn').textContent='檢查修整中…';
    setTimeout(()=>{document.body.classList.remove('busy');toast('✨ 照好了，邊緣也修乾淨了');if(c.trait==='picky'&&!v.ev.picky){v.ev.picky='ask';return pickyEvent()}S.step='care';save();render()},FAST()?900:2200)},secs*1000)};return}
 if(st==='care'){
  const anim=v.careAnim||'';
  h+=`<div class="card"><p class="small">最後的保養，客人會記得這些小細節：</p><div class="stage">${zoomBtnHTML()}<svg viewBox="-42 6 340 236" class="bighand">${handSVG(v.nails,null,'ca',false)}${careFX(anim)}</svg></div>
  <button class="big" id="careBtn" ${v.cared?'style="display:none"':''}>💆 指緣油＋護手霜＋按摩</button><button class="big ghost" id="next" ${v.cared?'':'style="display:none"'}>完成，去結帳 →</button><button class="skip" id="skipCare" ${v.cared?'style="display:none"':''}>略過保養</button></div>`;
  $('main').innerHTML=h;v.careAnim='';
  $('careBtn').onclick=()=>{if(document.body.classList.contains('busy'))return;v.care={oil:1,cream:1,massage:1};v.cared=1;v.careAnim='all';save();renderServe();document.body.classList.add('busy');setTimeout(()=>{document.body.classList.remove('busy')},FAST()?1200:3200)};
  $('skipCare').onclick=()=>{v.skipCare=1;S.step='pay';computeBill();save();render()};
  $('next').onclick=()=>{S.step='pay';computeBill();save();render()};return}
 if(st==='leave'){h+=`<div class="card"><p class="say">送客中… 👋</p></div>`;$('main').innerHTML=h;return}
 if(st==='pay'){
  const B=v.bill;
  if(c.trait==='bargain'&&!v.ev.bargain){h+=`<div class="ev bad"><b>💸 「可以算便宜一點嗎？我都是老客人了欸～」</b><div class="row"><button data-bg="gift">婉拒，送一支護手霜小樣（-NT$80）</button><button data-bg="off">打九折</button><button data-bg="no">堅持原價</button></div></div>`;
   $('main').innerHTML=h;$('main').querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{const a=b.dataset.bg;v.ev.bargain=a;c.known.trait=1;
    if(a==='gift'){S.cash-=80;S.m.cost.stock+=80;v.mod=(v.mod||0)+(Math.random()<.75?2:-6)}if(a==='off'){B.disc=Math.round(B.total*.1);B.total-=B.disc}if(a==='no')v.mod=(v.mod||0)+(Math.random()<(HP('暴躁')?.15:.5)?0:-14);if(HP('暴躁')&&a!=='gift'&&Math.random()<.4){v.mod=(v.mod||0)-6;toast('😤 你的語氣有點衝，氣氛變僵了')}renderServe()});return}
  h+=`<div class="card"><h3 style="margin-top:0">🧾 結帳</h3><div class="bill">${B.lines.map(l=>`<div><span>${l[0]}</span><b>${money(l[1])}</b></div>`).join('')}${B.disc?`<div><span>折扣</span><b>-${money(B.disc)}</b></div>`:''}${B.deposit?`<div><span>已付定金</span><b>-${money(B.deposit)}</b></div>`:''}<div class="tot"><span>本次收款</span><b>${money(B.total-(B.deposit||0))}</b></div></div>
  <p class="small">客人預算約 ${c.known.budget||v.asked.includes('budget')?money(v.budget):'（沒問）'}</p>
  <div class="acts"><button data-r="1" class="${v.rebookAsk?'on':''}">${v.rebookAsk?'✓ ':''}📅 邀約下次預約</button></div>
  <button class="big" id="next">收款送客 ✨</button></div>`;
  $('main').innerHTML=h;$('main').querySelector('[data-r]').onclick=()=>{v.rebookAsk=1;renderServe()};
  $('next').onclick=finishVisit;return}
}
function phoneEvent(){
 const v=S.today.cur,c=getC(v.cid);c.known.trait=1;
 open(`<h2>📱 她一直滑手機</h2><p class="sub">${esc(c.name)}的手一直動來動去，很難修甲型…</p><div class="opts"><button data-a="ask">溫柔請她先把手放好<small>多花一點時間</small></button><button data-a="ignore">算了繼續做<small>容易磨傷或修歪</small></button></div>`);
 sheet.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{v.ev.phone=b.dataset.a;close();S.step='prep';save();render();runPrep()});
}
function pickyEvent(){
 const v=S.today.cur,c=getC(v.cid);c.known.trait=1;
 open(`<h2>😒 「欸…跟我想像的不太一樣」</h2><p class="sub">${esc(c.name)}盯著指甲皺眉頭</p><div class="opts"><button data-a="fix">免費幫她修改一隻<small>多花時間，滿意度回升</small></button><button data-a="explain">好好說明設計想法<small>看她買不買單</small></button><button data-a="refund">退一部分錢（NT$200）<small>息事寧人</small></button></div>`);
 sheet.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;v.ev.picky=a;v.mod=(v.mod||0)+(a==='fix'?6:a==='explain'?(Math.random()<.5?4:-10):2)-(HP('沒耐性')||HP('暴躁')?4:0);if(a==='refund')v.refund=200;close();S.step='care';save();render()});
}
async function runPrep(){
 const v=S.today.cur,list=[['remove','卸甲'],['cuticle','推甘皮、去角質'],['shape','修甲型'],['buff','甲面打磨'],['build','甲面補強']].filter(([k])=>v.prep[k]);
 const mult=(FAST()?.4:1)*spdM()*(HP('細心')?1.1:1)*eff('drill','prep',1)*eff('cabinet','prep',1)*eff('dust','prep',1)*(S.today.tidy?.9:1)*(S.broken.drill?1.5:1)*(v.ev.phone==='ask'?1.3:1);
 const box=$('prepList');box.innerHTML=list.map(([k,n])=>`<div class="layer"><span>${n}</span><b class="bar"><i id="pp${k}"></i></b></div>`).join('')||'<p class="small">（什麼都沒處理…）</p>';
 const bh=document.querySelector('.right .bighand');
 for(const[k]of list){const bar=$('pp'+k),secs=(k==='remove'?1.6:.8)*mult,t0=performance.now();if(bh){const o=bh.querySelector('#pfx');if(o)o.remove();bh.insertAdjacentHTML('beforeend',prepFX(k))}
  await new Promise(res=>{const f=now=>{const p=Math.min(1,(now-t0)/(secs*1000));if(bar)bar.style.width=p*100+'%';p<1?requestAnimationFrame(f):res()};requestAnimationFrame(f)});
  if(k==='remove'&&bh){const N=Array.from({length:5},()=>({c:null,d:null,h:[],o:[],cut:v.cond.cut&&!v.prep.cuticle,thin:v.cond.thin,sh:v.shape||'圓形'}));bh.innerHTML=handSVG(N,null,'ck2',false)}}
 {const bh2=document.querySelector('.right .bighand');if(bh2){const o=bh2.querySelector('#pfx');if(o)o.remove()}}
 // 評估
 const C=v.cond,need={remove:!!C.old,cuticle:C.cut,shape:true,buff:true,build:C.thin};let ok=0;const miss=[];
 Object.keys(need).forEach(k=>{if(!!v.prep[k]===need[k])ok++;else miss.push(k)});
 v.prepScore=ok/5*12;
 let risk=(HP('細心')?.6:1)*eff('drill','risk',.2)*(S.broken.drill?1.6:1)*(v.ev.phone==='ignore'?2:1)*(C.thin&&!v.prep.build?2.2:1);
 v.injury=v.prep.buff&&Math.random()<risk;
 v.prepMiss=miss;
 if(C.old&&!v.prep.remove)toast('😨 舊甲沒卸就直接做…很快就會翹起來');
 if(v.injury)toast('🩸 「痛！」不小心磨到肉了…');
 await sleep(500);S.step='design';save();render();
}
function billOf(v,N){
 const lines=[];
 if(v.type==='monthly')lines.push([`限定款「${S.limited[v.lim].name}」`,S.limited[v.lim].price]);
 else{const plain=N.every(n=>!DS(n).length&&!n.h.length&&!n.o.length&&!(n.draw&&n.draw.length));
  if(plain)lines.push(['單色凝膠',800]);else{lines.push(['造型凝膠基本',900]);
   const dz=N.reduce((a,n)=>a+DS(n).length,0),hd=N.reduce((a,n)=>a+n.h.length,0),dc=N.reduce((a,n)=>a+n.o.length,0);
   if(dz)lines.push([`款式加價 ×${dz}`,dz*60]);if(hd)lines.push([`手繪 ×${hd}`,hd*80]);if(dc)lines.push([`飾品 ×${dc}`,dc*40])}
  const fd=N.filter(n=>n.draw&&n.draw.length).length;if(fd)lines.push([`自由彩繪 ×${fd} 指`,fd*100])}
 if(v.prep.remove&&v.cond.old)lines.push(['卸甲',300]);if(v.prep.build)lines.push(['甲面補強',200]);
 return{lines,total:lines.reduce((a,l)=>a+l[1],0)};
}
function computeBill(){const v=S.today.cur,c=getC(v.cid),b=billOf(v,v.nails);v.bill={...b,deposit:c.booked===S.day?300:0}}
function quoteHTML(){const v=S.today.cur,c=getC(v.cid);if(!v||!D.nails.length)return '';const b=billOf(v,D.nails),known=v.asked.includes('budget')||c.known.budget;const over=known&&b.total>v.budget;
 return `<div class="quote ${over?'over':''}"><span>💰 目前報價 <b>${money(b.total)}</b></span><span>${known?`她的預算約 ${money(v.budget)}${over?' ⚠ 超過了':' ✓'}`:'預算：還沒問'}</span></div>`}
function finishVisit(){
 const T=S.today,v=T.cur,c=getC(v.cid),P=PERSONAS[c.pi];
 const ds=designScore(v,v.nails,v.secs);
 // 服務分（40）
 const svc=[];
 const greet=(v.flags.slipper?4:0)+(v.flags.wash?4:0)+(v.needToilet?(v.flags.toilet?2:-2):2);svc.push(['迎賓',greet,10]);
 let prep=v.prepScore-(v.injury?8:0)-(v.cond.old&&!v.prep.remove?10:0)-(c.shapeAny?0:v.shape!==c.shape?5:0);svc.push(['前置處理',prep,12]);
 const care=(v.care.oil?4:0)+(v.care.cream?2:0)+(v.care.massage?2:0);svc.push(['保養',care,8]);
 let env=4+eff('chair','sat',0)*.5+eff('desk','sat',0)*.5+eff('air','sat',0)*.6+(hot()?(S.broken.ac?-6:eff('ac','sat',0)*.6):1)+(T.sterilized?1+eff('steril','hyg',0):-3)+(S.broken.chair?-2:0)+(T.noSupply?-2:0);
 env+=(T.swept?1:0)+(T.towel?.8:0);
 env+=(S.broken.drink?0:eff('drink','sat',0)*.6)+(S.broken.audio?-1:eff('audio','sat',0)*.5)+eff('dust','sat',0)*.4+eff('reno','sat',0)*.6;
 env=clamp(env,0,13);svc.push(['環境',env,13]);
 let extra=(HP('溫柔')?3:0)+(HP('健談')?1:0)-(HP('暴躁')?3:0)+(HP('內向')?(c.visits>0?2:-1):0)+(v.mod||0)-(T.delay&&T.qi>0?0:0)-(v.uncured?v.uncured*4:0)+eff('lamp','dur',0)*.4;
 if(T.delayNext){extra-=8;T.delayNext=0}if(T.delay){T.delayNext=1;T.delay=0}
 if(c.refBy&&!c.visits)extra+=4;
 if(v.wait)extra-=Math.min(15,Math.floor(v.wait/10)*2);
 if(v.mSteps){const mh=(v.mHit||0)/v.mSteps,mb=(v.mBad||0)/v.mSteps;extra+=Math.round(mh*4)-(mb>.5?2:0);if(mh>=.6)setTimeout(()=>toast(`🎶 ${c.name}：「店裡的音樂好好聽，是我的菜！」`),1600);else if(mb>.5)setTimeout(()=>toast(`🎧 ${c.name} 覺得店裡音樂有點吵…`),1600)}
 const allIt=v.nails.flatMap(n=>[...DS(n),...n.h,...n.o]),FE=festOf(S),SEA=seasonOf(S);
 const festHit=!!FE&&allIt.some(x=>FE.items.includes(x)||(I(x)&&I(x).t&&I(x).t.includes(FE.tag)));
 if(v.festWant){if(festHit){extra+=8;setTimeout(()=>toast(`${FE?FE.ic:'🎉'} ${c.name}：「好有節日氣氛！太可愛了～」`),2200)}else extra-=4}else if(festHit)extra+=2;
 if(allIt.some(x=>I(x)&&I(x).t&&I(x).t.includes(SEA.tag)))extra+=2;
 v.festHit=festHit;
 if(T.mess&&T.mess.length){extra-=2*T.mess.length;setTimeout(()=>toast(`😬 ${c.name}：「店裡地上怎麼髒髒的…」`),2400)}
 {const fd=v.nails.filter(n=>n.draw&&n.draw.length).length;if(fd&&(v.type==='free'||v.type==='wish')){extra+=Math.min(5,fd*1.5);if(fd>=2)setTimeout(()=>toast(`🖌 ${c.name}：「這個手繪好特別，是你自己畫的嗎！」`),2800)}else if(fd&&v.type==='spec')extra-=2}
 if(T.needs){const N=T.needs;extra-=(N.water>=80?3:0)+(N.food>=80?4:0)+(N.wc>=80?4:0)}
 const over=v.bill.total/v.budget;if(over>1.4)extra-=15;else if(over>1.15)extra-=8;
 const svcSum=svc.reduce((a,s)=>a+s[1],0);
 const sat=clamp(Math.round(ds.total*.6+svcSum+extra),0,100);
 // 金流
 const pay=v.bill.total-(v.refund||0);const tip=sat>=92?Math.round(v.bill.total*.1/50)*50:0;
 const mat=Math.round(pay*.1+v.nails.reduce((a,n)=>a+n.o.length,0)*8);
 S.cash+=pay+tip-mat-(v.bill.deposit||0)*0;S.m.rev+=pay+tip;S.m.cost.mat+=mat;T.earn+=pay+tip;T.costs+=mat;S.m.svc++;
 if(v.type==='monthly')S.m.lim[v.lim]++;
 if(!S.m.visitors.includes(c.id)){S.m.visitors.push(c.id);c.visits?S.m.retC++:S.m.newC++}
 S.m.sats.push(sat);S.st.served++;S.st.rev+=pay+tip;if(sat>=90)S.st.hi90++;if(sat>=100)S.st.hi100++;
 if(FE&&festHit){fqBump(FE,'nails');if(sat>=90)fqBump(FE,'hi')}setTimeout(checkAch,2600);const lvB=lvInfo().lv;S.xp+=sat;const lvA=lvInfo().lv;let lvUp='';
 if(lvA>lvB){const bonus=1000*lvA;S.cash+=bonus;S.m.rev+=0;const un=[...A_STYLES.filter(x=>x[2]===lvA).map(x=>'髮型「'+x[1]+'」'),...A_ACC.filter(x=>x[2]===lvA).map(x=>'配件「'+x[1]+'」'),...SHOP_DECO.filter(x=>x.lv===lvA).map(x=>'店面裝飾「'+x.n+'」'),...ALL.filter(x=>x.lv===lvA&&x.p).slice(0,3).map(x=>'商店新品「'+x.n+'」')];
  lvUp=`<div class="lvup"><b>🎉 升到 Lv.${lvA}！</b>獎金 ${money(bonus)}${un.length?'<br>解鎖：'+un.join('、'):''}</div>`;S.lvl=lvA}
 // 評價與脆
 const reasons=[];
 if(!v.flags.slipper)reasons.push('進門連拖鞋都沒給，直接叫我坐');
 if(v.injury)reasons.push('磨到我流血，痛死了');
 if(v.cond.old&&!v.prep.remove)reasons.push('舊甲沒卸就直接做上去，三天就翹起來');
 if(v.uncured)reasons.push('照燈沒照乾，回家還黏黏的');
 if(hot()&&S.broken.ac)reasons.push('店裡熱到爆，冷氣壞了也不修');
 if(!T.sterilized)reasons.push('工具好像沒消毒，看了有點怕');
 if(over>1.3)reasons.push(`說好預算，結果結帳 ${money(v.bill.total)}，比想的貴超多`);
 if(ds.total<50)reasons.push('做出來跟我要的完全不一樣');
 if(v.ev.bargain==='no')reasons.push('只是問能不能便宜一點，臉就很臭');
 let post=null;
 if(sat<60||(sat<70&&reasons.length>=2)||(c.influ&&sat<70)){post={day:S.day,who:c.name,bad:1,text:`${c.influ?'【網紅實測】':''}${S.store}踩雷了⋯⋯${rand(reasons.length?reasons:['整體體驗很普通，不會再去'])}。大家參考一下😮‍💨`};S.rep=clamp(S.rep-(HP('樂觀')?3.6:6)*(c.influ?2:1),0,100);S.m.bad++}
 else if(c.influ&&sat>=85){post={day:S.day,who:c.name,bad:0,text:`【網紅推薦】${S.store}真的太會做了！大家快去預約 💅✨（${Math.round(c.influ/1000)}K 粉絲看到了）`};S.rep=clamp(S.rep+5,0,100);S.followers+=Math.round(c.influ/80);S.nextPostBoost=1;S.m.good++}
 else if(sat>=88){post={day:S.day,who:c.name,bad:0,text:`今天在${S.store}做的指甲好喜歡！${v.care.massage?'還有手部按摩超舒服，':''}${rand(['老闆娘超會聊天','細節很用心','會推薦朋友來'])} 💅✨`};S.rep=clamp(S.rep+1.5,0,100);S.followers+=4;S.m.good++}
 else S.rep=clamp(S.rep+(sat-70)/40,0,100);
 if(post)S.feed.unshift(post);S.feed=S.feed.slice(0,60);
 // 熟客紀錄
 c.visits++;c.lastSat=sat;c.lastDay=S.day;c.known.persona=1;if(v.asked.includes('job'))c.known.job=1;
 const main=v.nails[0];c.notes.push(`${calMonth()}/${dom()} ${main.c||''}${DS(main).join('＋')}，${sat} 分`);c.notes=c.notes.slice(-5);
 if(c.booked===S.day)c.booked=null;
 let rebook=false;if(v.rebookAsk&&sat>=70&&Math.random()<.85){c.booked=S.day+rint(7,14);rebook=true;bump('rebook')}
 if(!S.best||ds.total>S.best.score)S.best={score:ds.total,nails:v.nails};
 // 任務
 if(sat>=90)bump('hi90');if(pay>=1500)bump('upsell');if(v.care.oil&&v.care.cream&&v.care.massage)bump('care');if(c.visits>1)bump('regular');
 T.results.push({name:c.name,sat,pay,post:!!post&&post.bad});
 if(T.rain){S.cash+=200;T.earn+=200;S.m.rev+=200}
 let storyH='';if(v.story){const ST=STORIES.find(x=>x.id===v.story.id),R=S.stories[v.story.id],C=ST.ch[v.story.ch],okS=sat>=70;R.sc=(R.sc||[]);R.sc.push(sat);R.ch++;
  storyH=`<div class="evbox story"><b>${ST.ic} ${ST.title}・第 ${v.story.ch+1}/${ST.ch.length} 集</b><small>${esc(okS?C.good:C.bad)}</small></div>`;
  if(R.ch>=ST.ch.length){R.done=1;const avgS=R.sc.reduce((a,b)=>a+b,0)/R.sc.length,mul=avgS>=80?1:avgS>=65?.6:.3,cash=Math.round(ST.reward.cash*mul);S.cash+=cash;T.earn+=cash;S.rep=clamp(S.rep+ST.reward.rep*mul,0,100);if(ST.reward.fol)S.followers+=Math.round(ST.reward.fol*mul);
   if(ST.reward.friends)for(let i=0;i<ST.reward.friends;i++){const f=newRosterCust();f.booked=S.day+rint(2,8)}
   (S.memories=S.memories||[]).push({id:ST.id,day:S.day,avg:Math.round(avgS)});
   storyH+=`<div class="evbox" style="background:#fff4e0"><b>🎬 故事完結！</b><small>${esc(ST.reward.txt)}<br>獎勵 ${money(cash)}　·　聲望 +${(ST.reward.rep*mul).toFixed(1)}　·　回憶收進「📚 圖鑑」</small></div>`}
  else c.booked=S.day+rint(4,6)}
 save();
 const mood=sat>=75?'happy':sat>=55?'':'sad';
 open(`<div class="polaroid"><svg viewBox="-42 6 340 236">${handSVG(v.nails,null,'pf',false)}</svg><div class="cap"><span>${esc(S.store)} · ${calMonth()}/${dom()}</span><span>for ${esc(c.name)}</span></div></div><div class="resrow">${face({...c,oc:P.oc,acc:P.acc},mood)}<div><div class="score">${sat}<small> 滿意度</small></div></div></div>
 ${lvUp}${storyH}<div class="say">${esc(c.name)}：「${sat>=90?'太喜歡了！下次還要找你 😍':sat>=75?'很喜歡～謝謝你！':sat>=55?'嗯…還可以啦':'唉…'}」</div>
 <h3>作品 ${ds.total} 分（占 60%）</h3>${ds.rows.map(x=>x[1]<0?`<div class="barrow warn"><span>${x[0]}</span><b></b><span>−${x[2]}</span></div>`:`<div class="barrow"><span>${x[0]}</span><b><i style="width:${Math.round(x[1]*100)}%"></i></b><span>${Math.round(x[1]*x[2])}/${x[2]}</span></div>`).join('')}
 <h3>服務 ${Math.round(svcSum)}/40</h3>${svc.map(x=>`<div class="barrow"><span>${x[0]}</span><b><i style="width:${clamp(x[1]/x[2],0,1)*100}%"></i></b><span>${Math.round(x[1])}/${x[2]}</span></div>`).join('')}
 ${extra<-2?`<div class="barrow warn"><span>其他扣分</span><b></b><span>${Math.round(extra)}</span></div>`:''}
 <div class="tip">💡 ${esc(ds.tip)}${v.prepMiss&&v.prepMiss.length?`<br>💡 前置處理判斷有誤：${v.prepMiss.map(k=>({remove:'卸甲',cuticle:'推甘皮',shape:'修甲型',buff:'甲面打磨',build:'甲面補強'})[k]).join('、')}`:''}${over>1.15?`<br>💡 超出她的預算 ${Math.round((over-1)*100)}%`:''}${!c.shapeAny&&v.shape!==c.shape?`<br>💡 她想要的是${esc(c.shape)}，你修成了${esc(v.shape)}`:''}${!v.flags.wash?'<br>💡 進門記得請客人洗手':''}</div>
 ${post?`<div class="post ${post.bad?'bad':''}"><b>${post.bad?'🧵 脆上出現一篇負評…':'📸 收到好評！'}</b><p>${esc(post.text)}</p></div>`:''}
 <div class="earn">收入 ${money(pay)}${tip?`　小費 ${money(tip)}`:''}<br><small>材料成本 -${money(mat)}</small></div>${rebook?`<div class="bonus"><span>📅 已預約 ${Math.min(30,c.booked-S.day)} 天後再來</span></div>`:v.rebookAsk?'<div class="sub">她說再看看…</div>':''}
 <button class="big" id="nextC">${T.qi+1>=T.queue.length?'打烊 🌙':'下一位客人'}</button>`);
 if(sat>=90)confetti();
 $('nextC').onclick=()=>{close();S.step='leave';render();playAnim('leave',2600,()=>{T.qi++;nextCustomer()})};
}

// ================= 打烊 / 月報 =================
function renderNight(){
 const T=S.today;
 if(!T.closed){
  const rent=Math.round(RENT/PER_MONTH),util=120+(hot()&&!S.broken.ac?[180,120,90][S.eq.ac]:40);
  S.cash-=rent+util;S.m.cost.rent+=rent;S.m.cost.util+=util;T.costs+=rent+util;
  window.track&&track('day_end',{game_day:S.day,served:T.results.length,value:Math.round(T.earn),avg_sat:T.results.length?Math.round(T.results.reduce((a,r)=>a+(r.sat||0),0)/T.results.length):0,lv:lvInfo().lv});
  if(!T.dayM.some(m=>m.id==='nobad'&&m.done)&&!T.results.some(r=>r.post))bump('nobad');
  if(T.clock>CLOSE_T){const ot=Math.round((T.clock-CLOSE_T)/60*90);T.ot=ot;S.cash-=ot;S.m.cost.util+=ot;T.costs+=ot}
  if(T.chores&&T.chores.some(x=>x.id==='account'&&!x.done)&&Math.random()<.3){T.lostAcc=200;S.cash-=200;T.costs+=200}
  {const ex=S.eq.expand||0;if(ex){const n=rint(1,2)+(ex>=2?1:0),inc=Array.from({length:n},()=>rint(800,1300)+(ex>=2?rint(0,800):0)).reduce((a,b)=>a+b,0),sal=ex>=2?2200:1200;T.asst={n,inc,sal};S.cash+=inc-sal;S.m.rev+=inc;S.m.cost.util+=sal;T.earn+=inc;T.costs+=sal;S.st.served+=0}}
  {const FE=festOf(S);if(FE&&T.tasks.post)fqBump(FE,'post')}
  if(T.choreBonus)S.st.choreDays++;
  T.closed=1;save();setTimeout(checkAch,800);
 }
 const avg=T.results.length?Math.round(T.results.reduce((a,r)=>a+r.sat,0)/T.results.length):0;
 const monthEnd=dom()===PER_MONTH,contestDay=dom()%7===0&&!T.contest;
 $('main').innerHTML=`<div class="card"><h2>🌙 打烊了</h2><p class="small">🕐 ${T.clock?`最後一位客人離開 ${hm(T.clock)}`:''}${T.ot?`　·　超時加班，多付水電 ${money(T.ot)}`:T.clock?'　·　準時下班 🎉':''}</p>${T.asst?`<p class="small">🏪 助理今天接了 ${T.asst.n} 位客人，收入 ${money(T.asst.inc)}，薪水 ${money(T.asst.sal)}</p>`:''}${gameAvail()?`<div class="ev" style="background:#fff4e6"><b>🎮 今天開放限時小遊戲！</b><p>${festOf(S)?festOf(S).ic+' '+festOf(S).n+'特別版':'色膠接接樂'}，20 秒拿獎金</p><button class="big" id="bGame" style="margin-top:4px">去玩 🎮</button></div>`:''}${T.chores?`<p class="small">🏪 店務完成 ${T.chores.filter(x=>x.done).length}/${T.chores.length}${T.choreBonus?"（全勤 +NT$300 🎉）":"　·　打烊後還能補做（點上方「休息／店務」，會算加班）"}${T.lostAcc?"　·　⚠ 沒記帳，帳對不起來少了 NT$200":""}</p>`:""}${T.self?`<p class="small">🧍 今天：喝水 ${T.self.water} 次${T.self.coffee?`、咖啡 ${T.self.coffee} 杯`:''}　·　${T.self.meal?'有吃正餐 🍱':'⚠ 一整天沒吃正餐'}　·　上廁所 ${T.self.wc} 次${T.self.hold?`（憋到極限 ${T.self.hold} 次 😣）`:''}</p>`:''}${missionsHTML()}
 <div class="bill">${T.results.map(r=>`<div><span>${esc(r.name)} ${r.post?'🧵':''}</span><b>${r.sat} 分 · ${money(r.pay)}</b></div>`).join('')}
 <div class="tot"><span>今日收入</span><b>${money(T.earn)}</b></div><div><span>今日支出（房租、水電、材料、維修）</span><b>-${money(T.costs)}</b></div><div class="tot"><span>今日淨賺</span><b>${money(T.earn-T.costs)}</b></div></div>
 <p class="small">平均滿意度 ${avg}　·　粉絲 ${S.followers}　·　本月不重複客人 ${S.m.visitors.length} 位</p>
 ${contestDay?`<div class="ev" style="background:#fff8e6"><b>🏆 本週美甲比賽開始報名！</b><p>主題：「${T.ctTheme||(T.ctTheme=rand(CONTEST_THEMES).n)}」。前三名有獎金和聲望。</p><button class="big" id="bCt" style="margin-top:4px">報名參賽 ✨</button></div>`:''}
 ${teaserHTML()}
 <div class="row2"><button id="bEq">🛠 設備</button><button id="bMat">🎨 材料</button></div>
 <button class="big" id="nextDay">${monthEnd?'看本月月報 📊':'明天繼續 →'}</button></div>`;
 if($('bGame'))$('bGame').onclick=()=>miniGame();$('bEq').onclick=()=>equipShop(false);$('bMat').onclick=()=>matShop('c');if($('bCt'))$('bCt').onclick=()=>{S.phase='contest';D.nails=Array.from({length:5},()=>blank('杏仁'));D.sel=[1,1,1,1,1];D.idp='ct';save();render()};
 $('nextDay').onclick=()=>{if(monthEnd)return monthReport(true);S.day++;startDay()};
}
function renderContest(){
 const T=S.today,th=CONTEST_THEMES.find(x=>x.n===T.ctTheme)||CONTEST_THEMES[0];
 $('main').innerHTML=`<div class="card"><h2>🏆 週美甲比賽</h2><p>主題：<b>「${th.n}」</b>（評審看：符合主題、配色、設計感、精緻度）</p><p class="small">用你目前有的材料做一組作品，不限時間。</p></div><div id="designer">${designerHTML()}</div><button class="big" id="ctGo">送出作品給評審 →</button>`;
 $('ctGo').onclick=()=>{if(!D.nails.every(n=>n.c)){toast('五隻都要上色喔');return}
  const N=D.nails,dis=[...new Set(th.t.flatMap(t=>OPP[t]||[]))].filter(t=>!th.t.includes(t));
  const f=fitOf(N,th.t,dis),h=harmony(N),ac=accent(N),dt=detail(N);
  let sc=Math.round(f.v*45+h.v*20+ac.v*15+dt.v*20+(ASP().t.some(t=>th.t.includes(t))?5:0)+(HP('美感好')?3:0));sc=clamp(sc,0,100);
  const rivals=RIVALS.slice().sort(()=>Math.random()-.5).slice(0,4).map(n=>({n,s:rint(58,90)}));
  const board=[...rivals,{n:S.store,s:sc,me:1}].sort((a,b)=>b.s-a.s),rank=board.findIndex(x=>x.me)+1;
  const prize=[0,6000,3000,1500][rank]||0,repG=[0,6,3,1][rank]||0;
  S.cash+=prize;S.m.rev+=prize;S.rep=clamp(S.rep+repG,0,100);if(rank===1){S.followers+=80;S.feed.unshift({day:S.day,who:'評審',bad:0,text:`恭喜 ${S.store} 拿下週美甲比賽「${th.n}」第一名！🏆`})}
  T.contest=1;S.phase='night';save();
  open(`<h2>🏆 比賽結果：「${th.n}」</h2><div class="polaroid"><svg viewBox="-42 6 340 236">${handSVG(N,null,'cr',false)}</svg><div class="cap"><span>${esc(S.store)}</span><span>${sc} 分</span></div></div>
  <div class="bill">${board.map((x,i)=>`<div style="${x.me?'font-weight:700;color:var(--accent)':''}"><span>${['🥇','🥈','🥉'][i]||(i+1)+'.'} ${esc(x.n)}</span><b>${x.s} 分</b></div>`).join('')}</div>
  <div class="earn">${rank<=3?`第 ${rank} 名！獎金 ${money(prize)}　聲望 +${repG}`:'這次沒得名，下週再加油！'}</div>${f.v<.7?`<div class="tip">💡 「${th.n}」可以試試：${suggest(th.t,dis)}</div>`:''}<button class="big" id="ctOk">好</button>`);
  if(rank===1)confetti();$('ctOk').onclick=()=>{close();render()}};
}
function monthStats(){const m=S.m,cost=Object.values(m.cost).reduce((a,b)=>a+b,0),avg=m.sats.length?Math.round(m.sats.reduce((a,b)=>a+b,0)/m.sats.length):0;return{cost,avg,profit:m.rev-cost}}
function monthReport(final){
 const m=S.m,st=monthStats(),CN={rent:'房租',util:'水電',mat:'材料',repair:'維修',equip:'買設備',stock:'耗材補貨'};
 const limRows=S.limited.length?S.limited.map((l,i)=>`<div><span>限定款「${esc(l.name)}」${money(l.price)}</span><b>${m.lim[i]} 份 · ${money(m.lim[i]*l.price)}</b></div>`).join(''):'';
 open(`<h2>📊 ${calMonth()} 月${final?'月報':'（目前累計）'}</h2><div class="sub">${esc(S.store)} · 第 ${Math.ceil(S.day/PER_MONTH)} 個月</div>
 <div class="kpi"><div><small>營收</small><b>${money(m.rev)}</b></div><div><small>淨利</small><b class="${st.profit<0?'neg':''}">${money(st.profit)}</b></div><div><small>不重複客人</small><b>${m.visitors.length} 位</b></div><div><small>平均滿意度</small><b>${st.avg}</b></div></div>
 <h3>支出明細</h3><div class="bill">${Object.entries(m.cost).map(([k,v])=>`<div><span>${CN[k]}</span><b>${money(v)}</b></div>`).join('')}<div class="tot"><span>總支出</span><b>${money(st.cost)}</b></div></div>
 <h3>客人</h3><div class="bill"><div><span>服務人次</span><b>${m.svc}</b></div><div><span>新客 / 回頭客</span><b>${m.newC} / ${m.retC}</b></div><div><span>爽約（定金沒收）</span><b>${m.noshow}</b></div><div><span>好評 / 負評</span><b>${m.good} / ${m.bad}</b></div></div>
 ${limRows?`<h3>限定款銷量</h3><div class="bill">${limRows}</div>`:''}
 ${final?`<button class="big" id="mNext">送出成績，設計下個月限定款 →</button>`:''}`);
 if(final)$('mNext').onclick=async()=>{
  const rec={store:S.store,month:`${calMonth()}月`,profit:st.profit,rev:m.rev,rep:Math.round(S.rep),avg:st.avg,n:m.visitors.length,ts:Date.now()};
  S.hist.push(rec);submitBoard(rec);
  S.m=newMonth();S.day++;S.limited=[];S.limDraft=0;S.phase='limited';D.nails=Array.from({length:5},()=>blank('杏仁'));D.sel=[1,1,1,1,1];close();save();render()};
}

// ================= 商店 =================
function equipShop(fromMorning){
 const LV=lvInfo().lv;
 open(`<h2>🛠 設備</h2><div class="sub">現金 ${money(S.cash)}　·　Lv.${LV}　·　越高階的設備要等級越高才買得到</div><div class="eqlist">${EQUIP.map(e=>{const t=S.eq[e.id],cur=e.tiers[t],nx=e.tiers[t+1],cd=Math.round(S.cond[e.id]),nlv=nx?tierLv(e,t+1):0,noW=!e.tiers[t][2].wear;
  if((e.lv||1)>LV)return `<div class="eq lockd"><div class="eqh"><b>${e.icon} ${e.n}</b><span>🔒 Lv.${e.lv} 解鎖</span></div></div>`;
  return `<div class="eq ${S.broken[e.id]?'broken':''}"><div class="eqh"><b>${e.icon} ${e.n}</b><span>${cur[0]}（${t+1}/${e.tiers.length} 階）</span></div>
  ${noW?'':`<div class="cond"><b><i style="width:${cd}%;background:${cd<30?'#e0675f':cd<60?'#e0a04a':'#8fc18a'}"></i></b><small>${S.broken[e.id]?'⚠ 故障中':'狀態 '+cd+'%'}</small></div>`}
  <div class="row">${!noW&&(S.broken[e.id]||cd<60)?`<button data-fix="${e.id}">${S.broken[e.id]?'維修':'保養'} ${money(repairCost(e.id))}</button>`:''}${nx?(nlv>LV?`<button disabled class="lock">🔒「${nx[0]}」Lv.${nlv} 解鎖</button>`:`<button data-pv="${e.id}">👀 看升級「${nx[0]}」${money(nx[1])}</button><button data-up="${e.id}" hidden></button>`):'<span class="small">已是最高階 ✨</span>'}</div></div>`}).join('')}</div>
  <button class="big ghost" id="cl">關閉</button>`);
 sheet.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const id=b.dataset.up,nx=EQ(id).tiers[S.eq[id]+1];if(id==='audio')setTimeout(()=>{if(S.music)BGM.setTier(S.eq.audio)},50);if(S.cash<nx[1]||tierLv(EQ(id),S.eq[id]+1)>lvInfo().lv)return;S.cash-=nx[1];S.m.cost.equip+=nx[1];if(S.today)S.today.costs+=nx[1];S.eq[id]++;S.cond[id]=100;S.broken[id]=0;
  if(S.today)S.today.events.forEach(e=>{if(e.kind==='broken'&&e.id===id)e.done=1});toast(`換上「${nx[0]}」了！`);save();render();equipShop(fromMorning)});
 sheet.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>eqPreview(b.dataset.pv,fromMorning));
 sheet.querySelectorAll('[data-fix]').forEach(b=>b.onclick=()=>{const id=b.dataset.fix,c=repairCost(id);if(S.cash<c){toast('現金不夠');return}S.cash-=c;S.m.cost.repair+=c;if(S.today)S.today.costs+=c;S.broken[id]=0;S.cond[id]=80;
  if(S.today)S.today.events.forEach(e=>{if(e.kind==='broken'&&e.id===id)e.done=1});save();render();equipShop(fromMorning)});
 $('cl').onclick=()=>{close();if(fromMorning&&S.today&&S.phase==='morning'&&!S.today.tasks.check){S.today.tasks.check='設備巡過一輪了';save()}render()};
}
function matShop(tab){
 const L=lvInfo().lv,TAB={c:'色膠組',d:'款式技法',h:'手繪',o:'飾品素材'};let items;
 const SALE=S.today&&S.today.sale?.7:1;
 if(tab==='c')items=FAMILIES.filter(f=>f.price).map(f=>({n:f.n,fam:f.id,p:Math.round(f.price*SALE),lv:f.lv,own:owned('c').some(x=>I(x).fam===f.id),pic:`<span class="fam">${COLORS.filter(c=>c.fam===f.id).filter((_,i)=>i%4===0).map(c=>`<i style="background:${c.h}"></i>`).join('')}</span>`,desc:'20 色'}));
 else{const FE=festOf(S);items=ALL.filter(x=>x.kind===tab&&x.p&&(!x.fest||S.own.includes(x.n)||(FE&&FE.items.includes(x.n)))).map(x=>({n:x.n,p:Math.round(x.p*SALE),lv:x.lv,own:S.own.includes(x.n),desc:x.fest?(FE&&FE.items.includes(x.n)?`${FE.ic} 期間限定`:'限定款'):'',pic:`<svg viewBox="0 0 24 32">${nailArt('s'+x.n,4,3,16,24,'#e8899c',tab==='d'?x.n:'單色',tab==='h'?[x.n]:[],tab==='o'?[x.n]:[])}</svg>`}))}
 open(`<h2>🎨 材料商店${SALE<1?' <small style="color:#e0675f">🏷️ 今天 7 折</small>':''}</h2><div class="sub">現金 ${money(S.cash)}　·　Lv.${L}（服務客人累積經驗升級）</div><div class="tabs">${Object.entries(TAB).map(([k,v])=>`<button data-t="${k}" class="${k===tab?'on':''}">${v}</button>`).join('')}</div>
 <div class="shopgrid">${items.map((it,i)=>`<button class="item ${it.own||it.lv>L||S.cash<it.p?'dim':''}" data-i="${i}">${it.pic}<span>${it.n}${it.desc?` <small style="color:var(--mute);display:inline">${it.desc}</small>`:''}<small>${it.own?'✓ 已擁有':it.lv>L?`🔒 Lv.${it.lv}`:money(it.p)}</small></span></button>`).join('')}</div><button class="big ghost" id="cl">關閉</button>`);
 sheet.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>matShop(b.dataset.t));
 sheet.querySelectorAll('.item').forEach(b=>b.onclick=()=>matPreview(items[+b.dataset.i],tab,L));
 const buyMat=it=>{if(it.own||S.cash<it.p||it.lv>L)return;window.track&&track('buy',{item:it.n,value:it.p});S.cash-=it.p;S.m.cost.stock+=it.p;if(S.today)S.today.costs+=it.p;
  if(tab==='c')COLORS.filter(c=>c.fam===it.fam).forEach(c=>S.own.push(c.n));else S.own.push(it.n);toast(`買了「${it.n}」`);save();render();matShop(tab)};matShop._buy=buyMat;
 $('cl').onclick=()=>{close();render()};
}
function matPreview(it,tab,L){
 const base=(COLORS.find(c=>c.n==='裸粉')||COLORS.find(c=>c.fam==='nude')||COLORS[0]).n,sh=['杏仁','橢圓','方圓','杏仁','橢圓'];
 let nails;if(tab==='c'){const cs=COLORS.filter(c=>c.fam===it.fam);nails=sh.map((s,i)=>({...blank(s),c:cs[Math.floor(i*cs.length/5)].n}))}
 else nails=sh.map(s=>({...blank(s),c:base,d:tab==='d'?it.n:null,h:tab==='h'?[it.n]:[],o:tab==='o'?[it.n]:[]}));
 const info=tab==='c'?'':(I(it.n).tip||I(it.n).desc||'');
 const why=it.own?'✓ 已經擁有':it.lv>L?`🔒 Lv.${it.lv} 才能買`:S.cash<it.p?`現金不夠（還差 ${money(it.p-S.cash)}）`:'';
 open(`<h2>👀 預覽：${esc(it.n)}</h2><div class="sub">${tab==='c'?'這組 20 色會一次全部入手，下面是其中幾色上手的樣子':'做在指甲上大概是這樣（底色為示意）'}</div>
 <div class="pvhand"><svg viewBox="-42 6 340 236">${handSVG(nails,[0,0,0,0,0],'pv',false)}</svg></div>
 ${tab==='c'?`<div class="pvsw">${COLORS.filter(c=>c.fam===it.fam).map(c=>`<i title="${esc(c.n)}" style="background:${c.h}"></i>`).join('')}</div>`:''}${info?`<p class="small">${esc(info)}</p>`:''}
 <div class="pvrow"><button class="big ghost" id="pvBack">← 回商店</button><button class="big" id="pvBuy" ${why?'disabled':''}>${why||'購買 '+money(it.p)}</button></div>`);
 $('pvBack').onclick=()=>matShop(tab);$('pvBuy').onclick=()=>{if(!why)matShop._buy(it)}}
function eqPreview(id,fromMorning){
 const e=EQ(id),t=S.eq[id],cur=e.tiers[t],nx=e.tiers[t+1];if(!nx)return;const LV=lvInfo().lv,nlv=tierLv(e,t+1);
 const LB={cure:['照燈時間','x',1],prep:['前置時間','x',1],risk:['磨傷機率','%',1],prec:['精緻度加分','+',0],sat:['客人滿意度','+',0],draw:['吸引客人','+',0],hyg:['衛生評價','+',0],dur:['作品持久度','+',0],wear:['損耗速度','x',1],asst:['助理人數','',0]};
 const keys=[...new Set([...Object.keys(cur[2]),...Object.keys(nx[2])])].filter(k=>LB[k]);
 const fmt=(k,v)=>{v=v||0;const [_,u]=LB[k];return u==='x'?'×'+v:u==='%'?Math.round(v*100)+'%':u==='+'?(v>0?'+':'')+v:String(v)};
 const rows=keys.map(k=>{const a=cur[2][k]||0,b=nx[2][k]||0;if(a===b)return '';const better=LB[k][2]?b<a:b>a;return `<div><span>${LB[k][0]}</span><b>${fmt(k,a)} → <em style="color:${better?'#3f9a5a':'#c0504d'}">${fmt(k,b)} ${better?'▲':'▼'}</em></b></div>`}).join('');
 const scene=['reno','expand'].includes(id)?(()=>{const o=S.eq[id];S.eq[id]=t+1;const s=sceneSVG(S,null);S.eq[id]=o;return `<div class="pvscene">${s}</div>`})():'';
 const why=nlv>LV?`🔒 Lv.${nlv} 才能買`:S.cash<nx[1]?`現金不夠（還差 ${money(nx[1]-S.cash)}）`:'';
 open(`<h2>👀 預覽：${e.icon} ${esc(nx[0])}</h2><div class="sub">${e.n}　·　目前：${esc(cur[0])}</div>${scene}
 <div class="bill pvcmp">${rows||'<div><span>主要差別</span><b>外觀與質感升級</b></div>'}</div><p class="small">${S.broken[id]?'⚠ 目前這台故障中，升級後會直接換新。':'升級後狀態會回到 100%。'}</p>
 <div class="pvrow"><button class="big ghost" id="pvBack">← 回設備</button><button class="big" id="pvBuy" ${why?'disabled':''}>${why||'升級 '+money(nx[1])}</button></div>`);
 $('pvBack').onclick=()=>equipShop(fromMorning);$('pvBuy').onclick=()=>{if(why)return;equipShop(fromMorning);const b=sheet.querySelector(`[data-up="${id}"]`);if(b)b.onclick()}}
function feedView(){
 open(`<h2>🧵 脆 & 📸 評價</h2><div class="sub">聲望 ⭐ ${Math.round(S.rep)}　·　負評會讓新客變少</div>${S.feed.length?S.feed.map(p=>`<div class="post ${p.bad?'bad':''}"><small>第 ${p.day} 天 · ${p.bad?'脆':'PicGram'} · ${esc(p.who.slice(0,1))}○○</small><p>${esc(p.text)}</p></div>`).join(''):'<p class="sub">還沒有人評論你的店</p>'}<button class="big ghost" id="cl">關閉</button>`);$('cl').onclick=close}
function rosterView(){
 const list=S.roster.filter(c=>c.visits).sort((a,b)=>b.visits-a.visits);
 open(`<h2>📒 熟客名冊</h2><div class="sub">來過 ${list.length} 位客人</div>${list.map(c=>{const P=PERSONAS[c.pi];return `<div class="rc"><b>${esc(c.name)}</b> <small>來過 ${c.visits} 次${c.booked>S.day?` · 已預約第 ${c.booked} 天`:''}</small><div class="small">${c.known.persona?P.n+'｜':''}${c.known.job?JOBS[c.ji].n+'｜':''}${c.known.shape?c.shape+'｜':''}上次 ${c.lastSat} 分</div></div>`}).join('')}<button class="big ghost" id="cl">關閉</button>`);$('cl').onclick=close}

// ================= 排行榜 =================
let dbp=null,usr=null;
async function getDB(){if(!window.claude||!claude.use)return null;try{dbp=dbp||claude.use('db');const db=await dbp;usr=usr||await claude.use('user');return db}catch(e){return null}}
async function submitBoard(rec){try{const db=await getDB();if(!db||!usr)return;const id=await usr.id();if(!id)return;
 const ref=db.doc('board/'+id);const old=await ref.get();if(old.exists&&old.data().profit>=rec.profit)return;await ref.set(rec)}catch(e){}}
async function boardView(){
 const local=S.hist.slice().sort((a,b)=>b.profit-a.profit).slice(0,10);
 open(`<h2>🏆 排行榜</h2><div class="tabs"><button class="on">世界排名</button></div><div id="world" class="sub">讀取中…</div>
 <h3>我的歷史月份</h3>${local.length?`<div class="bill">${local.map((r,i)=>`<div><span>${i+1}. ${esc(r.month)}（滿意度 ${r.avg}）</span><b>${money(r.profit)}</b></div>`).join('')}</div>`:'<p class="sub">完成第一個月就會上榜</p>'}<button class="big ghost" id="cl">關閉</button>`);
 $('cl').onclick=close;
 const w=$('world');const t=setTimeout(()=>{if(w&&w.textContent==='讀取中…')w.textContent='目前連不到世界排名'},10000);
 try{const db=await getDB();if(!db){clearTimeout(t);w.textContent='這個版本沒有連上世界排名（要登入並有互動權限才能上榜）';return}
  const snap=await db.collection('board').orderBy('profit','desc').limit(20).get();clearTimeout(t);
  if(!snap.docs.length){w.textContent='還沒有人上榜，月底送出成績就能當第一名！';return}
  w.innerHTML=`<div class="bill">${snap.docs.map((d,i)=>{const r=d.data();return`<div><span>${i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1)+'.'} ${esc(r.store||'')}</span><b>${money(r.profit||0)} · ⭐${esc(r.rep||0)}</b></div>`}).join('')}</div>`;
 }catch(e){clearTimeout(t);w.textContent='目前連不到世界排名'}
}

// ================= 工具列 =================
$('tools').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(!b)return;const k=b.dataset.tool;
 if(k==='music'){musicSheet();return}
 if(k==='fb')return feedbackSheet();
 if(k==='tut'){Tutorial.restart();toast('📖 教學重新開始，跟著 Momo 前輩的提示走');return}
 if(k==='save')return saveSheet();
 if(S.phase==='setup'){toast('先輸入店名開店喔');return}
 if(k==='trip')return tripSheet();if(k==='book')return bookSheet();if(k==='fs'){const f=$('fsBtn');if(f)f.click();return}
 if(k==='fast'){S.fast=!S.fast;save();b.textContent=S.fast?'⏩ 快速：開':'⏩ 快速：關';toast(S.fast?'快速模式：跳過走路動畫、等待縮短':'恢復正常速度');return}
 if(k==='look')lookShop();if(k==='event')eventView();
 if(k==='artist')artistView();if(k==='eq')equipShop(false);if(k==='mat')matShop('c');if(k==='feed')feedView();if(k==='roster')rosterView();if(k==='report')monthReport(false);if(k==='rank')boardView();
 if(k==='reset')open(`<h2>重新開店？</h2><div class="sub">所有進度都會清除</div><button class="big" id="yes">確定重新開始</button><button class="big ghost" id="no">取消</button>`),$('yes').onclick=()=>{S=freshS();save();close();render()},$('no').onclick=close;
});
if(S.phase==='serve'&&S.step==='prep'){S.step='check'}
if(S.phase==='serve'&&S.today&&(!S.today.cur||S.step==='break')){S.today.brkFor=S.today.qi;setTimeout(nextCustomer,50)}
render();
{const fb=document.querySelector('[data-tool="fast"]');if(fb)fb.textContent=S.fast?'⏩ 快速：開':'⏩ 快速：關'}
{const mb=document.querySelector('[data-tool="music"]');if(mb)mb.textContent=musicLabel();
 if(S.music){const go=()=>{if(S.music&&!BGM.on)BGM.start(S.eq.audio||0,S.station||'chill');document.removeEventListener('pointerdown',go)};document.addEventListener('pointerdown',go)}}
patchCheck();
setTimeout(cloudLoad,50);
if(S.day>1&&!S.tutDone)S.tutOff=true;
{let f=null;try{f=+localStorage.getItem('nailShop_first')||0;if(!f){f=Date.now();localStorage.setItem('nailShop_first',f)}}catch(e){}
 const since=f?Math.floor((Date.now()-f)/864e5):0;window.track&&track('open',{game_day:S.day||0,days_since_first:since,returning:since>0?1:0,lv:lvInfo().lv});}
setTimeout(dailyGift,2500);
Tutorial.init({get S(){return S},save,ready:()=>{const b=document.getElementById('openShop');return !!b&&!b.disabled},cur:()=>S.today&&S.today.cur});
window._dbg=()=>({S,hm,D,render});
}
