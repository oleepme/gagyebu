function render(V){
const W=['일','월','화','수','목','금','토'];
const won=v=>Math.round(v).toLocaleString('ko-KR');
const man=v=>{const a=Math.abs(v);if(a<1e4)return (v<0?'-':'')+Math.round(a).toLocaleString('ko-KR');let s;if(a>=1e8){const e=Math.floor(a/1e8),r=Math.round((a-e*1e8)/1e4);return (v<0?'-':'')+e+'억'+(r?' '+r.toLocaleString('ko-KR')+'만':'');}if(a>=1e6)s=Math.round(a/1e4).toLocaleString('ko-KR');else{s=(Math.round(a/1e3)/10).toFixed(1).replace(/\.0$/,'');}return (v<0?'-':'')+s+'만';};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I={
  ref:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 16V9M12 16V5M17 16v-3"/>',
  won:'<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  tick:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
};
const G={
 '술':{bg:'#FDE3E0',c:'#E0473C',ic:'<path d="M8 22h8M12 15v7M5 3h14l-1 7a6 6 0 0 1-12 0z"/>'},
 '유흥':{bg:'#FDEBDD',c:'#C9661C',ic:'<rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>'},
 '식비':{bg:'#E1EAFC',c:'#2F5FD0',ic:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>'},
 '쇼핑':{bg:'#ECE8F8',c:'#6E5BB0',ic:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>'},
 '미분류':{bg:'#FDE8DA',c:'#B2643F',ic:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'},
 '필수':{bg:'#E3F3EC',c:'#2E8A62',ic:'<path d="M3 9.5 12 3l9 6.5V21H3z"/><path d="M9 21v-7h6v7"/>'},
 'AI구독':{bg:'#ECE8F8',c:'#6E5BB0',ic:'<path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/>'},
 '기타구독':{bg:'#ECE8F8',c:'#6E5BB0',ic:I.ref},
 '구독':{bg:'#ECE8F8',c:'#6E5BB0',ic:I.ref},
 '고정비':{bg:'#E3F3EC',c:'#2E8A62',ic:'<path d="M3 9.5 12 3l9 6.5V21H3z"/><path d="M9 21v-7h6v7"/>'}
};
const gOf=g=>G[g]||G['미분류'];
const svg=(p,st)=>`<svg class="i" viewBox="0 0 24 24"${st?` style="${st}"`:''}>${p}</svg>`;
const CVS=/^(CU|GS25|씨유|세븐일레븐|이마트24|미니스톱)/i;
const subLabel=(g,sub,memo)=>(g==='술'||g==='유흥')&&CVS.test(String(memo||'').trim())?'편의점':(sub||'');
const cleanMemo=s=>String(s||'').replace(/\((문자 잘림[^)]*|해외 원화결제)\)/g,'').trim();
/* 카드 결제일 규칙(카드사 공식, 일시불): 신한 10일 = 전전월 27일~전월 26일 사용분, 현대 12일 = 전월 1일~말일 사용분 */
/* 개인 값은 이 파일에 적지 않는다. 현황판 줄에서 Apps Script가 읽어 V.conf로 넘긴다 */
const CF=V.conf||{};
/* 생활비 대출: 다음 월급날 갚으면 쓸 돈엔 안 더함 */
const LOAN=CF.loan||{amt:0,got:false,none:true,repay:'',n:''};
/* 경조사: 월급날 주거래에 먼저 남겨 두는 돈(카드 아님). 그 월급 기간(이번 달 월급날~다음 월급 전날) 안 날짜만 뺌 */
const EVENT=CF.events||[];
/* 은행 문자에 찍히는 내 이름: 본인 입금을 가려내는 데 씀 */
const isMe=n=>n==='본인'||(!!CF.me&&n===CF.me);
const isoD=(y,m,d)=>new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10);
const addD=(s,n)=>{const t=new Date(s+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10);};
const mdOf=s=>Number(s.slice(5,7))+'/'+Number(s.slice(8));
const CARD={'신한카드':{day:10,re:/신한카드/,due:s=>{const a=s.split('-').map(Number);return a[2]<=26?isoD(a[0],a[1]+1,10):isoD(a[0],a[1]+2,10);}},
  '현대카드':{day:12,re:/현대카드/,due:s=>{const a=s.split('-').map(Number);return isoD(a[0],a[1]+1,12);}}};
/* 다음 월급날 고정비 통장으로 옮길 평소 금액. 0이면 이번 달 실제 이체액 */
const MINUS=CF.minus||'';
const FIX_USUAL=CF.fixUsual||0;
let PLAN=null;
(function(){const B0=V.book;if(!B0||B0.err||!B0.pay||!(V.cards||[]).length)return;
  const today=V.today,ty=+today.slice(0,4),tm=+today.slice(5,7),pd=V.payday||10,net=B0.pay-(B0.fixIn||0);
  const bills={},add=(c,d,a,f)=>{const k=c+'|'+d;(bills[k]=bills[k]||{card:c,due:d,amt:0,fut:0,paid:0,pre:0})[f]+=a;};
  V.cards.forEach(c=>add(c.name,addD(today,c.dday),c.amount,'amt'));
  /* 카드 문자 누적이 기록보다 크면 그 차이는 가장 늦은 청구에 */
  (B0.cards||[]).forEach(c=>{const my=Object.values(bills).filter(b=>b.card===c.name).sort((a,b)=>a.due<b.due?-1:1);if(!my.length)return;
    const g=(c.bal||0)-my.reduce((t,b)=>t+b.amt,0);if(g>0)my[my.length-1].amt+=g;});
  /* 남은 날 카드로 나갈 구독, 공과금은 사용일로 청구 달을 정함 */
  for(let d=V.d;d<=V.nDays;d++)(V.plans[d]||[]).forEach(p=>{const c=Object.keys(CARD).find(k=>CARD[k].re.test(p[2]||''));if(c)add(c,CARD[c].due(isoD(ty,tm,d)),p[1],'fut');});
  /* 지난 결제일 뒤에 따로 낸 카드값(즉시결제)은 이른 청구부터 뺌. 결제일 아침 10시 전 출금은 정기 자동출금 */
  Object.keys(CARD).forEach(c=>{let last=isoD(ty,tm,CARD[c].day);if(last>=today)last=isoD(ty,tm-1,CARD[c].day);
    let paid=(B0.flow||[]).filter(r=>(r[5]==='카드대금'||r[5]==='확인필요')&&r[2]==='출'&&CARD[c].re.test(r[4]||'')&&r[0].slice(0,10)>=last&&r[0].slice(0,10)<=today&&!(r[0].slice(0,10)===last&&r[0].slice(11)<'10:00')).reduce((t,r)=>t+r[3],0);
    Object.values(bills).filter(b=>b.card===c).sort((a,b)=>a.due<b.due?-1:1).forEach(b=>{const x=Math.min(paid,b.amt+b.fut);b.paid+=x;paid-=x;});});
  const L=Object.values(bills).map(b=>Object.assign(b,{left:b.amt+b.fut-b.paid})).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:a.card<b.card?-1:1);
  const debt=L.reduce((t,b)=>t+b.amt-b.paid,0);
  /* 월급날: 그날부터 5일 안에 나갈 청구는 통장에 남기고, 나머지는 다음 신한 청구에 미리 넣음 */
  const before=V.d<pd,pay1=isoD(ty,tm,pd),pay2=isoD(ty,tm+1,pd);let keep=0,prepay=0,near=[];
  const evs=EVENT.filter(e=>e.d>=pay1&&e.d<pay2),ev=evs.reduce((t,e)=>t+e.amt,0);
  evs.forEach(e=>{if(e.d.slice(0,7)!==today.slice(0,7))return;const d=+e.d.slice(8);(V.plans[d]=V.plans[d]||[]).push([e.n,e.amt,'주거래 (경조사)']);
    const dd=Math.round((Date.parse(e.d)-Date.parse(today))/864e5);if(dd>=0&&!(V.next||[]).some(n=>n.name===e.n))(V.next=V.next||[]).push({date:e.d,md:mdOf(e.d),dday:dd,name:e.n,amount:e.amt});});
  if(V.next)V.next.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  if(before){near=L.filter(b=>b.due>=pay1&&b.due<=addD(pay1,5));keep=near.reduce((t,b)=>t+b.left,0);prepay=Math.max(0,net-ev-keep);
    let r=prepay;L.filter(b=>b.card==='신한카드'&&b.due>addD(pay1,5)).forEach(b=>{const x=Math.min(r,b.left);b.pre=x;b.left-=x;r-=x;});}
  const at2=L.filter(b=>b.due>=pay2&&b.due<=addD(pay2,5)),due2=at2.reduce((t,b)=>t+b.left,0),later=L.filter(b=>b.due>addD(pay2,5));
  const net2=FIX_USUAL?B0.pay-FIX_USUAL:net,free=net2-due2+(LOAN.got&&LOAN.repay!==mdOf(pay2)?LOAN.amt:0),days=Math.max(1,Math.round((Date.parse(pay2)-Date.parse(today))/864e5));
  PLAN={bills:L,net,net2,ev,evs,before,pay1,pay2,near,keep,prepay,at2,due2,later,free,days,debt,wk:x=>Math.max(0,x)/days*7};
  V.cash=debt;V.subs=0;V.budget=free;V.per_day=free>0?Math.floor(free/days/100)*100:0;V.days_left=days;V.end=addD(pay2,-1);V.endMd=mdOf(V.end);
})();
const T=V.d, perDay=V.per_day||0, todayLeft=perDay-V.today_spent;

/* 머리 */
let h=`<div class="hd2 o1"><div>
  <button type="button" class="today sync" onclick="window.gSync&&gSync(this)">${svg(I.ref)}<span>${V.m}월 ${V.d}일 ${W[V.dow]}요일 · ${esc(V.at)} 기준</span><em>동기화</em></button>
  <h1><span>${V.m}월</span> 가계부</h1></div>
  <div class="badge${todayLeft<0?' ov':''}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><small>${todayLeft<0?'오늘 넘음':'오늘 남은 돈'}</small><b class="num">${man(Math.abs(todayLeft))}</b></div></div>`;

/* 지갑 */
const byCard={};V.cards.forEach(c=>{(byCard[c.name]=byCard[c.name]||{name:c.name,amount:0,dues:[],dday:null});const b=byCard[c.name];b.amount+=c.amount;b.dues.push(c.due);if(b.dday==null||c.dday<b.dday)b.dday=c.dday;});
const backs=PLAN?[...PLAN.near,...PLAN.at2,...PLAN.later].filter(b=>b.left>0).map((b,i)=>`<div class="back b${i%3}"><span><i class="mc"></i>${esc(b.card.replace('카드',''))} ${mdOf(b.due)} 청구${b.due>addD(PLAN.pay2,5)?'<em class="dd" style="font-style:normal">다음 달</em>':''}</span><b class="num">${man(b.left)}</b></div>`).join(''):Object.values(byCard).sort((a,b)=>b.amount-a.amount).map((b,i)=>`<div class="back b${i%2}"><span><i class="mc"></i>${esc(b.name)} · ${b.dues.join('·')}${b.dday!=null?`<em class="dd" style="font-style:normal">D-${b.dday}</em>`:''}</span><b class="num">${man(b.amount)}</b></div>`).join('')
  +(V.subs>0?`<div class="back b2"><span><i class="mc"></i>고정 구독 · ${esc(V.endMd)}까지</span><b class="num">${man(V.subs)}</b></div>`:'');
const chip=`<div class="chip"><svg viewBox="0 0 44 33" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7E6A8"/><stop offset=".5" stop-color="#D9B65C"/><stop offset="1" stop-color="#B8913A"/></linearGradient></defs><rect x=".5" y=".5" width="43" height="32" rx="6" fill="url(#cg)" stroke="#A98330" stroke-width=".8"/><path d="M15 .5v32M29 .5v32M.5 11h14.5M29 11h14.5M.5 22h14.5M29 22h14.5M15 16.5h14" fill="none" stroke="#A98330" stroke-width=".9" opacity=".8"/><rect x="15" y="9" width="14" height="15" rx="3" fill="none" stroke="#A98330" stroke-width=".9" opacity=".8"/></svg></div>`;
const nfc='<svg class="nfc" viewBox="0 0 18 22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7.5a6 6 0 0 1 0 7"/><path d="M7 4.5a11 11 0 0 1 0 13"/><path d="M11 1.5a16 16 0 0 1 0 19"/></svg>';
const bud=V.budget||0, bm=Math.round(bud/1e4);
h+=`<div class="wallet o2"><div class="wh"><b>갚을 돈 ${man(V.cash)}</b></div>${backs}
  <div class="card${bud<0?' ov':''}">${chip}${nfc}<div class="exp">유효기간<b class="num">${esc(V.endMd)}</b></div>
  <div class="k">${bud<0?(PLAN?`${mdOf(PLAN.pay2)} 마이너스로 메울 돈`:'이미 넘은 돈'):PLAN?`${mdOf(PLAN.pay2)} 월급날까지 쓸 돈`:'쓸 수 있는 돈'}</div>
  <div class="v num">${Math.abs(bm)}<small>만</small></div>
  <div class="ft"><b class="num">${bud<0?(MINUS?esc(MINUS)+'로 메움':'카드값을 못 막아'):`하루 ${won(perDay)}원 · ${V.days_left}일`}</b></div></div><!--CL-->${PLAN?`<div class="cl ov"><span>${mdOf(PLAN.pay2)} 월급날 낼 카드값</span><b class="num">${man(PLAN.due2)}</b></div>`+(PLAN.before?`<div class="cl lo"><span>${mdOf(PLAN.pay1)} 월급 ${man(PLAN.net)}: ${PLAN.near.map(b=>b.card.replace('카드','')+' '+mdOf(b.due)).join(', ')||'바로 나갈 카드값'} ${man(PLAN.keep)} 남기고 신한에 ${man(PLAN.prepay)} 미리</span></div>`:'')+(PLAN.ev?`<div class="cl lo"><span>경조사 ${man(PLAN.ev)} 먼저 떼 둠: ${PLAN.evs.map(e=>mdOf(e.d)+' '+esc(e.n)+' '+man(e.amt)).join(', ')}</span></div>`:'')+(LOAN.got?`<div class="cl lo"><span>${esc(LOAN.n||'생활비 대출')} ${man(LOAN.amt)}까지: ${esc(LOAN.repay)} 월급날 갚으니까 쓸 돈은 그대로, 현금만 생겨</span></div>`:LOAN.none?'':`<div class="cl ln2"><span>생활비 대출 ${man(LOAN.amt)} <em>대기</em><small>아직 없는 돈. 갚는 날 ${esc(LOAN.repay)}</small></span><b class="num">받으면 ${man(PLAN.free+LOAN.amt)}<small>주 ${man(PLAN.wk(PLAN.free+LOAN.amt))}</small></b></div>`):''}</div>`;

/* 한마디 */
if(V.talk||V.checks.length){
  h+=`<div class="sec o3">${V.talk?`<div class="bub"><div class="av">${svg(I.chat)}</div><p>${esc(V.talk)}</p></div>`:''}`;
  V.checks.forEach((c,i)=>{h+=`<button class="chk" type="button" data-ck="${esc(c)}"><span class="box">${svg(I.check,'width:14px;height:14px')}</span><span class="tx">${esc(c)}</span></button>`;});
  h+=`</div>`;
}

/* 하루하루 */
const MAX=Math.max(perDay*4,60000);
let bars='',axis='';
for(let d=1;d<=V.nDays;d++){const v=V.daily[d-1]||0;let c='b',ht;
  if(d>T){c+=' fut';ht=perDay/MAX*100;}else{ht=Math.max(v/MAX*100,v?4:2);if(d===T)c+=' td';else if(v>perDay)c+=' ov';}
  if(V.end&&Number(V.end.slice(8))===d&&V.end.slice(5,7)==String(V.m).padStart(2,'0'))c+=' end';
  bars+=`<div class="${c}" style="height:${Math.min(ht,100)}%">${v>MAX?'<i class="cap"></i>':''}</div>`;
  axis+=`<i class="${d===T?'t':''}">${d===T?'오늘':[1,10,20,V.nDays].includes(d)&&Math.abs(d-T)>2?d:''}</i>`;}
bars+=`<div class="ln" style="bottom:${perDay/MAX*100}%"><span class="num">${won(perDay)}</span></div>`;
let R=`<div class="sec o4"><div class="h3">${svg(I.chart)}하루하루</div>
  <div class="chart"><div class="bars">${bars}</div><div class="axis">${axis}</div></div></div>`;

/* 아껴야 할 것 */
const pace=V.d/V.nDays*100;
R+=`<div class="sec o5"><div class="h3">${svg(I.won)}아껴야 할 것</div><div class="cats">`+V.cats.map(c=>{const g=gOf(c.group),z=c.limit<=1,ov=!z&&c.over>0,p=z?0:Math.min(c.spent/c.limit*100,100);
  if(z)return `<div class="cat zero"><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${esc(c.group)}${c.group==='유흥'?'<small> 게임, AI채팅</small>':''}</b><small class="num">${c.spent?`이번 달 ${man(c.spent)} 썼어. `:''}이제 0원</small></div><div class="r">끊음</div></div>`;
  return `<div class="cat${ov?' over':''}"><div class="ic" style="${ov?'background:rgba(255,255,255,.22)':`background:${g.bg};color:${g.c}`}">${svg(g.ic)}</div>
  <div class="t"><b>${esc(c.group)}</b><div class="tr"><i style="width:${p}%;background:${ov?'#fff':g.c}"></i><b class="pace" style="left:${pace}%"></b></div><small class="num">${man(c.spent)} / ${man(c.limit)}</small></div>
  <div class="r num">${ov?man(c.over)+' 넘음':won(c.per_day)+'원'}${ov?'':'<small>하루</small>'}</div></div>`;}).join('')
  +`</div></div>`;

/* 다음 나갈 돈 */
if(V.next.length){
  h+=`<div class="sec o6"><div class="h3">${svg(I.tick)}다음 나갈 돈</div><div class="tix">`+V.next.map(n=>{const dw=W[new Date(n.date+'T00:00:00Z').getUTCDay()];
    return `<div><div class="top2"><div class="d">${esc(n.md)} ${dw}</div><span class="dd">${n.dday===0?'오늘':n.dday===1?'내일':'D-'+n.dday}</span></div><div class="n">${esc(n.name)}</div><div class="a num">${won(n.amount)}</div></div>`;}).join('')+`</div></div>`;
}

/* 달력 */
const fmt=v=>v>=10000?(Math.round(v/1000)/10)+'만':won(v);
const lv=v=>!v?'':v<30000?'l1':v<100000?'l2':v<200000?'l3':'l4';
let ch=W.map((w,i)=>`<div class="w${i==0?' su':i==6?' sa':''}">${w}</div>`).join('');
for(let i=0;i<V.lead;i++)ch+='<div class="c x"></div>';
const endD=V.end&&V.end.slice(0,7)===V.today.slice(0,7)?Number(V.end.slice(8)):0;
for(let d=1;d<=V.nDays;d++){const v=V.daily[d-1]||0;const c=['c',lv(v)];let lab=v?fmt(v):'';
  const pl=V.plans[d]||[];
  if(!v&&d<T)c.push('past0');
  if(d===T)c.push('today');
  if(!v&&pl.length){c.push('sub');lab=fmt(pl.reduce((s,p)=>s+p[1],0));}
  if(d===V.payday){c.push('pay');if(!v&&!pl.length)lab='월급';}
  if(d===endD)c.push('end');
  ch+=`<button type="button" class="${c.join(' ')}" data-d="${d}" aria-label="${V.m}월 ${d}일 상세"><b>${d}</b><span class="num">${lab}</span></button>`;}
R+=`<div class="sec o7"><div class="h3">${svg(I.cal)}${V.m}월<em class="num">${man(V.month_spent)} / ${man(V.month_limit)}</em></div>
  <div class="calw"><div class="cal" id="cal">${ch}</div></div></div>`;
var flowInit=null;let bh='',bR='';
/* 원장 페이지: 재무제표 양식을 쉬운 말로 */
const B=V.book;
if(B&&!B.err&&(B.accts||[]).length){
  const md=s=>String(s||'').slice(5,10).replace('-','/');
  const EX=(B.ex&&!B.ex.err)?B.ex:{bs:[],pl:{inc:{},fix:{},int:0,vari:{},usd:0},cf:{}};
  const main=B.accts.find(a=>a.name==='신한 주거래')||B.accts[0];
  const tot=a=>a.reduce((s,r)=>s+(r[1]||0),0);
  const chev=`<i class="cv">${svg('<path d="m6 9 6 6 6-6"/>')}</i>`;
  const row=(lab,amt,o)=>{o=o||{};return `<div class="sr${o.cls?' '+o.cls:''}${o.q?' xp':''}"${o.q?` data-q="${esc(o.q)}"`:''}><span class="l">${lab}${o.q?chev:''}</span>${o.note?`<small>${esc(o.note)}</small>`:''}<b class="num"${o.c?` style="color:${o.c}"`:''}>${amt}</b></div>`;};
  const NEG='#B3362D',POS='#1F6B4A';

  /* 거래 준비: 이체는 출발 → 도착 한 줄, 가게 이름은 알아보게 */
  const AC=n=>String(n||'').replace(/\(주\)|㈜|주식회사\s*/g,'').trim();
  const nice=r=>{const n=String(r[4]||'');if(/^NICEPAY_결제대$/.test(n))return r[3]>=2000&&r[3]<=3600?'매머드커피':'NICEPAY 결제';if(/매머드커피/.test(n))return '매머드커피';if(n==='주식회사 카')return '카카오';if(/^RAILWAY$/i.test(n))return 'Railway';return AC(n).replace(/_/g,' ')||'(이름 없음)';};
  const tsec=s=>new Date(String(s).replace(' ','T')+':00').getTime();
  const FL=[],used=new Set(),RAW=B.flow||[];
  RAW.forEach((r,i)=>{if(used.has(i)||!r[1]||r[5]==='알림')return;let from='',to='';
    if(r[5]==='이동'){const j=RAW.findIndex((q,k)=>k!==i&&!used.has(k)&&q[5]==='이동'&&q[3]===r[3]&&q[2]!==r[2]&&q[1]!==r[1]&&Math.abs(tsec(q[0])-tsec(r[0]))<=180000);
      if(j>=0){used.add(j);const o=r[2]==='출'?r:RAW[j],n=r[2]==='출'?RAW[j]:r;FL.push({r:o,from:o[1],to:n[1]});return;}
      const other=/머니박스/.test(r[4])?'머니박스':isMe(String(r[4]||''))?'다른 은행 내 통장':r[4];
      if(r[2]==='입'){from=other;to=r[1];}else{from=r[1];to=other;}}
    else if(r[5]==='카드대금'){from=r[1];to=AC(r[4]);}
    FL.push({r,from,to});});
  const ym=V.today.slice(0,7),MON=FL.filter(x=>x.r[0].slice(0,7)===ym);
  const isFix=r=>/보험료|관리비|후원|수수료|주거비/.test(r[6])||/고정비/.test(r[7]);
  const QF=q=>{const i=q.indexOf(':'),k=i<0?q:q.slice(0,i),v=i<0?'':q.slice(i+1);
    if(k==='inc')return x=>['수입','정산','환불'].includes(x.r[5])&&!(x.r[5]==='정산'&&x.r[6]);
    if(k==='fix')return x=>x.r[5]==='지출'&&isFix(x.r);
    if(k==='int')return x=>x.r[5]==='이자';
    if(k==='cat')return x=>x.r[5]==='지출'&&!isFix(x.r)&&(String(x.r[6]||'').split('›')[0]||'미분류')===v;
    if(k==='acct')return x=>x.r[1]===v||(!!v&&(x.from===v||x.to===v));
    if(k==='cp')return x=>!x.from&&nice(x.r)===v;return ()=>false;};
  const detail=(xs,q)=>{if(!xs.length)return '<div class="dt"><p class="dn">이번 달엔 없음</p></div>';
    const acct=q.startsWith('acct:')?q.slice(5):'';
    return `<div class="dt">${xs.map(x=>{const r=x.r,inn=r[2]==='입',mv=!!x.from;
      const name=mv?`${esc(x.from)} → ${esc(x.to)}`:esc(nice(r));
      const where=mv||r[1]===acct?'':r[1];
      return `<div class="dr"><span class="d num">${esc(md(r[0]))} ${esc(r[0].slice(11,16))}</span><span class="n">${name}${where?`<small>${esc(where)}</small>`:''}</span><b class="num${inn&&!mv?' pl':''}${mv?' gy':''}">${r[3]?(mv?'':inn?'+':'−')+won(r[3]):(()=>{const m=String(r[7]||'').match(/([\d.,]+)\s*달러/);return m?'−$'+m[1]:'금액 모름';})()}</b></div>`;}).join('')}</div>`;};

  /* 1. 지금 내 돈 상태 (재무상태표) */
  const have=B.accts.map(a=>[a.name.replace(/^신한 /,'')+' 통장',a.bal,'acct:'+a.name]).concat(EX.bs.filter(r=>r[0]==='자산').map(r=>[r[1],r[2],'']));
  const owe=[['카드값 (아직 안 낸 것)',V.cash||0]].concat(EX.bs.filter(r=>r[0]==='부채').map(r=>[r[1],r[2]]));
  const home=EX.bs.filter(r=>r[0]==='전세').map(r=>[r[1].replace(/\s*\(.*\)$/,''),r[2]]);
  const hv=tot(have),ow=tot(owe),hm=tot(home),net=hv-ow;
  const mm=v=>v==null?'모름':man(v);
  const big=v=>`${v<0?'-':''}${man(Math.abs(v)).replace(/(억|만)/g,'<small>$1</small>')}`;
  const trow=(lab,amt)=>`<div class="tr2"><span>${lab}</span><b class="num">${amt}</b></div>`;
  bh+=`<div class="sec o1"><div class="h3">${svg('<path d="M3 21h18M5 21V10l7-6 7 6v11"/>')}지금 내 돈 상태<em>${V.m}/${V.d} 기준</em></div>
  <div class="hero${net<0?' ov':''}"><div class="k">가진 것에서 갚을 것 빼면</div><div class="v num">${big(net)}</div>
    <div class="hb"><i style="flex:${Math.max(hv,1)}"></i><i style="flex:${Math.max(ow,1)}"></i></div>
    <div class="hl num"><span><i></i>가진 것 ${man(hv)}</span><span><i></i>갚을 것 ${man(ow)}</span></div></div>
  <div class="bs2">
    <div class="tile g"><div class="tk">가진 것</div><div class="tv num">${big(hv)}</div>${have.map(r=>trow(esc(r[0]),mm(r[1]))).join('')}</div>
    <div class="tile r"><div class="tk">갚을 것</div><div class="tv num">${big(ow)}</div>${owe.map(r=>trow(esc(r[0]).replace(' (아직 안 낸 것)',''),mm(r[1]))).join('')}</div>
  </div>
  ${home.length?`<div class="tile s"><div class="tk">전세 빚<small>보증금으로 갚는 돈이라 위 계산에서 뺐어</small></div><div class="tv num">${big(hm)}</div>${home.map(r=>trow(esc(r[0]),mm(r[1]))).join('')}</div>`:''}</div>`;

  /* 월급날 전망: 다음다음 월급 전까지 낼 카드값만 */
  const pd=V.payday||10,before=V.d<pd,ddPay=before?pd-V.d:(V.nDays-V.d+pd),lim=ddPay+(before?V.nDays:30);
  const cardDue=(V.cards||[]).filter(c=>c.dday<lim).reduce((s,c)=>s+c.amount,0);
  const left=main.bal+(B.pay||0)-(B.fixIn||0)-cardDue;
  const cardNow=(B.cards||[]).reduce((t,c)=>t+(c.bal||0),0),put=Math.max((B.pay||0)-(B.fixIn||0),0),debtLeft=cardNow-put;
  if(PLAN){const Q=PLAN,cn=b=>esc(b.card.replace('카드',''))+' '+mdOf(b.due)+' 청구';
    bh+=`<div class="sec o2"><div class="tile b pay"><div class="tk">${mdOf(Q.pay2)} 월급날 낼 카드값<small>신한은 27일~26일 쓴 것을 다음 달 10일, 현대는 한 달 쓴 것을 다음 달 12일</small></div>
    <div class="tv num" style="color:${NEG}">${big(Q.due2)}</div>
    ${Q.before?trow(mdOf(Q.pay1)+' 월급','+'+man(B.pay||0))+trow('고정비 통장으로','−'+man(B.fixIn||0))+Q.near.map(b=>trow(cn(b)+' 자동출금용 남김','−'+man(b.left))).join('')+trow('신한 미리 갚기','−'+man(Q.prepay)):''}
    ${Q.at2.map(b=>trow(cn(b)+(b.pre?` (미리 ${man(b.pre)} 뺌)`:''),man(b.left))).join('')}
    ${trow(mdOf(Q.pay2)+' 월급에서 내고 남는 돈',man(Q.net-Q.due2))}
    ${Q.later.map(b=>trow(cn(b)+' 지금까지',man(b.left))).join('')}</div></div>`;
  }else{
  bh+=`<div class="sec o2"><div class="tile b pay"><div class="tk">${before?`${V.m}월 ${pd}일`:`다음 월급날(${pd}일)`} 월급으로 카드값 미리 갚으면</div>
    <div class="tv num" style="color:${debtLeft>0?NEG:POS}">${debtLeft>0?big(debtLeft)+'<small> 카드빚 남음</small>':big(-debtLeft)+'<small> 다 갚고 남음</small>'}</div>
    ${(B.cards||[]).map(c=>trow(esc(c.name)+' 쓴 돈',man(c.bal))).join('')}${trow('월급','+'+man(B.pay||0))}${trow('고정비 통장으로','−'+man(B.fixIn||0))}${trow('카드값 미리 갚는 데 넣는 돈',man(put))}</div></div>`;
  }
  V.cardLeft={left:debtLeft,md:`${before?V.m:V.m%12+1}/${pd}`};

  /* 2. 이번 달 성적표 (손익계산서) */
  /* 친구가 나눠 낸 돈(원장 종류 '정산' + 분류 있음)은 수입 말고 그 분류 지출에서 뺌 */
  if(EX.pl&&!EX.pl._st){EX.pl._st=1;const pv=EX.pl.vari||{},pi=EX.pl.inc||{};
    (B.flow||[]).filter(r=>r[5]==='정산'&&r[2]==='입'&&r[6]&&String(r[0]).slice(0,7)===V.today.slice(0,7)).forEach(r=>{const g=String(r[6]).split('›')[0];
      if(!(g in pv))return;pv[g]=Math.max(0,pv[g]-r[3]);const ik=Object.keys(pi).find(k=>/정산|돌려/.test(k))||Object.keys(pi)[0];if(ik)pi[ik]=Math.max(0,pi[ik]-r[3]);});}
  const P=EX.pl,NM={'생활비용':'생활','문화생활비':'게임','건강':'병원','미분류':'분류 안 됨','사회생활비':'모임'};
  const ent=o=>Object.keys(o||{}).filter(k=>o[k]>0).map(k=>[NM[k]||k,o[k],k]).sort((a,b)=>b[1]-a[1]);
  const IT=Object.keys(V.items||{}).flatMap(d=>(V.items[d]||[]).map(r=>[+d,r]));
  const GV={};IT.forEach(([d,r])=>{GV[r[1]]=(GV[r[1]]||0)+(r[4]||0);});
  const varG=Object.keys(GV).filter(k=>GV[k]>0).map(k=>[k,GV[k],k]).sort((a,b)=>b[1]-a[1]);
  const intPlan=Object.keys(V.plans||{}).flatMap(d=>(V.plans[d]||[]).filter(p=>/대출이자|이자/.test(p[0])).map(p=>[+d,p[1]])).filter(x=>x[0]>=V.d);
  const inc=ent(P.inc),fix=ent(P.fix),vari=varG.length?varG:ent(P.vari),iS=tot(inc),fS=tot(fix),vS=tot(vari),it=P.int||0,mid=iS-fS-it,res=mid-vS,itP=intPlan.reduce((t,x)=>t+x[1],0);
  const dot=c=>`<i class="dot" style="background:${c}"></i>`;
  const CG={'게임':'유흥','식비':'식비','구독':'구독','분류 안 됨':'미분류','쇼핑':'쇼핑','병원':'필수','생활':'필수','모임':'필수'};
  const vmax=Math.max(...vari.map(r=>r[1]),1);
  const prow=(lab,amt,c,o)=>{o=o||{};return `<div class="pr${o.q?' xp':''}${o.cls?' '+o.cls:''}"${o.q?` data-q="${esc(o.q)}"`:''}>${dot(c)}<span class="l">${lab}${o.q?chev:''}</span><b class="num"${o.mute?' style="color:var(--mute);font-weight:400"':''}>${amt}</b>${o.bar!=null?`<span class="pb"><i style="width:${Math.max(o.bar,2)}%;background:${c}"></i></span>`:''}</div>`;};
  bR+=`<div class="sec o3"><div class="h3">${svg(I.chart)}이번 달 성적표<em>${V.m}/1 ~ ${V.m}/${V.d}</em></div><div class="st pl2">
    ${prow('들어온 돈','+'+man(iS),'#2E8A62',{q:'inc',cls:'b'})}${inc.map(r=>`<div class="ps"><span>${esc(r[0])}</span><b class="num">${man(r[1])}</b></div>`).join('')}${!inc.length&&before?`<div class="ps"><span>월급</span><b>${pd}일 예정</b></div>`:''}
    ${prow('꼭 나가는 돈','−'+man(fS),'#9AA0A8',{q:'fix',cls:'b'})}
    ${prow('대출 이자',it?'−'+man(it):itP?`−${man(itP)} 예정 (${intPlan.map(x=>x[0]+'일').join(', ')})`:'없음','#C9661C',{q:it?'int':'',cls:'b',mute:!it})}
    <div class="psub"><span>여기까지 남은 돈</span><b class="num" style="color:${mid<0?NEG:POS}">${big(mid)}</b></div>
    ${prow('내가 쓴 돈','−'+man(vS),'#E0473C',{cls:'b'})}
    ${vari.map(r=>{const g=G[varG.length?r[0]:CG[r[0]]]||G['필수'];return prow(esc(r[0]),man(r[1]),g.c,{q:(varG.length?'g:':'cat:')+r[2],cls:'c',bar:r[1]/vmax*100});}).join('')}
    <div class="pres${res<0?' ov':''}"><span>이번 달 남은 돈</span><b class="num">${big(res)}</b></div>
    <p class="sn">쓴 돈은 가계부 탭과 같은 기록, 카드는 긁은 날 기준${P.usd?`, 달러 결제 ${P.usd}건은 원화 확정 전이라 아직 안 넣음`:''}</p></div></div>`;

  /* 3. 어디에 얼마 썼나 (합계잔액) */
  const AT={};const addA=(a,k,v)=>{(AT[a]=AT[a]||{i:0,o:0})[k]+=v;};
  MON.forEach(x=>{const v=x.r[3]||0;if(x.from&&x.to&&x.r[1]===x.from&&(B.accts||[]).some(a=>a.name===x.to)){addA(x.from,'o',v);addA(x.to,'i',v);}else addA(x.r[1],x.r[2]==='입'?'i':'o',v);});
  const balOf={};(B.accts||[]).forEach(a=>balOf[a.name]=a.bal);
  const aKeys=Object.keys(AT).sort((a,b)=>{const r=n=>/카드$/.test(n)?1:/체크$/.test(n)?2:0;return r(a)-r(b)||AT[b].o-AT[a].o;});
  const sI=aKeys.reduce((s,a)=>s+AT[a].i,0),sO=aKeys.reduce((s,a)=>s+AT[a].o,0);
  const t4=(a,b,c,d,o)=>`<div class="tr${o&&o.cls?' '+o.cls:''}${o&&o.q?' xp':''}"${o&&o.q?` data-q="${esc(o.q)}"`:''}><span class="l">${a}${o&&o.q?chev:''}</span><span class="num pl">${b}</span><span class="num mi">${c}</span><span class="num">${d}</span></div>`;
  bR+=`<div class="sec o4"><div class="h3">${svg('<path d="M3 10h18L12 4z"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>')}어디에 얼마 썼나<em>${V.m}월</em></div><div class="st tb4">
    ${t4('통장과 카드','들어옴','나감','잔액',{cls:'th'})}
    ${(()=>{const isC=a=>/카드$/.test(a),isK=a=>/체크$/.test(a),CHK={'신한체크':'신한 주거래','현대체크':'신한 주거래'};
      const banks=[...new Set(aKeys.filter(a=>!isC(a)&&!isK(a)).concat(aKeys.filter(isK).map(k=>CHK[k]||'신한 주거래')))];
      const owe=c=>PLAN?PLAN.bills.filter(b=>b.card===c).reduce((t,b)=>t+b.amt-b.paid,0):((B.cards||[]).find(x=>x.name===c)||{}).bal||0;
      const z=a=>AT[a]||{i:0,o:0};
      let o=banks.map(a=>t4(`<i class="chip2 bk"></i>`+esc(a),z(a).i?man(z(a).i):'',z(a).o?man(z(a).o):'',a in balOf?man(balOf[a]):'',{q:'acct:'+a})
        +aKeys.filter(k=>isK(k)&&(CHK[k]||'신한 주거래')===a).map(k=>t4(`<span class="kid">└</span><i class="chip2 cd"></i>`+esc(k)+'<small class="kd">이 통장에서 빠짐</small>','',z(k).o?man(z(k).o):'','',{q:'acct:'+k,cls:'sub'})).join('')).join('');
      const cards=aKeys.filter(isC);
      if(cards.length)o+=t4('카드빚','','이번 달 긁음','갚을 돈',{cls:'th cdh'})+cards.map(c=>t4(`<i class="chip2 cd"></i>`+esc(c),'',z(c).o?man(z(c).o):'',man(owe(c)),{q:'acct:'+c,cls:'cdr'})).join('');
      return o;})()}
    ${t4('합계',man(sI),man(sO),'',{cls:'tf'})}
    <p class="sn">체크카드는 연결된 통장 밑에, 신용카드는 카드빚으로 따로 봐</p></div></div>`;

  /* 4. 누구한테 얼마 (거래처별) */
  const CP={};MON.forEach(x=>{if(x.from||x.r[5]!=='지출'||!x.r[3])return;const k=nice(x.r);(CP[k]=CP[k]||{s:0,n:0}).s+=x.r[3];CP[k].n++;});
  MON.forEach(x=>{if(x.from||x.r[5]!=='정산'||x.r[2]!=='입')return;const m=String(x.r[7]||'');const k=Object.keys(CP).find(k=>k.length>1&&m.includes(k));if(k){CP[k].s=Math.max(0,CP[k].s-x.r[3]);CP[k].half=1;}});
  const cps=Object.keys(CP).sort((a,b)=>CP[b].s-CP[a].s);
  const t3=(a,b,c,o)=>`<div class="tr${o&&o.cls?' '+o.cls:''}${o&&o.q?' xp':''}"${o&&o.q?` data-q="${esc(o.q)}"`:''}${o&&o.w!=null?` style="--w:${Math.max(o.w,3)}%"`:''}><span class="l">${a}${o&&o.q?chev:''}</span><span class="num">${b}</span><span class="num">${c}</span></div>`;
  bR+=`<div class="sec o5"><div class="h3">${svg('<path d="M3 9h18l-1.5 11h-15z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>')}누구한테 얼마<em>${V.m}월, 많이 쓴 순서</em></div><div class="st tb3" id="cpl">
    ${t3('가게나 사람','횟수','쓴 돈',{cls:'th'})}
    ${cps.map((k,i)=>t3(esc(k)+(CP[k].half?'<small class="kd"> 친구 몫 뺌</small>':''),CP[k].n+'번',won(CP[k].s),{q:'cp:'+k,cls:(i>=10?'more ':'')+(i<3?'top':''),w:CP[k].s/CP[cps[0]].s*100})).join('')}
    ${cps.length>10?`<button type="button" class="smore" id="cpm">${cps.length-10}곳 더 보기</button>`:''}</div></div>`;

  /* 기록 전체 (접어 둠) */
  bR+=`<div class="sec o6"><button type="button" class="smore solo" id="rawb">최근 40일 기록 ${FL.length}건 전부 보기</button><div id="rawv" class="st" hidden></div></div>`;
  var flowInit=function(){
    const vb=document.querySelector('.vbook');if(!vb)return;
    vb.addEventListener('click',e=>{
      const m=e.target.closest('#cpm');if(m){document.querySelectorAll('#cpl .more').forEach(l=>l.classList.remove('more'));m.remove();return;}
      const rb=e.target.closest('#rawb');if(rb){const v=document.getElementById('rawv');v.hidden=!v.hidden;if(!v.hidden&&!v.innerHTML)v.innerHTML=detail(FL,'');rb.textContent=v.hidden?`최근 40일 기록 ${FL.length}건 전부 보기`:'기록 접기';return;}
      const x=e.target.closest('.xp');if(!x)return;
      const nx=x.nextElementSibling;
      if(nx&&nx.classList.contains('dt')){nx.remove();x.classList.remove('op');return;}
      const q=x.dataset.q;x.insertAdjacentHTML('afterend',q.startsWith('g:')?`<div class="dt">${IT.filter(e=>e[1][1]===q.slice(2)).sort((a,b)=>b[0]-a[0]||String(b[1][5]||'').localeCompare(String(a[1][5]||''))).map(([d,r])=>`<div class="dr"><span class="d num">${V.m}/${d}${r[5]?' '+esc(r[5]):''}</span><span class="n">${esc(cleanMemo(r[0]))}<small>${esc(r[2]||'')} ${esc(r[3]||'')}</small></span><b class="num">−${won(r[4])}</b></div>`).join('')}</div>`:detail(MON.filter(QF(q)),q));x.classList.add('op');});
    let ly=scrollY;addEventListener('scroll',()=>{const n=document.getElementById('vnav');if(!n)return;const y=scrollY;if(Math.abs(y-ly)<8)return;n.classList.toggle('hid',y>ly&&y>80);ly=y;},{passive:true});};
}
if(V.cardLeft&&!PLAN){const L=V.cardLeft.left;h=h.replace('<!--CL-->',`<div class="cl${L>0?' ov':''}"><span>${esc(V.cardLeft.md)} 월급날 갚고 ${L>0?'남는 카드빚':'남는 돈'}</span><b class="num">${man(Math.abs(L))}</b></div>`);}
let VW='main';try{VW=localStorage.getItem('gagyebu_view')||'main';}catch(e){}
if(!bh)VW='main';
document.getElementById('app').innerHTML=`<div class="view vmain${VW==='main'?'':' off'}"><div class="colL">${h}</div><div class="colR">${R}</div></div>`
  +(bh?`<div class="view vbook${VW==='book'?'':' off'}"><div class="colL">${bh}</div><div class="colR">${bR}</div></div>`:'');
let nav=document.getElementById('vnav');if(nav)nav.remove();
if(bh){nav=document.createElement('nav');nav.id='vnav';nav.className='vnav';
  nav.innerHTML=`<button type="button" data-v="main"${VW==='main'?' class="on"':''}>가계부</button><button type="button" data-v="book"${VW==='book'?' class="on"':''}>원장</button>`;
  document.body.appendChild(nav);
  nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
    nav.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    document.querySelector('.vmain').classList.toggle('off',v!=='main');document.querySelector('.vbook').classList.toggle('off',v!=='book');
    try{localStorage.setItem('gagyebu_view',v);}catch(e){}
    window.scrollTo(0,0);fitL();});}
function fitL(){document.querySelectorAll('.colL').forEach(c=>{c.style.top=innerWidth<960?'':Math.min(12,innerHeight-c.offsetHeight-12)+'px';});}
fitL();window.onresize=fitL;
if(flowInit)flowInit();

/* 체크 (이 폰에만 기억) */
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v?localStorage.setItem(k,'1'):localStorage.removeItem(k)}catch(e){}}};
document.querySelectorAll('.chk').forEach(b=>{const k='gb_ck_'+b.dataset.ck;if(store.get(k))b.classList.add('on');
  b.addEventListener('click',()=>{b.classList.toggle('on');store.set(k,b.classList.contains('on'));});});

/* 날짜 상세 */
const body=document.body,cal=document.getElementById('cal');
function close(){body.classList.remove('open');cal.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}
function open(btn,d){
  cal.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));btn.classList.add('sel');
  const dw=W[(V.lead+d-1)%7];
  const tx=(V.items[d]||[]).map((r,i)=>[r,i]).sort((a,b)=>{const x=a[0][5]||'',y=b[0][5]||'';return x&&y?(x<y?-1:x>y?1:a[1]-b[1]):x?-1:y?1:a[1]-b[1];}).map(e=>e[0]),pl=(V.plans[d]||[]),tot=tx.reduce((a,r)=>a+r[4],0);
  document.getElementById('sdt').textContent=`${V.m}월 ${d}일 ${dw}요일${d===T?' · 오늘':''}`;
  const totEl=document.getElementById('stot'),vs=document.getElementById('svs'),mix=document.getElementById('smix');
  if(tx.length){totEl.innerHTML=`${won(tot)}<small>원</small>`;
    const df=tot-perDay;
    vs.innerHTML=d<=T&&perDay>0?(df>0?`<span class="vs ov num">하루 ${won(perDay)}원보다 ${won(df)}원 더 씀</span>`:`<span class="vs ok num">하루 ${won(perDay)}원 안에서 ${won(-df)}원 남음</span>`):'';
    const by={};tx.forEach(r=>by[r[1]]=(by[r[1]]||0)+r[4]);const ks=Object.keys(by).sort((a,b)=>by[b]-by[a]);
    mix.innerHTML=`<div class="mix">${ks.map(k=>`<i style="flex:${by[k]};background:${gOf(k).c}"></i>`).join('')}</div><div class="mixk">${ks.map(k=>`<span class="num"><i style="background:${gOf(k).c}"></i>${esc(k)} ${won(by[k])}</span>`).join('')}</div>`;
  }else{totEl.innerHTML=pl.length?'<span style="font-size:22px">예정</span>':`0<small>원</small>`;vs.innerHTML='';mix.innerHTML='';}
  const row=r=>{const g=gOf(r[1]),sub=subLabel(r[1],r[2],r[0]);return `<li><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${esc(cleanMemo(r[0])||'(이름 없음)')}</b><small>${r[5]?`<em class="tm num">${esc(r[5])}</em> · `:''}${esc(r[1])}${sub&&sub!==r[1]?' · '+esc(sub):''}${r[3]?' · '+esc(r[3]):''}</small></div><div class="a num">${won(r[4])}</div></li>`;};
  const prow=p=>{const k=p[3]||'구독',g=G[k]||G['구독'];return `<li class="plan"><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${esc(p[0])}<span class="tagp">예정</span></b><small>${esc(k)}${p[2]?' · '+esc(p[2]):''}</small></div><div class="a num">${won(p[1])}</div></li>`;};
  let s='';
  if(tx.length)s+=`<ul>${tx.map(row).join('')}</ul>`;
  if(pl.length)s+=`<ul>${pl.slice().sort((a,b)=>((a[3]==='고정비')?0:1)-((b[3]==='고정비')?0:1)).map(prow).join('')}</ul>`;
  /* 그날 돈 이동(월급·이체·카드값·이자): 원장에서. 이체는 출발 → 도착 한 줄 */
  const ds=`${V.today.slice(0,8)}${String(d).padStart(2,'0')}`,MV=['수입','이동','카드대금','정산','이자','대출','대출상환','환불'];
  const fr=((V.book&&V.book.flow)||[]).filter(r=>r[0]&&r[0].slice(0,10)===ds&&r[1]&&MV.includes(r[5])).sort((a,b)=>a[0]<b[0]?-1:1);
  const mv=[],usd=new Set(),tm=x=>Date.parse(x.replace(' ','T')+':00'),sh=n=>String(n||'').replace(/^신한 /,'');
  fr.forEach((r,i)=>{if(usd.has(i))return;
    if(r[5]==='이동'){const j=fr.findIndex((q,k)=>k!==i&&!usd.has(k)&&q[5]==='이동'&&q[3]===r[3]&&q[2]!==r[2]&&q[1]!==r[1]&&Math.abs(tm(q[0])-tm(r[0]))<=180000);
      if(j>=0){usd.add(j);const o=r[2]==='출'?r:fr[j],n=r[2]==='출'?fr[j]:r;mv.push([o[0],sh(o[1])+' → '+sh(n[1]),'이체',o[3],'']);return;}}
    const inn=r[2]==='입',other=(isMe(String(r[4]||''))?'내 다른 통장':String(r[4]||'')).replace(/^머니박스.*/,'머니박스');
    mv.push([r[0],r[5]==='카드대금'?sh(r[1])+' → '+other:inn?(r[5]==='수입'?(/월급/.test(r[6]||'')?'월급 ('+r[4]+')':other):other+' → '+sh(r[1])):sh(r[1])+' → '+other,r[5]==='수입'?'입금':r[5],r[3],inn&&r[5]!=='이동'?'+':'',r[7]||'']);});
  if(mv.length)s+=`<div class="mvh">돈 이동</div><ul class="mvl">${mv.map(m=>`<li><div class="t"><b>${esc(m[1])}</b><small><em class="tm num">${esc(m[0].slice(11,16))}</em> · ${esc(m[2])}${m[5]?' · '+esc(m[5]):''}</small></div><div class="a num${m[4]?' pl':''}">${m[4]}${won(m[3])}</div></li>`).join('')}</ul>`;
  if(!tx.length&&!pl.length&&!mv.length)s=`<div class="empty">${d<=T?'이날은 쓴 돈이 없어':'아직 나갈 돈 없음'}</div>`;
  if(d===V.payday)s+=`<div class="note">월급날</div>`;
  if(d===endD)s+=`<div class="note">${esc(V.endMd)}까지가 지금 쓸 수 있는 기간이야</div>`;
  document.getElementById('sbody').innerHTML=s;
  body.classList.add('open');
}
cal.addEventListener('click',e=>{const b=e.target.closest('button.c');if(b)open(b,+b.dataset.d);});
document.getElementById('dim').addEventListener('click',close);
document.getElementById('sx').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
}

/* 열쇠 주소: 저장소에 넣지 않는다. 주소 # 뒤나 이 기기 저장소에서만 읽는다 */
(function(){
var KEY='gagyebu_url';
function ok(u){return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=[\w-]+$/.test(u);}
function get(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
function put(u){try{localStorage.setItem(KEY,u);}catch(e){}}
var st=document.getElementById('state');
function show(msg,retry){st.innerHTML=msg+(retry?'<br><button type="button" id="retry">다시 불러오기</button>':'');st.classList.add('on');if(retry)document.getElementById('retry').onclick=function(){load();};}
/* 붙여 넣은 글 어디에 있든 열쇠 주소만 뽑아냄 (화면 주소째·여러 번 인코딩돼도 됨) */
function pick(v){v=String(v||'').trim();for(var i=0;i<4;i++){var m=v.match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=[\w-]+/);if(m)return m[0];try{var d=decodeURIComponent(v);if(d===v)break;v=d;}catch(e){break;}}return '';}
var fromHash=pick(location.hash);
if(ok(fromHash))put(fromHash);
var u=ok(fromHash)?fromHash:get();
var CK='gagyebu_cache';
function saveV(V){try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),V:V}));}catch(e){}}
function cached(){try{return JSON.parse(localStorage.getItem(CK)||'null');}catch(e){return null;}}
function show2(V){st.classList.remove('on');st.innerHTML='';document.getElementById('app').innerHTML='';render(V);}
/* Claude가 시트를 고치면 저장소 ver.json의 v를 바꾼다. 앱은 켤 때 이 작은 파일만 보고, 바뀌었을 때만 숫자를 받아 옴 */
var VK='gagyebu_ver';
function getVer(){try{return localStorage.getItem(VK);}catch(e){return null;}}
function setVer(v){try{if(v)localStorage.setItem(VK,v);}catch(e){}}
function remoteVer(){return fetch('ver.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){return String(j.v||'');}).catch(function(){return '';});}
function markVer(){remoteVer().then(setVer);}
function load(quiet){
  if(!quiet)show('불러오는 중',false);
  return fetch(u+'&mode=data',{cache:'no-store'}).then(function(r){return r.json();}).then(function(V){
    saveV(V);show2(V);return true;
  }).catch(function(){if(!quiet)show('숫자를 못 받았어',true);return false;});
}
/* ver.json이 바뀌었거나, 저장된 숫자가 10분 넘게 묵었으면 조용히 새로 받음 (5분마다 원장에 붙는 문자는 ver.json을 안 바꾸니까) */
var STALE=10*60*1000,lastChk=0;
function checkVer(){if(busy||Date.now()-lastChk<30000)return;lastChk=Date.now();
  remoteVer().then(function(v){var c=cached(),old=!c||!c.t||Date.now()-c.t>STALE,nv=v&&v!==getVer();if(!nv&&!old)return;
  load(true).then(function(okk){if(okk){if(v)setVer(v);toast(nv?'Claude가 고친 내용 반영했어':'새 숫자 받아 왔어');}else toast('새 숫자를 못 받았어. 동기화 눌러 줘');});});}
setInterval(function(){if(!document.hidden)checkVer();},60000);
function toast(msg){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);}t.textContent=msg;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('on');},3500);}
var busy=false;
function btnOf(){return document.querySelector('.today.sync');}
function setBtn(on){var b=btnOf();if(!b)return;b.classList.toggle('busy',on);var e=b.querySelector('em');if(e)e.textContent=on?'정리 중':'동기화';}
function doSync(){
  if(busy||!u)return;busy=true;setBtn(true);
  var res;
  fetch(u+'&mode=sync',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){res=j;return fetch(u+'&mode=data',{cache:'no-store'});})
  .then(function(r){return r.json();}).then(function(V){
    saveV(V);show2(V);busy=false;markVer();
    if(!res.ok){toast(res.msg||'정리하다 막혔어');return;}
    var m=res.added?res.added+'건 적었어':'새로 적을 문자 없음';
    if(res.unknown)m+=' · '+res.unknown+'건은 분류 모름';
    if(res.left)m+=' · '+res.left+'건은 아침에 정리';
    toast(m);
  }).catch(function(){busy=false;setBtn(false);toast('연결이 안 돼. 잠시 뒤 다시 눌러 줘');});
}
window.gSync=function(){doSync();};
/* 켤 때는 저장해 둔 화면부터. 문자 정리(동기화)는 버튼으로만. Claude가 고친 게 있을 때만 조용히 숫자를 다시 받아 옴 */
if(u&&ok(u)){var c0=cached();
  if(c0&&c0.V&&c0.V.conf){show2(c0.V);checkVer();}else{load().then(markVer);}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)checkVer();});
}else{
  var ask=document.getElementById('ask');ask.hidden=false;
  document.getElementById('save').onclick=function(){
    var v=pick(document.getElementById('url').value);
    if(!ok(v)){document.getElementById('err').textContent='가계부 주소가 아니에요. /exec?k= 로 끝나는 주소를 넣어 주세요.';return;}
    put(v);location.hash=encodeURIComponent(v);location.reload();
  };
}
})();
